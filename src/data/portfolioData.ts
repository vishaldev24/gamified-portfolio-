export interface MetricItem {
  value: string;
  label: string;
}

export interface ProjectData {
  id: string;
  signText: string;
  conceptLabel: string;
  title: string;
  subtitle: string;
  description: string;
  stats: MetricItem[];
  tools: string[];
  links: { label: string; url: string }[];
  accentColor: string;
}

export interface DecisionRow {
  project: string;
  decision: string;
  options: string;
  chosen: string;
  why: string;
  risk: string;
}

export interface EdgeCaseItem {
  area: string;
  screens: string;
  detail: string;
}

export interface MetroStationData {
  id: string;
  stationCode: string;
  signTitle: string;
  signSub: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: { title: string; detail: string }[];
  tags: string[];
}

export interface NpcProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  color: string;
  hair: string;
  outfitAlt: string;
  x: number;
  z: number;
  patrol: boolean;
  lines: string[];
}

export interface CabStop {
  id: string;
  name: string;
  desc: string;
  x: number;
  z: number;
  node: string;
  fact: string;
}

export const PORTFOLIO_DATA = {
  owner: {
    name: 'Vishal Rathod',
    initials: 'VR',
    hillsideSign: 'VISHAL RATHOD',
    role: 'Associate Product Designer (UI/UX, Design Systems, Accessibility)',
    location: 'Hyderabad, India (Open to onsite, hybrid and remote)',
    email: 'vishaldev2401@gmail.com',
    resumeUrl: '',
    linkedinUrl: 'https://linkedin.com/in/vishal-rathod-productdesigner',
    bio: "I spent three years in TV manufacturing quality, where I was selected best inspector and became sub-leader of a team of 35+. Now I design products that don't break: user flows, edge cases and error states, checked and documented. I'm open to onsite, hybrid and remote roles.",
    metrics: [
      { value: '~3 Yrs', label: 'Quality Operations' },
      { value: '35+', label: 'Inspectors Led' },
      { value: '40+', label: 'People Trained' },
      { value: '~30% → ~10%', label: 'Defect Rate Cut (1 Yr)' },
      { value: '3', label: 'Self-Initiated Concepts' },
      { value: 'Oct 2025+', label: 'Independent Design Work' },
    ],
  },

  projects: [
    {
      id: 'repairo',
      signText: 'REPAIRO',
      conceptLabel: 'Self-initiated concept project · Not released to users',
      title: 'Repairo',
      subtitle: 'A job app for local repair workers',
      description:
        'An 85-screen workflow with photo-first job documentation, numpad cost entry and icon-based navigation, so workers with limited reading ability can record jobs without typing.',
      stats: [
        { value: '85', label: 'Workflow Screens' },
        { value: '62', label: 'Design Variables' },
        { value: '175+', label: 'Reusable Assets' },
        { value: 'None', label: 'User Metrics (Concept)' },
      ],
      tools: [
        'Figma',
        'FigJam',
        'Design Tokens (62 Variables)',
        '175+ Reusable Assets',
        'Annotated Files for Handoff',
      ],
      links: [
        { label: 'Case Study', url: 'https://repairo-case-showcase.lovable.app' },
        { label: 'Figma Prototype', url: 'https://action-flee-78878932.figma.site' },
      ],
      accentColor: '#f59e0b',
    },
    {
      id: 'aurakshan',
      signText: 'AURAKSHAN',
      conceptLabel: 'Self-initiated concept project · Not released to users',
      title: 'Aurakshan',
      subtitle: 'A safety app for urban Indian women',
      description:
        'Informal conversations raised privacy concerns about always-on AI tracking, so the AI Guardian was redesigned around consent-gated, tiered interactions. Includes an instant-alert button with a 15-second cancel window ("Send alert now" / "Cancel, I\'m safe") and a guided flow for reporting digital abuse.',
      stats: [
        { value: '32', label: 'Designed Screens' },
        { value: '98 / 100', label: 'Lighthouse Accessibility (Automated)' },
        { value: '15s', label: 'Alert Cancel Window' },
        { value: 'None', label: 'User Metrics (Concept)' },
      ],
      tools: [
        'Figma',
        'FigJam',
        'Lighthouse',
        'Consent-Gated AI Guardian',
        'Guided Digital Abuse Flow',
      ],
      links: [
        { label: 'Case Study', url: 'https://aurakshan-cs-safe.lovable.app' },
        { label: 'Figma Prototype', url: 'https://memory-vary-27909173.figma.site' },
      ],
      accentColor: '#38bdf8',
    },
    {
      id: 'tarang',
      signText: 'TARANG',
      conceptLabel: 'Self-initiated concept project · Not released to users',
      title: 'Tarang',
      subtitle: 'A social platform built around user intent',
      description:
        'A mobile-first concept that puts wellbeing ahead of engagement. The Shield feature gives users control over content filtering, time limits and feed preferences.',
      stats: [
        { value: '20+', label: 'Designed Screens' },
        { value: '80+', label: 'Reusable Components' },
        { value: 'Shield', label: 'Wellbeing Controls' },
        { value: 'None', label: 'User Metrics (Concept)' },
      ],
      tools: [
        'Figma',
        'Component System',
        'Spacing Scale',
        'Motion Principles',
        'Shield User-Intent Controls',
      ],
      links: [
        { label: 'Case Study', url: 'https://tarang-case-study.vercel.app' },
        { label: 'Figma Prototype', url: 'https://revamp-shush-22720965.figma.site' },
      ],
      accentColor: '#10b981',
    },
  ] as ProjectData[],

  decisions: [
    {
      project: 'Repairo',
      decision: 'Job & Invoice Entry Method',
      options: 'Typed text forms vs. Voice-only input vs. Photo-first + Numpad',
      chosen: 'Photo-first documentation, numpad cost entry & icon navigation',
      why: 'Workers with limited reading ability can record jobs reliably without typing.',
      risk: 'Larger local photo payloads on budget devices; mitigated with offline queue and clear retry states.',
    },
    {
      project: 'Aurakshan',
      decision: 'AI Guardian Tracking Model',
      options: 'Always-on background AI tracking vs. Consent-gated tiered Guardian',
      chosen: 'Consent-gated, tiered AI interactions',
      why: 'Informal conversations raised clear privacy concerns about always-on tracking.',
      risk: 'Requires intentional check-in tiering; paired with one-tap Instant Alert access.',
    },
    {
      project: 'Aurakshan',
      decision: 'Instant Alert Safeguard',
      options: 'Immediate irreversible SOS vs. Hold-to-confirm vs. 15-second cancel window',
      chosen: '15-second cancel window ("Send alert now" / "Cancel, I\'m safe")',
      why: 'Prevents accidental panic alerts to trusted contacts while allowing immediate manual dispatch.',
      risk: 'Short wait if the user cannot tap twice; solved by placing "Send alert now" prominently.',
    },
    {
      project: 'Tarang',
      decision: 'Feed Control vs. Engagement Loops',
      options: 'Infinite engagement feed vs. Chronological-only vs. Shield intent controls',
      chosen: 'Shield feature (content filtering, time limits, feed preferences)',
      why: 'Puts user wellbeing ahead of passive engagement optimization.',
      risk: 'Lower session duration by design—directly aligned with user intent.',
    },
  ] as DecisionRow[],

  edgeCases: [
    {
      area: 'Repairo · Offline & Input Error States',
      screens: 'Job Capture · Cost Numpad · Sync Queue',
      detail:
        'Photo upload retry states on weak mobile signals, zero/invalid cost validation on the numpad, and icon-supported recovery prompts without dense error copy.',
    },
    {
      area: 'Aurakshan · False-Trigger & Sensitive Reporting',
      screens: 'SOS 15s Window · Digital Abuse Flow · Tiered Consent',
      detail:
        '15-second cancel window ("Send alert now" / "Cancel, I\'m safe") to avoid false alarms, plus calm save-and-exit states during digital abuse reporting.',
    },
    {
      area: 'Tarang · Over-Filtered Feeds & Time-Limit Reached',
      screens: 'Shield Filter Empty State · Daily Limit Screen',
      detail:
        'Actionable empty states when Shield filters exclude all posts, transparent time-limit pause screens, and reversible feed preference controls.',
    },
    {
      area: 'Accessibility & Handoff Verification',
      screens: 'WCAG 2.2 AA · Lighthouse · Annotated Figma Specs',
      detail:
        'Contrast checks, touch-target spacing, focus hierarchy, and automated Lighthouse audits (Aurakshan scored 98/100 in automated check).',
    },
  ] as EdgeCaseItem[],

  metroStations: [
    {
      id: 'metro-radiant',
      stationCode: 'Station 01 · Jan 2020 – Mar 2023',
      signTitle: 'RADIANT 2020',
      signSub: 'QA INSPECTOR & SUB-LEADER',
      title: 'Radiant Appliances & Electronics Pvt. Ltd.',
      subtitle: 'QA Inspector and Sub-Leader · Shamshabad, Telangana · Jan 2020 – Mar 2023',
      description:
        'Three years on TV manufacturing lines building a root-cause quality mindset that now drives my UI/UX edge-case and error-state documentation.',
      highlights: [
        {
          title: 'Best Inspector & Sub-Leader (35+ Team)',
          detail:
            'Selected best inspector for finding the most defects, then became sub-leader of a team of 35+ inspectors on a TV manufacturing line.',
        },
        {
          title: 'Defect Rate Cut (~30% to ~10%)',
          detail:
            'Organised inspection by testing pattern and checked testing and dispatch stages; with the team, cut the defect rate from about 30% to about 10% within a year (2021 to 2022).',
        },
        {
          title: 'End-to-End Quality Operations',
          detail:
            'Tracked recurring defects across models and brands; worked on golden samples, production testing, customer-side testing feedback, rework and dispatch.',
        },
        {
          title: 'Trained 40+ People',
          detail: 'Trained 40+ people on inspection process and working methods.',
        },
      ],
      tags: ['Quality Operations', '35+ Inspectors Led', '40+ Trained', '~30% → ~10% Defect Cut'],
    },
    {
      id: 'metro-transition',
      stationCode: 'Station 02 · Mar 2023 – Dec 2025',
      signTitle: 'BREAK 2023',
      signSub: 'CIVIL DIP. & SELF-STUDY',
      title: 'Career Transition, Education & Self-Study',
      subtitle: 'Mar 2023 – Dec 2025 · Civil Engineering Diploma (2019) → Front-End → UX & Figma',
      description:
        'Structured transition from engineering & manufacturing quality into front-end fundamentals, UX research, and product design systems.',
      highlights: [
        {
          title: 'Diploma in Civil Engineering (Feb 2019)',
          detail:
            'Ratnapuri Institutions of Technology (RIT-COP) — First Class with Distinction (80%).',
        },
        {
          title: 'Front-End Basics (2024)',
          detail:
            'freeCodeCamp: Responsive Web Design (July 2024), JavaScript Algorithms and Data Structures (2024), Front End Development Libraries (Sept 2024).',
        },
        {
          title: 'Google UX & Figma Mastery (2025)',
          detail:
            'Google UX Design Professional Certificate (Coursera, June 2025) and Professional Figma UI/UX Design (Skillshare, Oct 2025).',
        },
      ],
      tags: ['RIT-COP 80% Distinction', 'freeCodeCamp 2024', 'Google UX June 2025', 'Figma UI/UX Oct 2025'],
    },
    {
      id: 'metro-design',
      stationCode: 'Station 03 · Oct 2025 – Present',
      signTitle: 'DESIGN 2025',
      signSub: '3 CONCEPT PROJECTS',
      title: 'Independent Product Design & Systems',
      subtitle: '~1 Year of Independent Design Work (Since Oct 2025)',
      description:
        'Applied quality assurance discipline to three end-to-end self-initiated concept projects: Repairo, Aurakshan, and Tarang.',
      highlights: [
        {
          title: 'Design Systems & Variables',
          detail:
            'Built 62 design variables and 175+ reusable assets in Repairo, plus 80+ reusable components in Tarang.',
        },
        {
          title: 'Products That Don’t Break',
          detail:
            'Checked and documented user flows, edge cases, error states, WCAG 2.2 AA guidelines, and Lighthouse accessibility audits.',
        },
      ],
      tags: ['Repairo', 'Aurakshan', 'Tarang', 'WCAG 2.2 AA'],
    },
  ] as MetroStationData[],

  harborObservatory: {
    title: 'Harbor & Observatory — Skills, Certificates & AI Workflow',
    subtitle: 'Verified Capabilities, Certifications & Quality Recognition',
    description:
      'Every capability below reflects verified training, hands-on concept builds, and three years of quality operations—with no fabricated awards, hackathons, or testimonials.',
    groups: [
      {
        title: 'Design',
        detail: 'Figma (components, Auto Layout, variables), FigJam, prototyping, wireframing',
      },
      {
        title: 'UX',
        detail:
          'Information architecture, user flows, journey mapping, empathy mapping, usability testing (small-scale)',
      },
      {
        title: 'Systems and Accessibility',
        detail: 'Design tokens, component libraries, WCAG 2.2 AA guidelines, Lighthouse audits',
      },
      {
        title: 'Code (Foundational)',
        detail: 'HTML, CSS, JavaScript, React basics, GitHub',
      },
      {
        title: 'AI Tools & Workflow',
        detail: 'Figma AI, Claude, Lovable, Google AI Studio, Stitch',
      },
    ],
    certifications: [
      { title: 'Google UX Design Professional Certificate', detail: 'Coursera · June 2025' },
      { title: 'Professional Figma UI/UX Design', detail: 'Skillshare · Oct 2025' },
      { title: 'freeCodeCamp: Front End Development Libraries', detail: 'Sept 2024' },
      { title: 'freeCodeCamp: Responsive Web Design', detail: 'July 2024' },
      { title: 'freeCodeCamp: JavaScript Algorithms and Data Structures', detail: '2024' },
      {
        title: 'Award: Selected Best Inspector',
        detail: 'Radiant Appliances & Electronics Pvt. Ltd. (for finding the most defects)',
      },
    ],
  },
};

export const NPC_PROFILES: NpcProfile[] = [
  {
    id: 'npc-arjun',
    name: 'Inspector Arjun',
    initials: 'AJ',
    role: 'Inspection Gate Officer',
    color: '#f59e0b',
    hair: '#1e293b',
    outfitAlt: '#d97706',
    x: -7.5,
    z: 35,
    patrol: false,
    lines: [
      "Welcome to Vishal Rathod's island! Before designing digital products, Vishal spent three years in TV manufacturing quality at Radiant Appliances.",
      'He was selected Best Inspector for finding the most defects, then promoted to sub-leader managing a team of 35+ inspectors!',
      'Together with his team, Vishal cut the defect rate from about 30% to about 10% within a single year and trained over 40 people.',
    ],
  },
  {
    id: 'npc-raju',
    name: 'Repairman Raju',
    initials: 'RJ',
    role: 'Repairo Pavilion Citizen',
    color: '#fbbf24',
    hair: '#292524',
    outfitAlt: '#334155',
    x: -44.5,
    z: -21,
    patrol: true,
    lines: [
      "This tower showcases Repairo—one of Vishal's three self-initiated concept projects! Note that none of the three were released to users, so there are zero fake user metrics here.",
      'Repairo is an 85-screen workflow built for local repair workers with photo-first documentation, numpad cost entry, and icon-based navigation so workers can log jobs without typing.',
      'In Figma, Vishal structured 62 design variables and 175+ reusable assets, all annotated cleanly for developer handoff.',
    ],
  },
  {
    id: 'npc-meera',
    name: 'Meera',
    initials: 'MR',
    role: 'Aurakshan Safety Guide',
    color: '#38bdf8',
    hair: '#312e81',
    outfitAlt: '#0284c7',
    x: -44.5,
    z: -1,
    patrol: true,
    lines: [
      'Aurakshan is Vishal’s self-initiated concept safety app for urban Indian women across 32 screens.',
      'Informal conversations raised privacy worries about always-on AI tracking, so Vishal redesigned the AI Guardian around consent-gated, tiered interactions.',
      'It includes an instant-alert button with a 15-second cancel window ("Send alert now" / "Cancel, I\'m safe"), a guided digital-abuse reporting flow, and scored 98 out of 100 in an automated Lighthouse accessibility check!',
    ],
  },
  {
    id: 'npc-kabir',
    name: 'Kabir',
    initials: 'KB',
    role: 'Tarang Community Citizen',
    color: '#10b981',
    hair: '#0f172a',
    outfitAlt: '#059669',
    x: -44.5,
    z: 20,
    patrol: true,
    lines: [
      'Tarang is Vishal’s third self-initiated concept project—a mobile-first social platform built around user intent instead of engagement traps.',
      'Its Shield feature lets users set content filtering, time limits, and feed preferences.',
      'Vishal built 20+ screens backed by 80+ reusable components, a clear spacing scale, and intentional motion principles.',
    ],
  },
  {
    id: 'npc-sensei',
    name: 'Archivist Sensei',
    initials: 'AS',
    role: 'Decision & Edge-Case Keeper',
    color: '#60a5fa',
    hair: '#e2e8f0',
    outfitAlt: '#1e3a8a',
    x: -17.5,
    z: -11,
    patrol: false,
    lines: [
      'Vishal designs products that do not break. Inside the Decision Log Library, every choice lists the options considered, what was chosen, why, and the risk!',
      'Drive or walk north through the Edge Case Tunnel to inspect how he handles offline queues, numpad errors, and WCAG 2.2 AA accessibility.',
    ],
  },
  {
    id: 'npc-dev',
    name: 'Stationmaster Dev',
    initials: 'SD',
    role: 'Career Metro Conductor',
    color: '#fb923c',
    hair: '#1e1b4b',
    outfitAlt: '#9a3412',
    x: 43,
    z: -2,
    patrol: true,
    lines: [
      'Next stop on the Career Metro: Radiant Appliances in 2020, Career Transition in 2023, and Independent Design Projects since October 2025!',
      'Fun fact: Vishal earned a Diploma in Civil Engineering from RIT-COP in Feb 2019 with 80% First Class with Distinction.',
      'During his transition, he completed three freeCodeCamp front-end certificates in 2024, the Google UX Design Professional Certificate in June 2025, and Skillshare’s Professional Figma course in October 2025.',
    ],
  },
  {
    id: 'npc-hana',
    name: 'Hana-chan',
    initials: 'HN',
    role: 'Anime District Resident',
    color: '#ec4899',
    hair: '#f472b6',
    outfitAlt: '#be185d',
    x: -36,
    z: 48,
    patrol: true,
    lines: [
      'Welcome to the Neon Anime District! Here deep charcoal blueprint engineering meets vibrant anime storytelling.',
      'In his daily workflow, Vishal pairs Figma and FigJam with AI tools including Figma AI, Claude, Lovable, Google AI Studio, and Stitch.',
    ],
  },
  {
    id: 'npc-aya',
    name: 'Pilot Aya',
    initials: 'AY',
    role: 'Helipad & Observatory Chief',
    color: '#34d399',
    hair: '#38bdf8',
    outfitAlt: '#065f46',
    x: 19,
    z: 13,
    patrol: false,
    lines: [
      'The Helipad lights are pulsing "Open to Work"! Vishal is based in Hyderabad, India, and is open to onsite, hybrid, and remote Associate Product Designer roles.',
      'Visit the Observatory or Southern Harbor for his full skill stack—Figma Auto Layout, design tokens, WCAG 2.2 AA, HTML/CSS/JS/React basics, and his verified certificates.',
    ],
  },
];

export const CAB_STOPS: CabStop[] = [
  {
    id: 'gate',
    name: 'Inspection Gate',
    desc: 'QA Checkpoint Entrance',
    x: 0,
    z: 44,
    node: 'SC',
    fact: 'Ramesh Bhai: Heading to the Inspection Gate! Vishal led 35+ inspectors and helped cut defect rates from 30% to 10%.',
  },
  {
    id: 'cityhall',
    name: 'City Hall (About Vishal)',
    desc: 'Bio, Philosophy & Stats',
    x: 0,
    z: -6,
    node: 'CC',
    fact: 'Ramesh Bhai: Taking you to City Hall! Vishal designs products that do not break—flows, edge cases, and error states documented.',
  },
  {
    id: 'repairo',
    name: 'Repairo Pavilion',
    desc: 'Concept 01 · 85 Screens',
    x: -42,
    z: -24,
    node: 'NW',
    fact: 'Ramesh Bhai: Off to Repairo! An 85-screen self-initiated concept with photo-first job logging and numpad cost entry.',
  },
  {
    id: 'aurakshan',
    name: 'Aurakshan Pavilion',
    desc: 'Concept 02 · Safety App',
    x: -42,
    z: -3,
    node: 'CW',
    fact: 'Ramesh Bhai: Next stop Aurakshan! Consent-gated AI Guardian, 15s alert cancel window, and 98/100 Lighthouse accessibility.',
  },
  {
    id: 'tarang',
    name: 'Tarang Pavilion',
    desc: 'Concept 03 · Shield App',
    x: -42,
    z: 18,
    node: 'SW',
    fact: 'Ramesh Bhai: Driving to Tarang! Built around user intent with 80+ reusable components and Shield wellbeing controls.',
  },
  {
    id: 'decisions',
    name: 'Decision Log Library',
    desc: 'Options, Chosen & Risk Table',
    x: -24,
    z: -8,
    node: 'CC',
    fact: 'Ramesh Bhai: Dropping you at the Decision Log Library to inspect Vishal’s documented product trade-offs.',
  },
  {
    id: 'edgecases',
    name: 'Edge Case Tunnel',
    desc: 'Error States & Accessibility',
    x: -12,
    z: -36,
    node: 'NC',
    fact: 'Ramesh Bhai: Passing the Edge Case Tunnel! Every offline failure, retry, and empty state is accounted for.',
  },
  {
    id: 'metro',
    name: 'Career Metro (3 Stations)',
    desc: 'Radiant · Break · Design',
    x: 42,
    z: 0,
    node: 'CE',
    fact: 'Ramesh Bhai: Career Metro straight ahead! Covering Radiant QA (2020), RIT-COP & Certs (2023–25), and Design Projects (2025).',
  },
  {
    id: 'anime',
    name: 'Neon Anime District',
    desc: 'SW Corner Lanterns & Shops',
    x: -42,
    z: 40,
    node: 'SW',
    fact: 'Ramesh Bhai: Welcome to the Neon Anime District—deep charcoal blueprint meets vibrant anime nights!',
  },
  {
    id: 'helipad',
    name: 'Open-to-Work Helipad',
    desc: 'Email, LinkedIn & Location',
    x: 24,
    z: 8,
    node: 'SE',
    fact: 'Ramesh Bhai: Landing at the Open-to-Work Helipad! Vishal is in Hyderabad and open to onsite, hybrid, and remote roles.',
  },
  {
    id: 'harbor',
    name: 'Harbor & Observatory',
    desc: 'Skills, Certs & AI Workflow',
    x: 0,
    z: 68,
    node: 'HB',
    fact: 'Ramesh Bhai: Down to the Southern Harbor! Explore Vishal’s Google UX, Figma, freeCodeCamp certificates & AI workflow.',
  },
];
