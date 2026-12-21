export type Project = {
  title: string
  description: string
  image: string
  href: string
}

export type Job = {
  role: string
  company: string
  period: string
  summary: string
  projects: Project[]
  highlights: string[]
}

export const profile = {
  name: 'Ihsan Hilmi Ubaidillah',
  role: 'Game Programmer',
  status: 'Open to work',
  email: 'ihsanhilmi.u@gmail.com',
  phone: '+62 856-1414-316',
  linkedin: 'linkedin.com/in/ihsangamedev',
  location: 'Indonesia',
  cvUrl: '/cv.pdf',
}

export const summary = {
  paragraphs: [
    'I am a product designer focused on turning messy, complex problems into calm and intuitive digital experiences. Over the past eight years I have worked across research, interaction design, prototyping, and visual systems, always balancing what people need with what the business has to achieve.',
    'I work closely with engineers, product managers, and marketers to take ideas from a rough sketch to a shipped product. Empathy guides my decisions, and I lean on modern tools to move fast without losing craft.',
  ],
  quote:
    'Curiosity keeps me learning. Whether it is a web app, a mobile flow, or a design system, I care about shipping work that genuinely makes a difference for the people who use it.',
}

export const jobs: Job[] = [
  {
    role: 'Game Programmer',
    company: 'Lumen Studio',
    period: '2022 - Present',
    summary:
      'I lead design on high-visibility products for regional fintech and commerce clients, owning the experience from discovery through launch across web and mobile.',
    projects: [
      {
        title: 'Pixel Pathway',
        description: 'A guided onboarding journey',
        image: '/images/project-1.png',
        href: '#',
      },
      {
        title: 'Flowstate',
        description: 'Frictionless checkout redesign',
        image: '/images/project-2.png',
        href: '#',
      },
      {
        title: 'Nova',
        description: 'Bold branding and web launch',
        image: '/images/project-3.png',
        href: '#',
      },
    ],
    highlights: [
      'Ran research and usability testing that shaped every major product decision',
      'Built and maintained a multi-brand design system used by four product teams',
      'Partnered with engineering to ship responsive interfaces across devices',
      'Mentored three junior designers through weekly critique sessions',
    ],
  },
  {
    role: 'Product Designer',
    company: 'Arus Digital',
    period: '2019 - 2022',
    summary:
      'I designed user-centred interfaces for SaaS dashboards and mobile apps, translating interview insights into measurable improvements.',
    projects: [
      {
        title: 'Horizon',
        description: 'Analytics made approachable',
        image: '/images/project-4.png',
        href: '#',
      },
      {
        title: 'ClearView',
        description: 'Simplifying team workflows',
        image: '/images/project-5.png',
        href: '#',
      },
    ],
    highlights: [
      'Led projects from concept to launch for web and mobile clients',
      'Produced flows, wireframes, and high-fidelity prototypes',
      'Contributed to sprint planning and roadmap prioritisation',
    ],
  },
  {
    role: 'Junior UI Designer',
    company: 'Kanvas Lab',
    period: '2017 - 2019',
    summary:
      'I supported senior designers with prototypes, visual assets, and documentation while learning fast in an agency environment.',
    projects: [],
    highlights: [
      'Designed wireframes and prototypes for client pitches',
      'Created personas and journey maps from research sessions',
      'Prepared polished assets for developer handoff',
    ],
  },
]

export const skills = [
  'User Research',
  'Wireframing',
  'Prototyping',
  'Interaction Design',
  'Responsive Web',
  'Usability Testing',
  'Visual Design',
  'Design Systems',
  'Framer',
  'Figma',
  'Photoshop',
  'Illustrator',
  'Spline',
  'Blender',
]

export const languages = ['Bahasa Indonesia', 'English', 'Japanese']

export const education = [
  {
    title: 'Institut Teknologi Bandung',
    detail: 'Bachelor of Visual Communication Design — 2017',
  },
  {
    title: 'Google UX Design Certificate',
    detail: 'August 2022',
  },
]
