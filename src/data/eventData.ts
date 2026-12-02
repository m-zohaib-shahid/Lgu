export type TrackCategory = 'AI' | 'Web' | 'Security';
export type BlockFilter = 'All' | 'Morning' | 'Afternoon';

export interface Speaker {
  id: string;
  name: string;
  role: string;
  department: string;
  track: TrackCategory;
  sessionId: string;
  sessionTitle: string;
  sessionTime: string;
  duration: string;
  room: string;
  bio: string;
  abstract: string;
  topics: string[];
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export interface ScheduleItem {
  id: string;
  time: string;
  endTime: string;
  durationLabel: string;
  block: 'Morning' | 'Break' | 'Afternoon';
  title: string;
  description: string;
  room: string;
  floor: string;
  speakerId?: string;
  speakerName?: string;
  speakerImage?: string;
  isBreak?: boolean;
}

export interface DisciplineArea {
  id: string;
  number: string;
  title: string;
  summary: string;
  labRoom: string;
  linkedSessionId: string;
  modules: string[];
  openDayDemo: string;
}

export interface CampusRoom {
  id: string;
  name: string;
  wing: string;
  capacity: string;
  focus: string;
  sessionIds: string[];
}

export const EVENT_INFO = {
  title: 'LGU CS Open Day 2026',
  shortBrand: 'LGU CS Open Day',
  tagline: 'Meet the department. Meet your future.',
  dateLabel: '15 December 2026',
  isoDate: '2026-12-15',
  timeWindow: '09:00 – 15:30',
  department: 'Department of Computer Science',
  university: 'Lahore Garrison University',
  universityUrl: 'https://lgu.edu.pk',
  email: 'cs.openday@lgu.edu.pk',
  addressLines: [
    'Department of Computer Science',
    'Lahore Garrison University',
    'Sector C, Phase VI, DHA, Lahore',
  ],
  labImage: '/src/assets/images/lgu_campus_hd_1796238443282.jpg',
  labImageAlt: 'Lahore Garrison University main campus courtyard and academic buildings in DHA Phase VI',
  studentAttribution: {
    rollNo: '233',
  },
};

export const DISCIPLINE_AREAS: DisciplineArea[] = [
  {
    id: 'ai',
    number: '01',
    title: 'Artificial Intelligence & ML',
    summary:
      'Applied machine learning pipelines, predictive modeling, and local industry deployment.',
    labRoom: 'Hall A · AI Keynote & Lab',
    linkedSessionId: 'sess-ml-keynote',
    modules: [
      'Supervised & unsupervised learning workflows',
      'Computer vision & local language datasets',
      'Model evaluation and ethical deployment',
    ],
    openDayDemo:
      'Live walkthrough of training an image classifier from scratch and deploying inference locally.',
  },
  {
    id: 'web',
    number: '02',
    title: 'Web Engineering & Accessibility',
    summary:
      'Semantic interfaces, responsive layout systems, and high-performance full-stack applications.',
    labRoom: 'Lab 2 · Web Studio',
    linkedSessionId: 'sess-web-workshop',
    modules: [
      'Semantic HTML5 & WCAG contrast architecture',
      'CSS Grid, Flexbox & fluid layout mathematics',
      'Client-side state & performance optimization',
    ],
    openDayDemo:
      'Hands-on build clinic auditing slow interfaces and transforming them into accessible responsive layouts.',
  },
  {
    id: 'security',
    number: '03',
    title: 'Cyber Security & Defence',
    summary:
      'Adversarial threat modeling, secure coding practices, and live vulnerability testing.',
    labRoom: 'Lab 1 · Security Sandbox',
    linkedSessionId: 'sess-sec-demo',
    modules: [
      'OWASP Top 10 injection & auth bypass patterns',
      'Network traffic inspection & packet hardening',
      'Secure input validation & session defense',
    ],
    openDayDemo:
      'Controlled red-vs-blue demonstration showing how unvalidated inputs are exploited and patched.',
  },
  {
    id: 'systems',
    number: '04',
    title: 'Systems, Databases & Networks',
    summary:
      'Relational schema architecture, distributed routing, and practical software engineering foundations.',
    labRoom: 'Hall B · Capstone Showcase',
    linkedSessionId: 'sess-showcase',
    modules: [
      'Relational normalization & query indexing',
      'TCP/IP routing & campus network topologies',
      'Team capstone engineering & version control',
    ],
    openDayDemo:
      'Graduating CS teams present live working databases, IoT prototypes, and desktop/web capstones.',
  },
];

export const SPEAKERS: Speaker[] = [
  {
    id: 'ayesha-khan',
    name: 'Dr. Ayesha Khan',
    role: 'Professor of Artificial Intelligence',
    department: 'AI & Data Science Group',
    track: 'AI',
    sessionId: 'sess-ml-keynote',
    sessionTitle: 'Keynote: Machine learning for beginners',
    sessionTime: '10:00',
    duration: '60 min',
    room: 'Hall A',
    bio: 'Leads applied machine learning research focused on computer vision and industrial automation across Pakistan.',
    abstract:
      'A clear, jargon-free introduction to how modern machine learning models learn patterns from data, paired with real case studies from Pakistani healthcare, agriculture, and logistics teams.',
    topics: [
      'Machine learning for beginners',
      'AI in Pakistani industry',
    ],
    image: '/src/assets/images/speaker_ayesha_hd_1796238441661.jpg',
    imageAlt: 'Portrait of Dr. Ayesha Khan, Professor of Artificial Intelligence',
    featured: true,
  },
  {
    id: 'bilal-ahmed',
    name: 'Mr. Bilal Ahmed',
    role: 'Senior Lecturer in Web Design',
    department: 'Software & Web Systems',
    track: 'Web',
    sessionId: 'sess-web-workshop',
    sessionTitle: 'Web design workshop',
    sessionTime: '11:00',
    duration: '90 min',
    room: 'Lab 2',
    bio: 'Builds fast, accessible web applications and teaches modern frontend architecture and UI engineering.',
    abstract:
      'An interactive 90-minute workshop demonstrating how clean semantic structure, responsive CSS grids, and keyboard accessibility create fast interfaces that work reliably on every screen.',
    topics: [
      'Accessible layout architecture',
      'Building fast responsive interfaces',
    ],
    image: '/src/assets/images/speaker_bilal_hd_1796238440802.jpg',
    imageAlt: 'Portrait of Mr. Bilal Ahmed, Senior Lecturer in Web Design',
  },
  {
    id: 'sana-malik',
    name: 'Ms. Sana Malik',
    role: 'Cyber Security Lead & Instructor',
    department: 'Information Security Lab',
    track: 'Security',
    sessionId: 'sess-sec-demo',
    sessionTitle: 'Cyber security live demo',
    sessionTime: '13:30',
    duration: '60 min',
    room: 'Lab 1',
    bio: 'Demonstrates how attackers think and audit real applications so students learn to engineer safer software.',
    abstract:
      'Watch a live sandboxed audit uncover weak authentication, injection flaws, and misconfigured headers—followed immediately by the defensive code fixes every developer should apply.',
    topics: [
      'Live web vulnerability walkthrough',
      'Defensive patterns for student developers',
    ],
    image: '/src/assets/images/speaker_sana_hd_1796238442346.jpg',
    imageAlt: 'Portrait of Ms. Sana Malik, Cyber Security Lead and Instructor',
  },
];

export const SCHEDULE_ITEMS: ScheduleItem[] = [
  {
    id: 'sess-welcome',
    time: '09:00',
    endTime: '10:00',
    durationLabel: '60m',
    block: 'Morning',
    title: 'Welcome and department tour',
    description:
      'Registration desk check-in, faculty welcome briefing, and guided walk through the CS labs.',
    room: 'Hall A',
    floor: 'Ground Floor',
  },
  {
    id: 'sess-ml-keynote',
    time: '10:00',
    endTime: '11:00',
    durationLabel: '60m',
    block: 'Morning',
    title: 'Keynote: Machine learning for beginners',
    description:
      'Core concepts of supervised learning and real AI deployments across Pakistani industry.',
    room: 'Hall A',
    floor: 'Ground Floor',
    speakerId: 'ayesha-khan',
    speakerName: 'Dr. Ayesha Khan',
    speakerImage: '/src/assets/images/speaker_ayesha_hd_1796238441661.jpg',
  },
  {
    id: 'sess-web-workshop',
    time: '11:00',
    endTime: '12:30',
    durationLabel: '90m',
    block: 'Morning',
    title: 'Web design workshop',
    description:
      'Hands-on session covering clean semantic structure, responsive grids, and accessibility.',
    room: 'Lab 2',
    floor: '1st Floor · CS Block',
    speakerId: 'bilal-ahmed',
    speakerName: 'Mr. Bilal Ahmed',
    speakerImage: '/src/assets/images/speaker_bilal_hd_1796238440802.jpg',
  },
  {
    id: 'sess-break',
    time: '12:30',
    endTime: '13:30',
    durationLabel: '60m',
    block: 'Break',
    title: 'Lunch and prayer break',
    description:
      'Refreshments served for registered guests alongside student advisory help desks.',
    room: 'Courtyard',
    floor: 'Central Atrium',
    isBreak: true,
  },
  {
    id: 'sess-sec-demo',
    time: '13:30',
    endTime: '14:30',
    durationLabel: '60m',
    block: 'Afternoon',
    title: 'Cyber security live demo',
    description:
      'Interactive offensive-to-defensive demonstration showing how common exploits are mitigated.',
    room: 'Lab 1',
    floor: '1st Floor · CS Block',
    speakerId: 'sana-malik',
    speakerName: 'Ms. Sana Malik',
    speakerImage: '/src/assets/images/speaker_sana_hd_1796238442346.jpg',
  },
  {
    id: 'sess-showcase',
    time: '14:30',
    endTime: '15:30',
    durationLabel: '60m',
    block: 'Afternoon',
    title: 'Student project showcase',
    description:
      'Final-year capstones, robotics prototypes, and Q&A with graduating CS students.',
    room: 'Hall B',
    floor: 'Ground Floor',
  },
];

export const CAMPUS_ROOMS: CampusRoom[] = [
  {
    id: 'hall-a',
    name: 'Hall A · Main Auditorium',
    wing: 'CS Block · Ground Floor',
    capacity: '180 seats',
    focus: 'Welcome briefing & AI keynote address',
    sessionIds: ['sess-welcome', 'sess-ml-keynote'],
  },
  {
    id: 'lab-2',
    name: 'Lab 2 · Web Engineering Studio',
    wing: 'CS Block · First Floor',
    capacity: '48 workstations',
    focus: 'Hands-on web design & accessibility lab',
    sessionIds: ['sess-web-workshop'],
  },
  {
    id: 'lab-1',
    name: 'Lab 1 · Security Sandbox',
    wing: 'CS Block · First Floor',
    capacity: '44 workstations',
    focus: 'Live network defense & penetration testing demo',
    sessionIds: ['sess-sec-demo'],
  },
  {
    id: 'hall-b',
    name: 'Hall B · Capstone Exhibition',
    wing: 'CS Block · Ground Floor',
    capacity: '24 demo booths',
    focus: 'Final-year student projects & admissions desk',
    sessionIds: ['sess-showcase'],
  },
];

export const INSTITUTIONS = [
  'Lahore Garrison University',
  'University of the Punjab',
  'GC University Lahore',
  'School or College',
];

export const PROGRAMMES = [
  { value: 'bscs', label: 'BS Computer Science' },
  { value: 'bsse', label: 'BS Software Engineering' },
  { value: 'bsit', label: 'BS Information Technology' },
  { value: 'undecided', label: 'Not sure yet' },
];
