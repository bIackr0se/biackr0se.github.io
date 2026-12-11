---
title: "CVE-2026-58196: SSRF in ToolHive, host-side and past the sandbox"
date: 2026-06-26
description: "A remote MCP server can drive the ToolHive host into fetching internal URLs, reaching cloud instance metadata from outside the container isolation the tool is built to enforce."
tags: ["CVE", "disclosure", "mcp", "ssrf"]
---

## The target

ToolHive, by Stacklok, runs Model Context Protocol (MCP) servers for you, each in its own isolated container, behind an egress proxy and without local credentials. The README states the security model: every MCP server is untrusted, so each one stays inside its container. That isolation is the reason to use the tool.

However, before a remote MCP server reaches its container, ToolHive runs OAuth discovery against it to work out how to authenticate. Discovery runs on the host, in the ToolHive process, outside the per-server sandbox. The question is therefore whether the untrusted server can influence what the trusted host fetches during discovery. It can, and that is the finding.

## The finding

Discovery sends HTTP GET requests to URLs the remote MCP server controls, with no private-IP guard and no limit on redirects. As a result, a server the victim added through the normal remote-server workflow can make the host fetch arbitrary internal addresses, including cloud instance metadata. The container sandbox is designed to deny that reach, and the server gets it from the one code path that runs before the sandbox.

The project already has the code to block this. It ships `ValidateRemoteURL`, which rejects internal IP addresses and hostnames for the configured remote URL, and `IsPrivateIP`, which blocks RFC1918, link-local, `169.254.0.0/16` and loopback addresses. However, the discovery clients call neither.

## The tell was in the suppressions

The source points at the bug, because each of the three discovery requests carries the maintainers' own `#nosec G704` comment. G704 is the SSRF rule of gosec, a static analyzer for Go: it flags an HTTP request whose URL comes from external input, which is the case for all three. Each comment silences the rule on the grounds that the URL comes "from internal config" or is "the MCP server endpoint."

That premise is the bug. Under ToolHive's own threat model the remote MCP server is untrusted, so "the MCP server endpoint" is attacker-controlled input. In other words, the analyzer found the exact issue, and a comment told it that the attacker-controlled value was trusted. Moreover, a second group of log-injection suppressions on the same responses shows that the whole path was treated as trusted, against the design.

## The chain

1. ToolHive GETs the remote server. The server answers `401` with `WWW-Authenticate: Bearer ... resource_metadata="<url>"`.
2. ToolHive fetches that server-supplied `resource_metadata` URL. There is an HTTPS check, but it runs once, on the initial URL only.
3. That client sets no redirect policy and no private-IP dialer, so it follows a `302 Location: http://169.254.169.254/...` to any scheme and any address, with no re-validation of the target.

The HTTPS check on the initial URL looks sufficient. However, an HTTPS metadata URL that answers with a `302` to an internal `http` address passes it unchecked.

## Proof of concept

The attacker is the remote MCP server; the victim never types an attacker URL. The victim starts a server they mean to use (`thv run <server> --remote-auth`), and ToolHive runs discovery automatically. The malicious server then returns a `401` that points `resource_metadata` at an HTTPS URL it owns, and that URL answers with a `302` to `http://169.254.169.254/latest/meta-data/iam/security-credentials/<role>`. I reproduced the chain against a mock instance-metadata service on loopback in place of the real endpoint; the code path is the same on a cloud instance.

## What the primitive reaches

The proven primitive is a GET from the host to an internal address the server chooses, with redirects followed and no filtering. On an instance with AWS IMDSv1 enabled, the request to `169.254.169.254` returns IAM credentials directly, because IMDSv1 answers a plain GET. By contrast, IMDSv2 (a token from a `PUT` plus a header) and GCP (a required `Metadata-Flavor` header) cannot be reached by a redirect-following GET. On those platforms the attacker reaches internal-only HTTP services and link-local and RFC1918 endpoints, and learns from replies and errors which internal addresses answer. The advisory rates the bug medium, CVSS 4.7.

## The fix

The fix applies the hardening the project already wrote for its dynamic client registration (DCR) client to the discovery clients: it rejects redirects to another host or from HTTPS down to HTTP, and it wraps the dialer in the existing `IsPrivateIP` guard. The essential part is checking the redirect target on every hop, because the initial-URL scheme test checks only the first one. The fix shipped in v0.31.0; see [advisory GHSA-pr64-jmmf-jp54](https://github.com/stacklok/toolhive/security/advisories/GHSA-pr64-jmmf-jp54).

## The lesson

A sandbox is only as strong as the code that runs outside it. Auth discovery, health checks and update probes tend to run on the host, so they inherit none of the isolation the product advertises. Moreover, a `#nosec` with a confident reason deserves a second read: here the analyzer had already found the bug, and a trust assumption written in a comment overrode it.
