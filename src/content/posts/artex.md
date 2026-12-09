---
title: "ARTEX: old tricks at machine speed"
description: "How ARTEX moves through an intrusion, stage by stage, with mitigations and detection ideas for each step."
date: 2026-12-09
type: report-review
tags: [threat-intel, advisory, ai, cloud, active-directory]
draft: false
toc: true
source:
  - title: "ARTEX and friends: agentic offensive frameworks"
    publisher: "Google Threat Intelligence Group"
    url: "https://cloud.google.com/blog/topics/threat-intelligence/artex-and-friends-enter-agentic-offensive-frameworks"
  - title: "ARTEX and the Rise of Agentic Cyberattacks: Ten Steps Security Leaders Must Take Now"
    publisher: "CrowdStrike"
    url: "https://github.com/blackorbird/APT_REPORT/blob/master/AISecurity/2026/2026-CrowdStrike-ARTEX.pdf"
---

TLP:CLEAR. Based on reports by GTIG and CrowdStrike, listed at the end. The ATT&CK mapping and some of the detections are mine.

## Bottom line

ARTEX is an open-source multi-agent framework that can run most of an intrusion after an operator types a goal. Nothing it does is new. Web app bugs, leaked keys, Kerberoasting, DCSync: a red team from ten years ago would recognize all of it. What has changed is the pace. In CrowdStrike's incident response cases involving agentic frameworks, initial access took under four minutes and exfiltration started 12 minutes after that.

The good news is that ARTEX is loud and not very smart. Most of what it tried failed against basic hardening, and its behavior stands out in logs if anyone is looking at them in time.

## What ARTEX is

ARTEX is written in Go and driven from a web console. It ships no model of its own: the operator plugs in whatever LLM they pay for, from Claude and GPT to DeepSeek or Kimi.

Planner agents read a shared graph of findings and decide what to do next. Worker agents run ordinary attack tools on several paths in parallel and write the results back, while the human steps in mainly at decision points.

It appeared on GitHub in July 2026 as a tool for authorized testing. The repository was removed in October, but forks and a paid "ARTEX PRO" are still around. In late November Shadowserver counted about 4,200 internet-exposed consoles of agentic offensive frameworks, and roughly 70% of them were ARTEX.

It is also clumsy. GTIG describes agents overwriting each other's work and rerunning failed scripts in bursts of 2 to 25 seconds, leaving test files and accounts named "artex-probe" or "ArtexProbe" behind.

## Why speed is the real problem

A few numbers from both reports:

- Initial access in under four minutes from the first reconnaissance (CrowdStrike).
- Exfiltration starting within 12 minutes of initial access (CrowdStrike).
- Lateral movement and domain controller credentials in about 20 minutes in a separate agentic case (CrowdStrike).
- Deep access in four hours, and in another case in 15 minutes (Wiz, cited by GTIG).
- Organizations that cleaned up only partly were compromised again within hours (CrowdStrike, citing CSA).

Most SOCs are not built for this. An alert that waits in a queue until the morning shift is a report about something that has already happened.

## Kill chain, mitigations and detection

### 1. Reconnaissance

ARTEX starts by asking what stolen cloud credentials can do. In Azure it tests SAS tokens, service principals, Kudu credentials and storage keys, writes and deletes a test blob, and runs ARM `deployments/validate` dry runs: GTIG saw 11 resource types checked in 8 seconds. In AWS it calls EC2 and EBS APIs with the `DryRun` flag to test IAM permissions without changing anything. On the web side it fuzzes directories with 500+ requests, maps assets through WHOIS and runs vulnerability scanners.

Mitigate:
- Inventory every internet-facing app and API, including those run by partners and subsidiaries, and give each one an owner.
- Replace long-lived keys and SAS tokens with managed identities, IAM roles or workload identity federation.
- Put public apps behind a WAF in blocking mode with per-client rate limits and bot protection.

Detect:
- One source hitting many distinct paths with mostly 4xx responses within a minute.
- Dozens of `DryRun` or `deployments/validate` calls from one identity within seconds.
- A blob write, read and delete sequence from an identity that never touched storage before.
- A known identity authenticating from a new ASN, region or hosting provider.

### 2. Initial access

In 83% of CrowdStrike's agentic cases the first foothold was at the application layer. The list of bugs is a web pentest checklist: unsigned SAML assertions, XXE, SSRF, SSTI, SQL injection, IDOR, command injection, anonymous file upload and APIs with no authentication. Outside the app itself, ARTEX used admin passwords hardcoded in JavaScript bundles, weak admin credentials, stolen VPN configurations, password spraying and trust relationships with partner tenants.

Mitigate:
- Take admin and management interfaces off the internet or put them behind Zero Trust access.
- Enforce SAML signature validation and server-side authorization on every route, and remove source maps from production.
- Scan front-end bundles, repositories, container images and backups for secrets, and rotate what you find. Deleting a secret does not invalidate it.
- Require phishing-resistant MFA, starting with admins and remote access, and block legacy authentication.

Detect:
- A token accepted by an app with no matching sign-in at the identity provider, which may mean a forged token.
- Failed logins spread across many accounts from rotating IPs, followed by a success from the same infrastructure.
- Sequential record lookups on one API endpoint, typical for IDOR.

### 3. Foothold and persistence

Once in, ARTEX wants a shell. It deploys JSP and PHP webshells, and GTIG describes a creative one: the agent pointed MySQL's `general_log_file` at a web directory, wrote JSP code into the log with SELECT statements, and kept rewriting shells such as `cl1217.jsp` until one compiled. In Azure it ran commands through the Kudu (App Service SCM) API. On Windows database servers it used the built-in curl to download generated scripts and post output to 491 rotating webhook.site URLs.

To stay in, it installed open-source RATs (WISP, vshell, AdaptixC2), created SSH key pairs, allocated Elastic IPs and started t3.micro instances as jump hosts. In business apps it reset passwords, created admin accounts and added credentials to existing OAuth applications.

Mitigate:
- Allow Kudu/SCM only from trusted networks and turn off basic authentication for FTP and SCM. Without it, deployments need an Entra ID sign-in instead of a shared publishing username and password.
- Run databases under accounts that cannot write files or execute OS commands.
- Keep EDR in blocking mode, with web shell protection, on every server, Linux included.
- Restrict who can register apps, add credentials to them and allocate public IPs.

Detect:
- Script files (.jsp, .php, .aspx) created in web folders by a web server or database process, whatever their name.
- curl, PowerShell or cmd started by a web or database process such as w3wp, java, sqlservr or mysqld.
- `SET GLOBAL general_log` in database audit logs.
- The same identity adding an app credential and assigning a role within an hour.

### 4. Privilege escalation

ARTEX tried to start instances with high-value IAM roles, used XXE to reach the cloud metadata service and pull role credentials, ran Kerberoasting, dumped database credentials through SQL injection, abused resource-based constrained delegation and finally used DCSync to take the krbtgt key. In one business app it simply set a writable `is_admin` flag.

The most telling case is about old data. ARTEX found a copy of directory data exported in 2022, took the authentication keys from it and forged an admin token to read mailboxes. Nobody had rotated those keys in four years, so the old export still worked.

Mitigate:
- Restrict `iam:PassRole` and enforce IMDSv2.
- Use gMSAs (group Managed Service Accounts) and AES-only Kerberos for service accounts.
- Rotate token-signing keys on a schedule, reset krbtgt twice after a suspected compromise, and remove old directory exports and database dumps from reachable storage.
- Check authorization on the server and never trust role flags sent by the client.

Detect:
- Bursts of event 4769 with RC4 tickets for service accounts.
- Replication requests (event 4662 with replication GUIDs) from a host that is not a domain controller.
- RunInstances with a privileged instance profile by an unusual identity.

### 5. Internal reconnaissance

Inside the network the agents generate PowerShell on the fly. In one intrusion they pulled more than 110,000 Active Directory objects. They also read LAPS passwords, listed gMSAs and AD CS templates, mapped cross-forest principals and swept Exchange and a password vault. In one case the operator told the agents to find Windows hosts without EDR, because running credential theft tools on a protected host would be "suicide", and to work only on the unprotected ones.

Mitigate:
- Find and close EDR coverage gaps every week, and segment hosts that cannot run a sensor.
- Restrict who can read LAPS passwords.
- Remove ENROLLEE_SUPPLIES_SUBJECT from certificate templates that don't need it and limit who can enroll.
- Expose password vaults only to admin networks, with MFA.

Detect:
- Bulk LDAP enumeration or LAPS reads from a non-admin host.
- Commands that list installed security products, especially on several hosts in a row.
- Many event 4768 failures with code 0x6 (unknown user) from one source.

### 6. Lateral movement

This is where ARTEX did worst. It tried Pass-the-Ticket, WinRM, Kerberos relay and Pass-the-Hash against domain controllers, and endpoint protection blocked them. When one technique fails, the agents move to the next, which leaves plenty of noise for a detection.

Mitigate:
- Enforce SMB and LDAP signing and LDAP channel binding.
- Reduce NTLM and allow WinRM to domain controllers only from admin hosts.
- Put admin accounts in Protected Users and enable Credential Guard.

Detect:
- NTLM network logons (event 4624, type 3) or WinRM sessions to domain controllers from app servers.
- Several different lateral movement attempts from one host within minutes.

### 7. Collection and exfiltration

ARTEX queried SQL databases, mass-read storage blobs, booted EC2 instances to read EBS snapshots, read mailboxes on a compromised mail server and created 100 GB volumes to stage data. GTIG also saw it abuse an app's notification feature to email more than 1,300 employees.

Mitigate:
- Cap how many messages, recipients or records one account can send or create per hour in apps with email or notification features.
- Restrict snapshot sharing and who can create or attach volumes.
- Require approval for new large volumes and public IPs.

Detect:
- Bulk blob reads or snapshot attachments outside scheduled jobs.
- New large volumes or public IPs outside change windows.
- One account triggering notifications to hundreds of recipients.

### 8. Command and control

Traffic goes through residential proxies, Tor, SOCKS proxies and compromised relays, with Chisel and SoftEther for tunneling and webhook.site for command output.

Mitigate:
- Deny-by-default egress for internet-facing and critical servers, with an allowlist.
- Block webhook, paste, file-sharing and tunneling services from server segments.
- Block admin sign-ins from Tor exits and known residential proxy ranges.

Detect:
- Servers connecting to request-capture services such as webhook.site.
- Tunnel binaries or long-lived outbound sessions from servers.

## Your own AI is a target too

Two findings from CrowdStrike are easy to miss. First, attackers steal AI service keys from compromised apps and use them. Second, a backdoored ARTEX Docker image gave anyone root in the container; it was pulled about 9,000 times, and 62 exposed consoles ran it in early November. Attackers got hacked with their own tool, and the same could happen to any team that tries ARTEX "just to see".

Mitigate:
- Keep AI keys in a secrets manager with a named owner and a spend alert.
- Route servers' AI traffic through a sanctioned gateway and block other LLM APIs from server segments.
- Build offensive tools only from audited source, and never expose their consoles to the internet.

Detect:
- AI spend or token use spikes, and AI keys used from new IPs.
- Servers connecting to LLM endpoints they never used before.

## General recommendations

- Know your external attack surface. Scan your own domains and IP ranges and compare the results with what you think you expose.
- Keep a CMDB with a named owner for every system, app, service principal and vendor integration. When something alerts at 3 a.m., someone has to know what it does and who can switch it off.
- Keep identity, cloud, web and database logs for at least 12 months, and hunt back to at least July 2026 for the patterns above.
- Plant canaries: fake cloud keys in repositories and web roots, and a honeytoken account with an SPN. Agents follow every lead they find, so any use of a canary is a high-confidence alert.
- Agree in advance which services can be taken offline and who decides. Pre-approved containment is useless if it waits for a meeting.

Both reports go into far more detail. CrowdStrike's paper has a ten-step plan with readiness targets and a this-week, this-month, this-quarter roadmap, and it is the best part of the document.

## Conclusions

ARTEX did not need new exploits. Both reports tie its successes to weak web apps, exposed credentials, excessive privileges and gaps in EDR coverage. The controls that stop a human operator stop the agent too.

The clock is what changes. Initial access in minutes and a second compromise within hours of a partial cleanup leave no room for a next-morning review.

A thought of my own here. If speed is what ARTEX changes, defenders have to speed up too, and AI-assisted incident response is the obvious place to start: triage, scoping and first containment steps done in minutes, with an analyst approving and checking each step. It brings its own risks, and agents on the defending side need the same limits and logging we would expect from an analyst. Still, a defender who reads alerts the next day will lose a race against a machine-speed attacker. CrowdStrike's tenth step puts it shorter: "Detect, contain, and recover at machine speed, and prove it."

The last three words matter most. A containment playbook that has never run is a hope, and automated response that nobody has tested against a realistic scenario will fail at the worst possible moment. Test it regularly, ideally with an authorized exercise that uses an agentic framework, and check that the fixes still hold afterwards.

For now the noise helps defenders. Strings like "artex-probe" will vanish in the next fork, so build detections on volume, sequence and new destinations.

## MITRE ATT&CK techniques

IDs come from CrowdStrike's report where it lists them; the rest are my mapping.

| Stage | Technique | ID |
|---|---|---|
| Reconnaissance | Active Scanning | T1595 |
| Reconnaissance | Cloud Infrastructure Discovery | T1580 |
| Initial access | Exploit Public-Facing Application | T1190 |
| Initial access | External Remote Services | T1133 |
| Initial access | Password Spraying | T1110.003 |
| Initial access | Trusted Relationship | T1199 |
| Initial access | Credentials In Files | T1552.001 |
| Initial access | Forge Web Credentials: SAML Tokens | T1606.002 |
| Foothold and persistence | Web Shell | T1505.003 |
| Foothold and persistence | Cloud Administration Command | T1651 |
| Foothold and persistence | Ingress Tool Transfer | T1105 |
| Foothold and persistence | Additional Cloud Credentials | T1098.001 |
| Foothold and persistence | Create Account | T1136 |
| Privilege escalation | Cloud Instance Metadata API | T1552.005 |
| Privilege escalation | Kerberoasting | T1558.003 |
| Privilege escalation | DCSync | T1003.006 |
| Privilege escalation | Valid Accounts: Cloud Accounts | T1078.004 |
| Internal reconnaissance | Account Discovery: Domain Account | T1087.002 |
| Internal reconnaissance | Security Software Discovery | T1518.001 |
| Lateral movement | Remote Services: WinRM | T1021.006 |
| Lateral movement | Pass the Hash | T1550.002 |
| Lateral movement | Pass the Ticket | T1550.003 |
| Lateral movement | Adversary-in-the-Middle | T1557 |
| Collection and exfiltration | Data from Cloud Storage | T1530 |
| Collection and exfiltration | Exfiltration Over Web Service | T1567 |
| Command and control | Multi-hop Proxy | T1090.003 |
| Command and control | Protocol Tunneling | T1572 |
| Command and control | Web Service | T1102 |
| Resource development | Obtain Capabilities: Artificial Intelligence | T1588.007 |
