---
title: "I built my own CTI news dashboard"
description: "A small self-hosted Python app that collects security news, scores stories using KEV, EPSS and CVSS, and groups duplicates."
date: 2026-12-07
type: article
tags: [threat-intel, osint, python, project]
draft: false
---

I start my day by reading a lot of security news: BleepingComputer, The Record, Mandiant and Microsoft blogs, CISA alerts and more. Going through all of them used to take a lot of time, and the same ransomware story often showed up five times. So I wrote [CTI News Dashboard](https://github.com/wchecinski/CTI-news) to put everything on one page. It saves me a lot of time. Duplicates are merged into a single story and the score pushes low-value news to the bottom, so most of the noise is gone before I start reading. There's a [demo with fake data](https://wchecinski.github.io/CTI-news/) if you want to click around.

## What it does

It pulls articles from RSS and Atom feeds, sitemaps and plain HTML pages scraped with CSS selectors, so most sites can be added as a source, either in a YAML file or from the UI.

Each story gets a score from 0 to 100. Most of the points come from vulnerability data. A CVE in CISA's KEV catalog is worth 40, EPSS adds up to 30, and CVSS 9.0 or higher adds 15. Words like "zero-day" or "exploited in the wild", a named threat actor or ransomware add a few more, and so does coverage by more than one outlet. Every card lists why it got its points, so the number is never a black box.

A merged story keeps links to every outlet that covered it. The dashboard also recognises threat actors (with aliases), malware, vendors and ATT&CK techniques from a list I can edit. Clicking a name filters the feed and shows a 30-day timeline.

There's also a keyword watchlist, separate users with their own dashboards, a star for important stories and a Config tab that shows which sources failed and why.

## Why the score leans on KEV and EPSS

At work I've used EPSS and exposure data to shrink a list of "urgent" CVEs, and CVSS alone was a poor guide. I wanted the news feed to work the same way. A 9.8 that nobody exploits can wait. A medium bug that's already in KEV probably can't.

## How it runs

It's Python with a standard-library web server and SQLite as a cache for EPSS and NVD lookups. It can run as a systemd service on a Raspberry Pi, and Tailscale is the easiest way to open it from a phone. There's no login, so it should only sit on a LAN or a tailnet. It checks the Host header against DNS rebinding and blocks SSRF for sources added from the UI.

The weights are my own guesses, not a standard. They live in `intel.py` if you'd rather use different ones.

The code is on GitHub: [wchecinski/CTI-news](https://github.com/wchecinski/CTI-news).
