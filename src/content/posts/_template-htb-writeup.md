---
# TEMPLATE: copy this file, rename it (the file name becomes the URL, e.g. htb-cicada.md -> /posts/htb-cicada/),
# fill in the fields and set draft: false. Files starting with "_" are templates and are never published.
title: "HTB: MachineName"
description: "One sentence on what the box teaches, e.g. AD enumeration, an exposed share and a backup-operators privesc."
date: 2026-12-07
type: write-up
tags: [htb, active-directory, windows]
draft: true
toc: true
platform: HTB          # HTB | THM | Lab | Other
target: MachineName
difficulty: Easy       # Easy | Medium | Hard | Insane
os: Windows
attack: [T1087.002, T1003.003]   # ATT&CK technique IDs, linked automatically
---

<div class="callout"><strong>Note</strong>
Hack The Box allows write-ups only for retired machines. TryHackMe: public rooms only, never paste flags.
</div>

## Summary

Two or three sentences: the path from foothold to root, and the one thing worth remembering.

## Recon

```bash
nmap -sC -sV -oA scans/initial 10.10.11.xx
```

What stood out and why.

## Foothold

Steps, commands and the reasoning behind them.

<details class="spoiler"><summary>Show the password / key step</summary>

Hide anything that spoils the box behind a spoiler like this.

</details>

## Privilege escalation

How you got to root / SYSTEM.

## Defender's view

The part that makes these write-ups different: how would you detect this chain? Telemetry sources, a KQL or Sigma sketch, the ATT&CK techniques above.

```kql
SecurityEvent
| where EventID == 4662
| where Properties has "1131f6aa-9c07-11d1-f79f-00c04fc2dcd2" // DS-Replication-Get-Changes
```

## Lessons learned

- One bullet per lesson.
