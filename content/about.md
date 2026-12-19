---
title: "About"
description: "Jaafer Rahmani. Security engineer and PhD researcher. AI red teaming, and the security engineering that defends critical infrastructure."
---

## whoami

I am a PhD researcher in adversarial machine learning, and I work on both sides of AI security. On the attack side, I red-team ML models, LLM agents and RAG pipelines; on the defense side, I build the ML-driven detection that protects enterprise and industrial networks against attackers who adapt. So far this work has produced thirteen peer-reviewed papers and three published CVEs; moreover, I prefer attacks that others can reproduce.

## current

- [Agentarium](https://github.com/bIackr0se/agentarium): a local, read-only map of agent work, with project islands, mission boards, and evidence replay
- Doctoral research in adversarial ML: evaluating and hardening intrusion detection systems against adaptive evasion
- Security analysis of agentic LLM SOC assistants: prompt injection against tool-wielding analysts that act on live OT networks
- Engineering AI-supported SIEM for critical infrastructure (IT/OT networks)
- Vulnerability research on AI-agent infrastructure (MCP servers, agent runtimes, coding assistants)

## arsenal

- **AI red teaming**: evasion, model extraction, data poisoning, prompt injection, robustness evaluation
- **Security engineering**: ML-driven detection, SIEM, IDS (Suricata, Zeek), MITRE ATT&CK mapping
- **Critical infrastructure**: OT/ICS protocols (Modbus, CAN, PROFINET), SCADA, fieldbus security
- **Vulnerability research**: AI-agent infrastructure, MCP servers, exploitation, responsible disclosure

## disclosures

- **CVE-2026-59369**, Spring AI 2.0.2: a crafted filter value escapes the tenant filter in the Typesense vector store, so one user reads and deletes other users' documents. Fixed in 2.0.3. Credited as an independent reporter. [Spring advisory](https://spring.io/security/cve-2026-59369)
- **CVE-2026-91141**, vsomeip 3.7.3: a 16-byte SOME/IP header makes the receiver allocate 512 MiB. Fixed in 3.7.4. CERT/CC VU#128947. [Writeup](/posts/cve-2026-91141-vsomeip/)
- **CVE-2026-58196**, ToolHive: host-side SSRF bypassing container isolation. Fixed in v0.31.0. Advisory GHSA-pr64-jmmf-jp54. [Writeup](/projects/toolhive-ssrf/)

More reports are with vendors, and each one appears here once it is public.

## certs & affiliations

{{< certs >}}

Affiliations: OWASP member.

## publications

I have thirteen peer-reviewed papers, published or accepted, in IEEE, Springer and MDPI venues from 2025 to 2027. In particular, they cover SIEM frameworks for OT anomaly detection, testbeds for MITRE-mapped attack emulation, public datasets for ML-based intrusion detection, PROFINET intrusion detection, agentic LLM security analysts and the prompt-injection attacks that subvert them, reinforcement-learning incident response for IT/OT, adversarial campaign evaluation of ML-based intrusion detection, and how preprocessing decides whether a Modbus anomaly detector transfers between industrial sites and resists evasion. The [work page]({{< relref "/projects" >}}#papers) lists each paper with its venue and status.

## contact

- Email: [jaafer.rahmani@owasp.org](mailto:jaafer.rahmani@owasp.org)
- GitHub: [github.com/bIackr0se](https://github.com/bIackr0se)

Email is the fastest way to reach me about vulnerability reports and research collaboration.
