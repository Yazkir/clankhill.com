// ── SAMPLE POSTS ──
const SAMPLE_POSTS = [
  {
    id: 1,
    title: "Anatomy of a Phishing Campaign: How Attackers Think",
    author: "Clank",
    date: "2025-03-14",
    tags: ["Threat Intel", "Phishing"],
    tagStyle: "lawn",
    excerpt: "Breaking down a real-world phishing operation from initial recon to credential harvest — and what defenders can learn from studying attacker playbooks.",
    content: `## Overview

Phishing remains the number one initial access vector for enterprise breaches. Before you can defend against it, you need to understand how it actually works — from the attacker's perspective.

> "Dang ol' phishing ain't about the fish, man. It's about the fisherman knowing where you swim." — Boomhauer (probably)

## Phase 1: Reconnaissance

Before an attacker sends a single email, they spend significant time on OSINT. Common sources:

- **LinkedIn** — org charts, job titles, personal email habits
- **Hunter.io / Phonebook.cz** — email pattern enumeration
- **Shodan** — identifying mail servers, SPF/DKIM configuration
- **GitHub** — leaked credentials, internal tooling references

## Phase 2: Infrastructure Setup

Attackers rarely use their real infrastructure. A typical setup includes:

\`\`\`
Attacker infra:
  ├── Burner domain (registered 1–30 days before campaign)
  ├── Let's Encrypt cert (for the padlock icon)
  ├── Reverse proxy (e.g. Nginx → Evilginx2)
  └── C2 server (separate from phishing infra)
\`\`\`

Key domain tricks to watch for:

| Technique | Example |
|---|---|
| Homoglyph | c1ankhi11.com (1 vs l) |
| Subdomain abuse | login.microsoft.com.attacker.io |
| Typosquatting | clankhi1l.com |
| TLD swap | clankhill.net |

## Phase 3: Lure Crafting

The best lures leverage urgency, authority, and context. Common pretexts:

1. **IT security alerts** ("Your account was accessed from an unknown location")
2. **DocuSign / shared file notifications**
3. **HR / payroll updates**
4. **Vendor invoice fraud**

## Defensive Takeaways

- **Deploy DMARC with p=reject** — prevents domain spoofing cold
- **Monitor lookalike domain registrations** via services like Doppel or PhishLabs
- **Train users on pretexting**, not just "don't click links"
- **Implement MFA everywhere** — credential theft alone shouldn't be game over

Propane doesn't lie, and neither does telemetry. Log everything.`
  },
  {
    id: 2,
    title: "Hardening Linux Servers: The Arlen Approach",
    author: "Clank",
    date: "2025-07-22",
    tags: ["Hardening", "Linux"],
    tagStyle: "sky",
    excerpt: "A no-nonsense checklist for locking down a fresh Linux install. Straightforward, by the book, and not a single unnecessary service running.",
    content: `## Philosophy

You wouldn't leave your garage door open in Arlen. Same goes for SSH ports. Hardening is about reducing attack surface, minimizing blast radius, and making an attacker's job as hard as possible.

## SSH Configuration

Start with \`/etc/ssh/sshd_config\`:

\`\`\`bash
# Disable root login
PermitRootLogin no

# Use key-based auth only
PasswordAuthentication no
ChallengeResponseAuthentication no

# Restrict to specific users
AllowUsers clank deploy

# Change default port (minor deterrent, still worth doing)
Port 2222

# Timeout idle sessions
ClientAliveInterval 300
ClientAliveCountMax 2
\`\`\`

Restart the service: \`systemctl restart sshd\`

## Firewall with UFW

\`\`\`bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 2222/tcp   # SSH (your new port)
ufw allow 443/tcp    # HTTPS
ufw enable
\`\`\`

## Automatic Security Updates

\`\`\`bash
apt install unattended-upgrades
dpkg-reconfigure unattended-upgrades
\`\`\`

Configure \`/etc/apt/apt.conf.d/50unattended-upgrades\` to auto-apply security patches. Don't leave patches sitting around — that's how you end up exploited.

## Auditd — Because Logs Don't Lie

\`\`\`bash
apt install auditd audispd-plugins
systemctl enable auditd --now
\`\`\`

Key rules to add to \`/etc/audit/rules.d/audit.rules\`:

\`\`\`
# Watch for privilege escalation
-w /etc/sudoers -p wa -k sudoers_change
-w /usr/bin/sudo -p x -k sudo_exec

# Monitor authentication
-w /var/log/auth.log -p wa -k auth_log

# Detect rootkit installs
-w /sbin/insmod -p x -k module_insertion
\`\`\`

## Fail2ban

\`\`\`bash
apt install fail2ban
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
\`\`\`

Edit \`jail.local\`:

\`\`\`ini
[sshd]
enabled  = true
port     = 2222
maxretry = 3
bantime  = 86400
\`\`\`

That's a 24-hour ban for 3 failed attempts. Consistent. Firm. The Arlen way.

## Final Checklist

- [ ] Root login disabled
- [ ] Key-based SSH only
- [ ] UFW enabled with minimal rules
- [ ] Automatic security updates on
- [ ] Fail2ban installed and configured
- [ ] Auditd running with custom rules
- [ ] Remove unused packages: \`apt autoremove\`
- [ ] Check for world-writable files: \`find / -xdev -type f -perm -0002\``
  },
  {
    id: 3,
    title: "OSINT in 60 Minutes: Building a Target Profile",
    author: "Clank",
    date: "2026-01-09",
    tags: ["OSINT", "Recon"],
    tagStyle: "gold",
    excerpt: "Open-source intelligence doesn't require special tools — just methodical thinking and knowing where to look. Here's a structured 60-minute workflow.",
    content: `## What is OSINT?

Open-Source Intelligence (OSINT) is the collection and analysis of information from publicly available sources. It's used by security teams for red team recon, threat intelligence, and attack surface mapping.

**Important:** Always operate within legal and ethical boundaries. This workflow is for authorized engagements only.

## The 60-Minute Framework

### 0–10 min: Passive Domain Recon

\`\`\`bash
# DNS enumeration
dig any target.com
dnsx -d target.com -a -aaaa -mx -ns -txt

# Certificate transparency logs (reveals subdomains)
curl "https://crt.sh/?q=%.target.com&output=json" | jq '.[].name_value' | sort -u

# Wayback Machine for historical content
waybackurls target.com | tee urls.txt
\`\`\`

### 10–25 min: Subdomain Enumeration

\`\`\`bash
# Passive sources
subfinder -d target.com -o subs_passive.txt

# Active bruteforce (only on authorized targets)
ffuf -w /usr/share/seclists/Discovery/DNS/subdomains-top1million-5000.txt \\
     -u https://FUZZ.target.com -mc 200,301,302
\`\`\`

### 25–40 min: Technology Fingerprinting

Use **Wappalyzer**, **BuiltWith**, or run:

\`\`\`bash
whatweb -a 3 target.com
\`\`\`

Key things to identify:
- Web server version
- CMS (WordPress, Drupal, etc.)
- Frontend frameworks
- CDN/WAF presence
- Analytics/tracking pixels (useful for pivot intel)

### 40–55 min: People & Email OSINT

\`\`\`bash
# Email pattern discovery
theHarvester -d target.com -b all -l 200

# LinkedIn recon (manual or via tools like LinkedInt)
# Look for: job titles, technology mentions in job postings, org structure
\`\`\`

Cross-reference found emails against breach databases like **HaveIBeenPwned** API.

### 55–60 min: Compile & Assess

Document everything in a structured format:

| Asset | Type | Risk | Notes |
|---|---|---|---|
| dev.target.com | Subdomain | High | Exposed Jira instance |
| jdoe@target.com | Email | Medium | Found in 2025 breach |
| 198.51.100.1 | IP | Low | CDN-fronted |

## Tools Referenced

- [subfinder](https://github.com/projectdiscovery/subfinder)
- [dnsx](https://github.com/projectdiscovery/dnsx)
- [ffuf](https://github.com/ffuf/ffuf)
- [theHarvester](https://github.com/laramies/theHarvester)
- [Amass](https://github.com/owasp-amass/amass)

OSINT done right is methodical, documented, and repeatable. That's how Clank does it.`
  }
];

// ── STATE ──
const posts = [...SAMPLE_POSTS];

// ── RENDER FEED ──
function renderFeed() {
  const feed = document.getElementById("postsFeed");

  feed.innerHTML = posts.slice().reverse().map(p => `
    <article class="post-card" onclick="openPost(${p.id})">
      <div class="post-meta">
        <span class="post-date">${formatDate(p.date)}</span>
        ${p.tags.map(t => `<span class="tag tag-${p.tagStyle}">${escHtml(t)}</span>`).join('')}
      </div>
      <div class="post-title">${escHtml(p.title)}</div>
      <div class="post-excerpt">${escHtml(p.excerpt || extractExcerpt(p.content))}</div>
      <div class="post-footer">
        <span class="post-author">by ${escHtml(p.author)}</span>
        <span class="read-more">read more →</span>
      </div>
    </article>
  `).join('');

  renderSidebar();
}

function extractExcerpt(md) {
  const plain = md.replace(/#+\s/g, '').replace(/\*\*/g, '').replace(/`[^`]+`/g, '').trim();
  const first = plain.split('\n').find(l => l.trim().length > 40) || plain;
  return first.slice(0, 160) + (first.length > 160 ? '…' : '');
}

function renderSidebar() {
  // Categories
  const catMap = {};
  posts.forEach(p => p.tags.forEach(t => { catMap[t] = (catMap[t] || 0) + 1; }));
  document.getElementById("catList").innerHTML = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .map(([t, c]) => `<li><a href="#">${escHtml(t)}<span class="cat-count">${c}</span></a></li>`)
    .join('');

  // Recent
  document.getElementById("recentList").innerHTML = posts.slice(-5).reverse()
    .map(p => `<li onclick="openPost(${p.id})">${escHtml(p.title)}</li>`)
    .join('');
}

// ── POST READER ──
function openPost(id) {
  const p = posts.find(x => x.id === id);
  if (!p) return;
  document.getElementById("readerMeta").textContent =
    `${p.author}  ·  ${formatDate(p.date)}  ·  ${p.tags.join(', ')}`;
  document.getElementById("readerTitle").textContent = p.title;
  document.getElementById("readerBody").innerHTML = marked.parse(p.content);
  document.getElementById("readerModal").classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeReader() {
  document.getElementById("readerModal").classList.remove("active");
  document.body.style.overflow = "";
}

function showFeed() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── HELPERS ──
function formatDate(d) {
  const date = new Date(d + 'T00:00:00');
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── EVENT LISTENERS ──
document.getElementById("readerModal").addEventListener("click", function (e) {
  if (e.target === this) closeReader();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeReader();
});

// ── INIT ──
renderFeed();
