export type AboutContent = {
  introduction: string
  focusAreas: string[]
  education: {
    degree: string
    institution: string
    period: string
    location: string
  }
}

export type TechnologyName =
  | 'TypeScript'
  | 'JavaScript'
  | 'Python'
  | 'React'
  | 'Next.js'
  | 'HTML'
  | 'CSS'
  | 'Tailwind CSS'
  | 'Node.js'
  | 'Express.js'
  | 'FastAPI'
  | 'REST APIs'
  | 'WebSockets'
  | 'PostgreSQL'
  | 'MongoDB'
  | 'Git'
  | 'GitHub'
  | 'Docker'
  | 'Prisma'
  | 'Prisma ORM'
  | 'Jest'
  | 'Better Auth'
  | 'Netlify'
  | 'Render'
  | 'Turborepo'
  | 'Streamlit'
  | 'Pandas'
  | 'Plotly'
  | 'Groq'
  | 'Groq API'
  | 'Pydantic'
  | 'LLM Integration'
  | 'Prompt Engineering'
  | 'Structured Outputs'

export type Skill = {
  name: TechnologyName
}

export type SkillGroup = {
  id: string
  category: string
  icon: 'code' | 'frontend' | 'backend' | 'database' | 'ai' | 'tools'
  skills: Skill[]
}

export type ExperienceEntry = {
  role: string
  company: string
  startDate: string
  startLabel: string
  endDate: string
  endLabel: string
  responsibilities: string[]
}

export const portfolioProfile = {
  fullName: 'Ayush Deepak Jaiswal',
} as const

export const aboutContent: AboutContent = {
  introduction:
    `I'm ${portfolioProfile.fullName}, a Full Stack Developer and aspiring AI Engineer based in Nagpur, India. I'm interested in applied AI and intelligent applications, and in building real-time, scalable software with a focus on useful, user-centered experiences. I keep learning through hands-on problem-solving and thoughtful engineering.`,
  focusAreas: [
    'Full-stack web development',
    'Applied AI and intelligent applications',
    'Real-time, scalable software',
    'Continuous learning and problem-solving',
  ],
  education: {
    degree: 'B.Tech in Artificial Intelligence',
    institution: 'JD College of Engineering and Management',
    period: '2023–2027',
    location: 'Nagpur, Maharashtra',
  },
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    category: 'Languages',
    icon: 'code',
    skills: [
      { name: 'TypeScript' },
      { name: 'JavaScript' },
      { name: 'Python' },
    ],
  },
  {
    id: 'frontend',
    category: 'Frontend',
    icon: 'frontend',
    skills: [
      { name: 'React' },
      { name: 'Next.js' },
      { name: 'HTML' },
      { name: 'CSS' },
      { name: 'Tailwind CSS' },
    ],
  },
  {
    id: 'backend',
    category: 'Backend',
    icon: 'backend',
    skills: [
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'FastAPI' },
      { name: 'REST APIs' },
      { name: 'WebSockets' },
    ],
  },
  {
    id: 'databases',
    category: 'Databases and ORM',
    icon: 'database',
    skills: [
      { name: 'PostgreSQL' },
      { name: 'MongoDB' },
      { name: 'Prisma ORM' },
    ],
  },
  {
    id: 'ai-engineering',
    category: 'AI Engineering',
    icon: 'ai',
    skills: [
      { name: 'LLM Integration' },
      { name: 'Prompt Engineering' },
      { name: 'Groq API' },
      { name: 'Structured Outputs' },
      { name: 'Pydantic' },
    ],
  },
  {
    id: 'developer-tools',
    category: 'Developer Tools',
    icon: 'tools',
    skills: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Docker' },
      { name: 'Turborepo' },
      { name: 'Netlify' },
      { name: 'Render' },
    ],
  },
]

export const experienceEntries: ExperienceEntry[] = [
  {
    role: 'Full Stack Developer Intern',
    company: 'Progrentures Solution Pvt Ltd',
    startDate: '2025-10',
    startLabel: 'October 2025',
    endDate: '2026-03',
    endLabel: 'March 2026',
    responsibilities: [
      'Developed an online assessment platform with AI-powered proctoring.',
      'Built React dashboards and Node.js/Express REST APIs.',
      'Worked with PostgreSQL and MongoDB.',
      'Used Git and GitHub for collaborative development.',
    ],
  },
]
