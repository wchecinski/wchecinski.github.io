// Source: CV Maker profile. Edit here to update the About page.

export const areas = [
  { name: 'Threat intelligence', text: 'Threat-actor profiling, OSINT, OpenCTI and briefings for management.' },
  { name: 'Threat hunting', text: 'Hypothesis-driven hunts in KQL and SPL across endpoint, network, email and M365 telemetry.' },
  { name: 'Detection engineering', text: 'Detections mapped to MITRE ATT&CK, written in Sigma and validated with Atomic Red Team.' },
  { name: 'Exposure management', text: 'CVE prioritisation with EPSS, attack-path analysis and the external attack surface.' },
  { name: 'AI security', text: 'Agentic attack frameworks, AI red teaming and how LLM-driven tools fail, tested in my home lab.' },
];

export const certifications = [
  { name: 'CISSP', issuer: 'ISC2', date: 'in progress' },
  { name: 'AI Red Teamer (learning path)', issuer: 'Hack The Box', date: 'in progress' },
  { name: 'Certified Threat Intelligence Analyst (CTIA)', issuer: 'EC-Council', date: '2026' },
  { name: 'Certified Web Exploitation Specialist (learning path)', issuer: 'Hack The Box', date: '2026' },
  { name: 'Certified Analyst Lab', issuer: 'Recorded Future University', date: '2024' },
  { name: 'Security+', issuer: 'CompTIA', date: '2024' },
  { name: 'Certified Incident Handler (ECIH)', issuer: 'EC-Council', date: '2022' },
  { name: 'Azure Fundamentals', issuer: 'Microsoft', date: '2021' },
];

export const training = [
  { name: 'Inside the Mind of an APT', issuer: 'Mandiant' },
  { name: 'Cyber Intelligence Production', issuer: 'Mandiant' },
  { name: 'Intelligence Research I: Scoping', issuer: 'Mandiant' },
  { name: 'Intelligence Research II: OSINT Tools & Techniques', issuer: 'Mandiant' },
  { name: 'Threat Analysis and Monitoring with OpenCTI 201.1', issuer: 'Filigran' },
  { name: 'IOC Management for Threat Detection 101.3', issuer: 'Filigran' },
];

export const tools = [
  { group: 'Threat intelligence', items: ['OpenCTI', 'MISP', 'Recorded Future', 'Google Threat Intelligence', 'VirusTotal', 'Shodan'] },
  { group: 'Hunting & detection', items: ['Microsoft Sentinel', 'M365 Defender', 'CrowdStrike Falcon', 'Splunk', 'KQL', 'SPL', 'Sigma', 'YARA'] },
  { group: 'Validation & offence', items: ['Atomic Red Team', 'Burp Suite Pro', 'Nmap', 'Metasploit', 'Nessus'] },
  { group: 'Exposure & cloud', items: ['Wiz', 'EPSS', 'CVSS', 'AWS'] },
  { group: 'Code', items: ['Python'] },
];
