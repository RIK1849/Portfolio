import { useEffect, useRef, useState } from 'react';
import { mountScene } from './scene.js';

const EMAIL = 'chavdarutvik1849@gmail.com';
const PHONE = '+91 72268 94089';

const navigation = [
  ['About', 'about'],
  ['Experience', 'experience'],
  ['Investigations', 'investigations'],
  ['Capabilities', 'capabilities'],
  ['Credentials', 'credentials'],
  ['Recognition', 'recognition'],
  ['Contact', 'contact'],
];

const experience = [
  {
    period: 'JUL 2023 — MAR 2026',
    duration: '2 years 9 months',
    role: 'Technical Support Engineer — Endpoint Security',
    company: 'Sophos · Ahmedabad, India',
    level: 'L2 / L3',
    summary: 'Owned complex P1/P2 endpoint security escalations for enterprise customers globally, from alert triage and telemetry analysis through incident investigation, containment validation, remediation verification and customer communication.',
    points: [
      'Investigated malware, ransomware and advanced threats using EDR/XDR telemetry, Windows Event Logs, Sysmon, process-tree analysis and registry artefacts.',
      'Correlated endpoint telemetry with Splunk SIEM to validate alerts, confirm IOCs/IOAs, reduce false positives and establish root cause.',
      'Built isolated lab environments to reproduce agent, policy, performance and connectivity issues, then supplied evidence to Engineering.',
      'Applied MITRE ATT&CK mapping and developed PowerShell/Python diagnostic workflows, investigation runbooks and troubleshooting guides.',
    ],
    tools: ['Sophos Central', 'Intercept X', 'EDR / XDR', 'Splunk', 'Sysmon', 'PowerShell', 'Python'],
  },
  {
    period: 'JAN 2023 — JUN 2023',
    duration: '6 months',
    role: 'Technical Support Engineer Intern — Endpoint Security',
    company: 'Sophos · Ahmedabad, India',
    level: 'Internship',
    summary: 'Supported endpoint security issues across Windows, macOS and Linux. Analysed security logs, alerts and diagnostics in Sophos Central and EDR/XDR workflows, and contributed to incident-response processes, case documentation and internal knowledge sharing.',
    points: [],
    tools: ['Endpoint troubleshooting', 'Sophos Central', 'Security telemetry', 'Technical documentation'],
  },
];

const investigations = [
  {
    id: '01',
    title: 'Malware & ransomware investigations',
    summary: 'Reconstruct suspicious execution and attack timelines from endpoint signals, process ancestry and host artefacts.',
    steps: ['Triage the EDR/XDR detection and affected asset', 'Review parent-child process relationships and command lines', 'Correlate Windows Event Logs, Sysmon and registry artefacts', 'Map observed behaviour to relevant MITRE ATT&CK techniques', 'Validate containment and confirm remediation state'],
    tags: ['EDR / XDR', 'Sysmon', 'Registry', 'MITRE ATT&CK'],
  },
  {
    id: '02',
    title: 'Endpoint policy & detection tuning',
    summary: 'Find the cause of policy-driven blocks and false positives without weakening the intended security control.',
    steps: ['Reproduce the reported behaviour in a controlled environment', 'Review policy scope, precedence and endpoint state', 'Correlate detections with application behaviour and telemetry', 'Isolate root cause before proposing a narrow policy change', 'Verify the change and document security trade-offs'],
    tags: ['Sophos Central', 'Policy analysis', 'Root cause'],
  },
  {
    id: '03',
    title: 'Splunk SIEM & log correlation',
    summary: 'Correlate endpoint telemetry with security logs to validate alerts, investigate activity and establish context.',
    steps: ['Establish the event time range, host and user context', 'Search relevant telemetry with SPL', 'Correlate endpoint events with Windows and Sysmon records', 'Validate IOCs/IOAs and distinguish signal from noise', 'Record evidence and the investigative conclusion'],
    tags: ['Splunk SIEM', 'SPL', 'IOC validation'],
  },
  {
    id: '04',
    title: 'Technical research & documentation',
    summary: 'Turn repeatable troubleshooting and investigation findings into practical guidance for security practitioners.',
    steps: ['Identify a recurring operational or investigation problem', 'Validate behaviour with product telemetry or a lab', 'Document query patterns, evidence and expected outcomes', 'Add MITRE ATT&CK context where applicable', 'Publish a clear, reusable troubleshooting or investigation guide'],
    tags: ['Live Discover SQL', 'Runbooks', 'Knowledge sharing'],
  },
];

const capabilities = [
  ['SOC & incident response', ['EDR / XDR investigations', 'P1 / P2 response', 'Alert triage', 'Root-cause analysis', 'Containment validation', 'Remediation verification']],
  ['Threat hunting & research', ['MITRE ATT&CK', 'IOC / IOA validation', 'Live Discover SQL', 'TTP analysis', 'OSINT research', 'Evidence-led investigation']],
  ['SIEM & log analysis', ['Splunk SIEM / SPL', 'Windows Event Logs', 'Sysmon telemetry', 'Log correlation', 'Process-tree analysis', 'Registry artefacts']],
  ['Endpoint & platforms', ['Sophos Central', 'Intercept X', 'Windows / Server', 'macOS & Linux', 'Azure fundamentals', 'Hybrid environments']],
  ['Networking fundamentals', ['TCP/IP', 'DNS', 'HTTP / HTTPS', 'TLS / SSL', 'VPN', 'Proxy analysis']],
  ['Automation & engineering', ['PowerShell', 'Python', 'Diagnostic collection', 'Isolated lab reproduction', 'Runbooks', 'Technical documentation']],
];

const credentials = [
  ['CompTIA Security+ (SY0-701)', 'CompTIA', 'Certified'],
  ['Microsoft Certified: Azure Fundamentals (AZ-900)', 'Microsoft', 'Certified'],
  ['Microsoft Certified: Security, Compliance & Identity Fundamentals (SC-900)', 'Microsoft', 'Certified'],
  ['Certified in Cybersecurity (CC)', 'ISC2', 'Certified'],
  ['Sophos Central Certified Architect', 'Sophos', 'Certified'],
  ['Sophos Certified Endpoint Security Engineer', 'Sophos', 'Certified'],
  ['Sophos Central Certified Engineer', 'Sophos', 'Certified'],
  ['Sophos Central Support Engineer', 'Sophos', 'Certified'],
  ['Certified Ethical Hacker (CEH v13)', 'EC-Council', 'In progress'],
];

const recognition = [
  ['Top 10 Support Engineer — Sophos Global', 'Recognised among global support engineers for support quality, customer satisfaction, SLA adherence and knowledge-base impact.', 'GLOBAL · SUPPORT ENGINEERING'],
  ['Sophos Staff Community Contributor — Q2 2025', 'Recognised for practical technical answers and troubleshooting guidance for enterprise users.', 'CY25 · Q2'],
  ['Sophos Staff Community Contributor — Q3 2025', 'Recognised for the quality and consistency of technical contributions to the Sophos global community.', 'CY25 · Q3'],
  ['Sophos Staff Community Contributor — Q4 2025', 'Recognised for sustained technical output and engagement with the Sophos global community.', 'CY25 · Q4'],
  ['Sophos Community Staff Spotlight', 'Featured in the Sophos Community Blog for sustained technical contribution and product expertise.', 'COMMUNITY RECOGNITION'],
];

function Scene() {
  const canvas = useRef(null);
  useEffect(() => mountScene(canvas.current), []);
  return (
    <div className="global-scene" aria-hidden="true">
      <canvas ref={canvas} className="scene-canvas" />
      <div className="scene-vignette" />
    </div>
  );
}

function SectionTitle({ index, eyebrow, title, copy }) {
  return (
    <div className="section-heading">
      <div className="eyebrow"><span>{index}</span>{eyebrow}</div>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [expanded, setExpanded] = useState('');
  const [copied, setCopied] = useState(false);
  const [formStatus, setFormStatus] = useState('');
  const [year] = useState(() => new Date().getFullYear());
  const progress = useRef(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-section]')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));

    const updateProgress = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (progress.current) progress.current.style.transform = 'scaleX(' + ratio + ')';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateProgress);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealSelector = [
      '.section-heading', '.intro-copy', '.dossier-card', '.metric-row',
      '.timeline-item', '.investigation-card', '.capability-card',
      '.credential-row', '.education-panel', '.recognition-feature',
      '.recognition-list article', '.knowledge-inner > *', '.contact-card', '.contact-form',
    ].join(',');
    const revealElements = [...document.querySelectorAll(revealSelector)];
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    revealElements.forEach((element) => {
      element.classList.add('reveal');
      revealObserver.observe(element);
    });

    const tiltElements = [...document.querySelectorAll('[data-tilt]')];
    const canTilt = !reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];
    if (canTilt) {
      tiltElements.forEach((element) => {
        const onMove = (event) => {
          const rect = element.getBoundingClientRect();
          const x = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const y = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          element.style.setProperty('--tilt-x', (y * -5.5).toFixed(2) + 'deg');
          element.style.setProperty('--tilt-y', (x * 6.5).toFixed(2) + 'deg');
          element.classList.add('tilt-active');
        };
        const onLeave = () => {
          element.style.setProperty('--tilt-x', '0deg');
          element.style.setProperty('--tilt-y', '0deg');
          element.classList.remove('tilt-active');
        };
        element.addEventListener('pointermove', onMove, { passive: true });
        element.addEventListener('pointerleave', onLeave, { passive: true });
        cleanups.push(() => {
          element.removeEventListener('pointermove', onMove);
          element.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    return () => {
      revealObserver.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = 'mailto:' + EMAIL;
    }
  }

  function submitContact(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const subject = String(values.get('topic') || 'Portfolio enquiry');
    const body = [
      'Name: ' + values.get('name'),
      'Email: ' + values.get('email'),
      '',
      String(values.get('message') || ''),
    ].join('\n');
    setFormStatus('Your email application is opening with the message prepared.');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  return (
    <>
      <Scene />
      <div className="scene-hud" aria-hidden="true">
        <span>SECURITY ENVIRONMENT</span>
        <strong>{active.toUpperCase()}</strong>
        <i>LIVE / 3D</i>
      </div>
      <div className="scroll-progress" ref={progress} />
      <header className="site-header">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">RC<span>·</span></span>
          <span className="brand-copy">RUTVIK CHAVDA<small>SECURITY ENGINEERING</small></span>
        </a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '×' : '☰'}</button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          {navigation.map(([label, id]) => <a key={id} href={'#' + id} className={active === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Let's connect <span>↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home" data-section data-scene-index="0">
          <div className="hero-gridline" aria-hidden="true" />
          <div className="hero-copy">
            <div className="status-line"><i /> AVAILABLE FOR SECURITY ENGINEERING OPPORTUNITIES</div>
            <div className="eyebrow"><span>01</span> ENDPOINT SECURITY · SOC · DFIR · THREAT HUNTING</div>
            <h1><span className="name-line">Rutvik Chavda.</span><br />Endpoint security.<br /><em>Evidence first.</em></h1>
            <p className="hero-lead">I'm <strong>Rutvik Chavda</strong>, a former Sophos Endpoint Security Engineer with <strong>3 years and 3 months</strong> of enterprise experience. I investigate endpoint signals, validate detections and turn technical evidence into clear response decisions.</p>
            <div className="hero-actions">
              <a className="button primary" href="#experience">Explore experience <span>↘</span></a>
              <a className="button secondary" href="mailto:chavdarutvik1849@gmail.com?subject=Security%20Engineering%20Opportunity">Contact me <span>↗</span></a>
              <a className="button text-button" href="/rutvik-chavda-resume.pdf" target="_blank" rel="noreferrer">Download résumé <span>↓</span></a>
            </div>
            <div className="hero-meta">
              <span><b>3+ years</b> enterprise security</span>
              <span><b>P1 / P2</b> escalation ownership</span>
              <span><b>Top 2</b> Sophos community CY25</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="hero-emblem" aria-hidden="true">
              <div className="emblem-orbit orbit-one" />
              <div className="emblem-orbit orbit-two" />
              <div className="emblem-orbit orbit-three" />
              <div className="emblem-core"><div className="emblem-shield"><span>RC</span></div></div>
              <div className="emblem-coordinate coordinate-a">NODE / 001</div>
              <div className="emblem-coordinate coordinate-b">EDR TELEMETRY</div>
            </div>
            <div className="scene-label label-top"><span>LIVE EVIDENCE GRAPH</span><b>SYS / 001</b></div>
            <div className="scene-label label-bottom"><i /> TELEMETRY LINKED <span>·</span> SIGNAL ACTIVE</div>
            <div className="floating-card card-a"><small>ENDPOINT SIGNAL</small><strong>EDR / XDR</strong><span>Detection context</span></div>
            <div className="floating-card card-b"><small>INVESTIGATION STATE</small><strong>Evidence first</strong><span>Correlate · Validate · Respond</span></div>
          </div>
          <a className="scroll-cue" href="#about"><span /> SCROLL TO EXPLORE</a>
        </section>

        <section className="intro-section section-wrap" id="about" data-section data-scene-index="1">
          <SectionTitle index="01 / PROFILE" eyebrow="A practical security engineer" title={<>Evidence over <span>assumptions.</span></>} copy="A practical security engineer working where endpoint telemetry becomes an investigation — and an investigation becomes a decision." />
          <div className="intro-grid">
            <div className="intro-copy">
              <p>At <strong>Sophos</strong>, I progressed from Endpoint Security intern to Technical Support Engineer, handling complex endpoint security escalations for enterprise customers across Windows, macOS and Linux.</p>
              <p>My work covered alert triage, telemetry analysis, incident investigation, containment validation, remediation verification and customer communication. I reconstructed attack timelines using <strong>Windows Event Logs, Sysmon, process trees and registry artefacts</strong>; correlated endpoint signals with <strong>Splunk SIEM</strong>; and used Live Discover SQL to investigate endpoint data.</p>
              <p>I value practical troubleshooting, precise documentation and root-cause analysis over tool-driven guesswork. I map findings to <strong>MITRE ATT&CK</strong> so investigative reasoning is clear, repeatable and useful to the teams making response decisions.</p>
              <div className="tag-cloud">{['Endpoint security', 'SOC operations', 'Incident response', 'DFIR', 'Threat hunting', 'EDR / XDR', 'Splunk SIEM', 'MITRE ATT&CK', 'Sysmon', 'Live Discover SQL'].map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
            <aside className="dossier-card" data-tilt>
              <div className="dossier-head"><span>ANALYST PROFILE / 001</span><b><i /> OPEN TO WORK</b></div>
              <div className="dossier-id"><div className="avatar">RC</div><div><strong>Rutvik Chavda</strong><small>Endpoint Security · DFIR · SOC</small></div></div>
              <dl>
                <div><dt>Experience</dt><dd>3 years 3 months</dd></div>
                <div><dt>Location</dt><dd>Ahmedabad, Gujarat, India</dd></div>
                <div><dt>Education</dt><dd>B.Tech · Computer Engineering</dd></div>
                <div><dt>Platforms</dt><dd>Windows · macOS · Linux</dd></div>
                <div><dt>Languages</dt><dd>English · Hindi · Gujarati</dd></div>
              </dl>
              <div className="dossier-foot"><span>STATUS: AVAILABLE</span><span>RC / 2026</span></div>
            </aside>
          </div>
          <div className="metric-row">
            <div><strong>3+</strong><span>Years in endpoint security</span></div>
            <div><strong>P1 / P2</strong><span>Escalation ownership</span></div>
            <div><strong>Top 2</strong><span>Sophos community · CY25</span></div>
            <div><strong>100+</strong><span>Technical articles & guides</span></div>
          </div>
        </section>

        <section className="section-wrap" id="experience" data-section data-scene-index="2">
          <SectionTitle index="02 / EXPERIENCE" eyebrow="Professional experience" title={<>Ownership, from alert<br /><span>to outcome.</span></>} copy="Progression from endpoint security intern to L2/L3 technical support, supporting global enterprise customers and high-priority security cases." />
          <div className="timeline">
            {experience.map((item, index) => (
              <article className="timeline-item" key={item.role} data-tilt>
                <div className="timeline-index">{String(index + 1).padStart(2, '0')}<i /></div>
                <div className="timeline-date">{item.period}<small>{item.duration}</small></div>
                <div className="timeline-body">
                  <div className="role-heading"><div><h3>{item.role}</h3><p>{item.company}</p></div><span>{item.level}</span></div>
                  <p>{item.summary}</p>
                  {item.points.length > 0 && <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>}
                  <div className="tool-tags">{item.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-wrap" id="investigations" data-section data-scene-index="3">
          <SectionTitle index="03 / INVESTIGATIONS" eyebrow="Investigation domains" title={<>The work <span>behind</span><br />the alert.</>} copy="Representative methods from enterprise endpoint security work. Client names, private telemetry and undisclosed incident details are intentionally excluded." />
          <div className="investigation-grid">
            {investigations.map((item) => {
              const isOpen = expanded === item.id;
              return (
                <article className={isOpen ? 'investigation-card expanded' : 'investigation-card'} key={item.id} data-tilt>
                  <div className="card-top"><span>DOMAIN / {item.id}</span><span className="card-orbit">◎</span></div>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <div className="tool-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  {isOpen && <div className="method-detail"><h4>INVESTIGATION SEQUENCE</h4><ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol></div>}
                  <button className="method-toggle" type="button" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? '' : item.id)}>{isOpen ? 'Close method' : 'View method'} <span>{isOpen ? '−' : '+'}</span></button>
                </article>
              );
            })}
          </div>
          <p className="privacy-note"><span>⌑</span> These are representative workflows, not claims of public client case studies.</p>
        </section>

        <section className="section-wrap" id="capabilities" data-section data-scene-index="4">
          <SectionTitle index="04 / CAPABILITIES" eyebrow="Technical capabilities" title={<>Tools matter.<br /><span>Reasoning matters more.</span></>} copy="A practical toolkit spanning endpoint detection, incident investigation, log analysis, security operations and automation." />
          <div className="capability-grid">
            {capabilities.map(([title, items], index) => (
              <article className="capability-card" key={title} data-tilt>
                <div className="capability-head"><span>CAPABILITY / {String(index + 1).padStart(2, '0')}</span><b>↗</b></div>
                <h3>{title}</h3>
                <div className="capability-items">{items.map((item) => <span key={item}>{item}</span>)}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-wrap" id="credentials" data-section data-scene-index="5">
          <SectionTitle index="05 / CREDENTIALS" eyebrow="Professional credentials" title={<>Proof of work.<br /><span>Built on fundamentals.</span></>} copy="Professional security, Microsoft fundamentals and vendor credentials. Training courses and course-completion badges are not presented as certifications." />
          <div className="credentials-layout">
            <div className="credential-list">
              {credentials.map(([name, issuer, state], index) => (
                <div className="credential-row" key={name}>
                  <span className="credential-index">{String(index + 1).padStart(2, '0')}</span>
                  <div><strong>{name}</strong><small>{issuer}</small></div>
                  <span className={state === 'In progress' ? 'credential-state progress' : 'credential-state'}>{state}</span>
                </div>
              ))}
            </div>
            <aside className="education-panel" data-tilt>
              <span className="panel-label">EDUCATION / 01</span>
              <div className="education-icon">∿</div>
              <h3>B.Tech — Computer Engineering</h3>
              <p>U.V. Patel College of Engineering<br />Ganpat University</p>
              <span className="education-year">2019 — 2023</span>
              <div className="education-rule" />
              <span className="panel-label">LANGUAGES</span>
              <div className="language-tags"><span>English</span><span>Hindi</span><span>Gujarati</span></div>
            </aside>
          </div>
        </section>

        <section className="section-wrap" id="recognition" data-section data-scene-index="6">
          <SectionTitle index="06 / RECOGNITION" eyebrow="Community recognition" title={<>Work recognised<br /><span>by the community.</span></>} copy="Global support performance and sustained technical contribution to the Sophos community." />
          <div className="recognition-layout">
            <div className="recognition-feature" data-tilt>
              <span>CY25 / OVERALL / GLOBAL</span>
              <strong>TOP <em>2</em></strong>
              <h3>Sophos Staff Community Contributor</h3>
              <p>Recognised for sustained technical answers and practical guidance across Sophos Central, Intercept X and endpoint security.</p>
              <i>02</i>
            </div>
            <div className="recognition-list">
              {recognition.map(([title, copy, meta]) => <article key={title}><div><h3>{title}</h3><p>{copy}</p><small>{meta}</small>{title === 'Sophos Community Staff Spotlight' && <a className="recognition-source" href="https://community.sophos.com/b/community-blog/posts/sophos-community---staff-spotlight-rutvik-chavda" target="_blank" rel="noreferrer">Read the Sophos feature <span>↗</span></a>}</div><span>↗</span></article>)}
            </div>
          </div>
        </section>

        <section className="knowledge-band" id="knowledge" data-section data-scene-index="7">
          <div className="knowledge-inner">
            <div><div className="eyebrow"><span>07</span> TECHNICAL KNOWLEDGE</div><h2>Document what works.<br /><em>Share what matters.</em></h2></div>
            <div className="knowledge-copy"><strong>100<span>+</span></strong><small>TECHNICAL ARTICLES & GUIDES</small><p>My technical contributions cover endpoint policy tuning, Live Discover query patterns, false-positive root causes, product troubleshooting and MITRE ATT&CK-aligned investigation runbooks.</p><a href="https://medium.com/@chavdarutvik1849" target="_blank" rel="noreferrer">Read technical writing <span>↗</span></a></div>
          </div>
        </section>

        <section className="section-wrap contact-section" id="contact" data-section data-scene-index="8">
          <SectionTitle index="08 / CONTACT" eyebrow="Open to the right opportunity" title={<>Let's talk<br /><span>security.</span></>} copy="I'm open to Endpoint Security Engineering, EDR/XDR, SOC Analyst, DFIR and Incident Response opportunities. If your team values evidence-led investigations, technical ownership and practical problem-solving, let's connect." />
          <div className="contact-grid">
            <div className="contact-card" data-tilt>
              <span className="panel-label">DIRECT CHANNELS</span>
              <a href={'mailto:' + EMAIL}><small>EMAIL</small><strong>{EMAIL}</strong><span>↗</span></a>
              <a href="tel:+917226894089"><small>PHONE</small><strong>{PHONE}</strong><span>↗</span></a>
              <div className="social-links"><a href="https://www.linkedin.com/in/rutvik-chavda-584b37197/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/RIK1849" target="_blank" rel="noreferrer">GitHub ↗</a><a href="https://medium.com/@chavdarutvik1849" target="_blank" rel="noreferrer">Medium ↗</a></div>
              <button className="copy-button" type="button" onClick={copyEmail}>{copied ? 'Email copied ✓' : 'Copy email +'}</button>
            </div>
            <form className="contact-form" onSubmit={submitContact} data-tilt>
              <span className="panel-label">SECURE CHANNEL / 01</span>
              <label>Your name<input name="name" type="text" autoComplete="name" placeholder="Name" required /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label>
              <label>Topic<select name="topic" defaultValue="Professional opportunity"><option>Professional opportunity</option><option>Security engineering discussion</option><option>Technical collaboration</option><option>Other</option></select></label>
              <label>Message<textarea name="message" rows="3" placeholder="A little context goes a long way..." required /></label>
              <button className="button primary" type="submit">Prepare email <span>↗</span></button>
              <p className="form-status" aria-live="polite">{formStatus || 'This opens your email application. No form data is stored on this website.'}</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">RC<span>·</span> RUTVIK CHAVDA</a>
        <span>ENDPOINT SECURITY · INCIDENT RESPONSE · DFIR</span>
        <span>© {year} · BUILT WITH INTENT</span>
        <a href="#home">BACK TO TOP ↑</a>
      </footer>
    </>
  );
}

export default App;
