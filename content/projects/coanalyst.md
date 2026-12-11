---
title: "CoAnalyst: An LLM Analyst for OT/IT Security Alerts"
date: 2026-04-04
description: "A LangGraph analyst that retrieves security alerts from Elastic, analyzes them and holds its standby verdicts for human review."
tags: ["tool", "ai-agents", "detection"]
aliases: ["/projects/automcp/"]
---

## What it is

CoAnalyst is a research analyst for OT/IT security alerts, built on LangGraph. It retrieves alert records from Elastic Security and analyzes the selected evidence. In standby mode, it waits for new alerts and then holds each verdict for a human reviewer before the verdict is kept. It can also run a gated counter-reconnaissance investigation against the target of an alert.

The project started as AutoMCP, a set of MCP servers for purple-team work in Elastic. Those servers and the first command-line prototype are preserved in the repository's history.

## Why it exists

Alert triage is the part of detection engineering that wears analysts out. The open question is therefore how far an agent can go beyond summarizing an alert, for example by pivoting on it, enriching it and acting on it, while staying inside limits a security operations center (SOC) would accept.

## Publications

- *CoAnalyst: An Agentic, LLM-Based Cybersecurity Analyst for Industrial Control Systems*, WFCS 2026, work in progress ([DOI](https://doi.org/10.1109/WFCS67029.2026.11511585)).
- *When the Analyst Scans for the Attacker: Subverting Agentic LLM Security Operations in OT Networks*, SHIELD-AI 2026 workshop at ECML PKDD.

## Where to get it

In addition to the papers, the source, a local demo that needs no setup and the runtime guide are on [GitHub](https://github.com/bIackr0se/CoAnalyst).
