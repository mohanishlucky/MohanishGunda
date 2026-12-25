export type TechCategory =
  | 'All'
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Embedded'
  | 'Tools';

export type ProjectCategory = 'All' | 'Tech' | 'Research';

export interface TechItem {
  name: string;
  category: Exclude<TechCategory, 'All'>;
  brandKey: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  tags: string[];
  techUsed: string[];
  isLive?: boolean;
  isFeatured?: boolean;
  liveUrl?: string;
  githubUrl?: string;
  previewVariant: 'embedded-linux' | 'medipulse' | 'smart-home' | 'ecoshield';
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
  url: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    firstName: 'Mohanish',
    fullName: 'Mohanish Gunda',
    roles: [
      'B.Tech Final Year',
      'Startup & Business Enthusiast',
      'AI & ML Builder',
      'Embedded Systems Engineer',
      'Full Stack Developer',
    ],
    degreeLine: 'B.Tech. ECE (2023–27) · VIT-Amaravati',
    location: 'Amaravati, India',
    email: 'mohanishgunda@gmail.com',
    phone: '+91-6305245688',
    avatarUrl: '/assets/aistudio/image_a69538da.png',
    avatarQuote: 'i was created to create.',
    resumeUrl: '/assets/aistudio/Updated_Resume_0444e700.pdf',
    githubUrl: 'https://github.com/mohanishlucky',
    linkedinUrl: 'https://www.linkedin.com/in/mohanishgunda/',
  },

  idCard: {
    handle: '@mohanishlucky · mg',
    statusLabel: 'available',
    headlineLead: "Hi, I'm ",
    headlineAccent: 'Mohanish',
    summary:
      'Focused on custom Embedded Linux, IoT health telemetry, full-stack web apps, AI agents & RAG tooling, and early-stage startup ideas.',
    githubHandle: 'GITHUB · @mohanishlucky',
  },

  recentlyListening: {
    title: 'Veezha Veera',
    artist: 'Sai Abhyankkar · O.M: Operation Mole',
    status: 'RECENTLY LISTENING',
    coverUrl: '/assets/aistudio/image_c6b74ba1.png',
    coverAlt: 'Veezha Veera album artwork from O.M: Operation Mole',
    spotifyUrl: 'https://open.spotify.com/track/2ch1SJBrQ4Q4j6kGDJfbPz?autoplay_ok=1',
    spotifyEmbedUrl:
      'https://open.spotify.com/embed/track/2ch1SJBrQ4Q4j6kGDJfbPz?utm_source=generator&theme=0',
  },

  about: [
    'Final-year B.Tech. Electronics & Communication Engineering student at Vellore Institute of Technology - Amaravati, building across both embedded hardware and modern full-stack software.',
    'Interested in building startups, learning AI & ML (agents, RAG, LLM tooling), and exploring stock market trading, product strategy, and market dynamics.',
    'Hands-on builder of custom Embedded Linux systems, IoT health telemetry, and connected hardware prototypes alongside web applications.',
  ],

  contactLinks: [
    {
      label: 'GitHub',
      handle: 'github.com/mohanishlucky',
      href: 'https://github.com/mohanishlucky',
      icon: 'github' as const,
      external: true,
    },
    {
      label: 'LinkedIn',
      handle: 'in/mohanishgunda',
      href: 'https://www.linkedin.com/in/mohanishgunda/',
      icon: 'linkedin' as const,
      external: true,
    },
    {
      label: 'Mail',
      handle: 'mohanishgunda@gmail.com',
      href: 'mailto:mohanishgunda@gmail.com',
      icon: 'mail' as const,
      external: false,
    },
    {
      label: 'Resume',
      handle: 'Updated_Resume.pdf',
      href: '/assets/aistudio/Updated_Resume_0444e700.pdf',
      icon: 'file' as const,
      external: true,
    },
  ],

  techCategories: [
    'All',
    'Languages',
    'Frontend',
    'Backend',
    'Databases',
    'Embedded',
    'Tools',
  ] as TechCategory[],

  techStack: [
    // Languages
    { name: 'JavaScript', category: 'Languages', brandKey: 'js' },
    { name: 'TypeScript', category: 'Languages', brandKey: 'ts' },
    { name: 'C++', category: 'Languages', brandKey: 'cpp' },
    { name: 'C', category: 'Languages', brandKey: 'c' },
    { name: 'Python', category: 'Languages', brandKey: 'python' },
    { name: 'Java', category: 'Languages', brandKey: 'java' },

    // Frontend
    { name: 'React', category: 'Frontend', brandKey: 'react' },
    { name: 'Next.js', category: 'Frontend', brandKey: 'nextjs' },
    { name: 'Tailwind CSS', category: 'Frontend', brandKey: 'tailwind' },
    { name: 'GSAP', category: 'Frontend', brandKey: 'gsap' },
    { name: 'Framer Motion', category: 'Frontend', brandKey: 'framer' },

    // Backend
    { name: 'Node.js', category: 'Backend', brandKey: 'nodejs' },
    { name: 'Express.js', category: 'Backend', brandKey: 'express' },
    { name: 'REST APIs', category: 'Backend', brandKey: 'rest' },
    { name: 'Socket.IO', category: 'Backend', brandKey: 'socketio' },
    { name: 'JWT', category: 'Backend', brandKey: 'jwt' },
    { name: 'Passport', category: 'Backend', brandKey: 'passport' },
    { name: 'Google OAuth', category: 'Backend', brandKey: 'google' },

    // Databases
    { name: 'MongoDB', category: 'Databases', brandKey: 'mongodb' },
    { name: 'Mongoose', category: 'Databases', brandKey: 'mongoose' },

    // Embedded (separate filter!)
    { name: 'Embedded C', category: 'Embedded', brandKey: 'cpu' },
    { name: 'Raspberry Pi 4', category: 'Embedded', brandKey: 'cpu' },
    { name: 'ESP32', category: 'Embedded', brandKey: 'cpu' },
    { name: 'ESP8266', category: 'Embedded', brandKey: 'cpu' },
    { name: 'Arduino', category: 'Embedded', brandKey: 'cpu' },
    { name: 'U-Boot & Buildroot', category: 'Embedded', brandKey: 'layers' },
    { name: 'Linux Character Drivers', category: 'Embedded', brandKey: 'linux' },
    { name: 'RTOS Fundamentals', category: 'Embedded', brandKey: 'layers' },
    { name: 'UART / SPI / I2C', category: 'Embedded', brandKey: 'radio' },
    { name: 'ESP32 WebServer', category: 'Embedded', brandKey: 'globe' },
    { name: 'Logic Analyzer', category: 'Embedded', brandKey: 'wrench' },
    { name: 'PulseView', category: 'Embedded', brandKey: 'wrench' },

    // Tools, Cloud & AI
    { name: 'Docker', category: 'Tools', brandKey: 'docker' },
    { name: 'AWS', category: 'Tools', brandKey: 'aws' },
    { name: 'Git', category: 'Tools', brandKey: 'git' },
    { name: 'GitHub', category: 'Tools', brandKey: 'github' },
    { name: 'Vercel', category: 'Tools', brandKey: 'vercel' },
    { name: 'OpenAI API', category: 'Tools', brandKey: 'openai' },
    { name: 'Gemini API', category: 'Tools', brandKey: 'gemini' },
    { name: 'LangChain', category: 'Tools', brandKey: 'langchain' },
    { name: 'LangGraph', category: 'Tools', brandKey: 'langgraph' },
    { name: 'Mistral AI', category: 'Tools', brandKey: 'mistral' },
    { name: 'AI Agents', category: 'Tools', brandKey: 'agents' },
    { name: 'RAG', category: 'Tools', brandKey: 'rag' },
    { name: 'Ubuntu Linux', category: 'Tools', brandKey: 'linux' },
    { name: 'VS Code', category: 'Tools', brandKey: 'code' },
  ] as TechItem[],

  projectCategories: ['All', 'Tech', 'Research'] as ProjectCategory[],

  projects: [
    {
      id: 'embedded-linux-stepper',
      title: 'Custom Embedded Linux & Deterministic Stepper Control',
      year: '2026',
      category: 'Research',
      description:
        'Built a custom Embedded Linux stack for Raspberry Pi 4 (AArch64 toolchain, U-Boot, Linux kernel, Buildroot rootfs) with character device drivers and high-resolution timer stepper control validated via encoder and logic analyzer.',
      tags: ['Embedded Linux', 'AArch64', 'U-Boot', 'Buildroot', 'Kernel Drivers'],
      techUsed: [
        'C',
        'Embedded C',
        'Raspberry Pi 4',
        'U-Boot & Buildroot',
        'Linux Character Drivers',
        'Logic Analyzer',
        'Ubuntu Linux',
      ],
      isFeatured: true,
      isLive: false,
      githubUrl: 'https://github.com/mohanishlucky',
      previewVariant: 'embedded-linux',
    },
    {
      id: 'medipulse-iot',
      title: 'MediPulse – IoT Remote Patient Monitoring System',
      year: '2025',
      category: 'Tech',
      description:
        'Engineered ESP8266 Embedded C firmware integrating MAX30102 and MPU6050 over I2C for real-time heart rate, SpO2, activity, and fall detection with moving-average filtering and 3-second HTTP POST backend telemetry.',
      tags: ['Embedded C', 'ESP8266', 'I2C', 'MAX30102', 'MPU6050'],
      techUsed: [
        'C',
        'Embedded C',
        'ESP8266',
        'UART / SPI / I2C',
        'REST APIs',
      ],
      isFeatured: true,
      isLive: true,
      githubUrl: 'https://github.com/mohanishlucky',
      previewVariant: 'medipulse',
    },
    {
      id: 'smart-home-esp32',
      title: 'Smart Home Automation System',
      year: '2025',
      category: 'Tech',
      description:
        'Developed an ESP32 controller integrating DHT11, LDR, and ultrasonic sensors with a 2-channel relay for automated lighting and fan control, hardware AUTO/MANUAL switching, and an onboard Wi-Fi web interface.',
      tags: ['ESP32', 'Embedded C', 'ESP32 WebServer', 'Sensors', 'Relay'],
      techUsed: [
        'C',
        'Embedded C',
        'ESP32',
        'ESP32 WebServer',
      ],
      isFeatured: false,
      isLive: true,
      githubUrl: 'https://github.com/mohanishlucky',
      previewVariant: 'smart-home',
    },
    {
      id: 'ecoshield-forest',
      title: 'EcoShield – Forest Anti-Poaching System for Plants and Animals',
      year: '2024',
      category: 'Tech',
      description:
        'Developed an IoT-based Forest Anti-Poaching System using Arduino Uno, ESP8266, and Embedded C++ to detect illegal logging, forest fires, and intrusions via MPU6050, Flame, Sound, and DHT11 sensors on a solar-powered ESP-NOW/RF wireless sensor network with GPS tracking, OLED monitoring, and buzzer alerts.',
      tags: ['Embedded C++', 'Arduino Uno', 'ESP8266', 'ESP-NOW / RF', 'GPS & OLED'],
      techUsed: [
        'C++',
        'Arduino',
        'ESP8266',
      ],
      isFeatured: false,
      isLive: false,
      githubUrl: 'https://github.com/mohanishlucky',
      previewVariant: 'ecoshield',
    },
  ] as ProjectItem[],

  education: [
    {
      degree: 'B.Tech. Electronics & Communication Engineering',
      institution: 'Vellore Institute of Technology - Amaravati',
      year: '2023–27',
    },
    {
      degree: 'Senior Secondary (Class XII)',
      institution: 'BIEAP Board',
      year: '2021–23',
    },
    {
      degree: 'Secondary (Class X)',
      institution: 'CBSE Board',
      year: '2021',
    },
  ] as EducationItem[],

  certifications: [
    {
      title: 'Embedded System Design',
      issuer: 'Maven Silicon',
      year: '2025',
      url: 'https://drive.google.com/file/d/1O0vfASUKVsTabwEnF1cjM-9Anaw-U0dU/view?usp=sharing',
    },
    {
      title: 'C Programming',
      issuer: 'NexGen',
      year: '2024',
      url: 'https://drive.google.com/file/d/1xpl_MMoncTUYzmkHYEp7KqIoOqW6vx_W/view?usp=sharing',
    },
  ] as CertificationItem[],

  footer: {
    heading: 'Scrolled Too Far',
    subtext:
      'Open to software & embedded engineering internships, AI/ML builds, and early-stage startup conversations.',
    ctaLabel: "Let's Talk",
    quote:
      '“Reliable engineering meets sharp business thinking — build products people actually need.”',
  },
};
