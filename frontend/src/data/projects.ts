import type { TechnologyName } from './portfolioContent'

export type ProjectPreviewKind =
  | 'event-booking'
  | 'website-builder'
  | 'collaborative-whiteboard'
  | 'portfolio'

export type Project = {
  id: string
  name: string
  category: string
  description: string
  technologies: TechnologyName[]
  previewKind: ProjectPreviewKind
  screenshot: string | null
  highlights?: string[]
  githubUrl?: string
  liveDemoUrl?: string
  status?: string
}

export const projects: Project[] = [
  {
    id: 'eventora',
    name: 'Eventora',
    category: 'Event booking platform',
    description:
      'A full-stack event booking application with authentication, role-based access, event management, ticket booking, and cancellation.',
    technologies: [
      'React',
      'TypeScript',
      'Node.js',
      'Express.js',
      'PostgreSQL',
      'Prisma',
      'Jest',
    ],
    previewKind: 'event-booking',
    screenshot: '/projects/eventora.webp',
    highlights: [
      'Atomic seat reservation',
      'Automated testing',
    ],
    githubUrl: 'https://github.com/Ayush-jaiswal18/Eventora',
    liveDemoUrl: 'https://eventora18.netlify.app',
  },
  {
    id: 'sitebuilder-ai',
    name: 'SiteBuilder AI',
    category: 'AI-powered website builder',
    description: 'An AI-powered website building application.',
    technologies: [
      'TypeScript',
      'REST APIs',
      'Better Auth',
      'PostgreSQL',
      'Prisma',
      'Netlify',
      'Render',
    ],
    previewKind: 'website-builder',
    screenshot: '/projects/sitebuilder-ai.webp',
    githubUrl: 'https://github.com/Ayush-jaiswal18/Site-Builder-AI',
    liveDemoUrl: 'https://site-builder-ai-psi.Netlify.app/',
  },
  {
    id: 'rtc-draw-app',
    name: 'RTC Draw App',
    category: 'Real-time collaborative whiteboard',
    description:
      'A collaborative drawing application with room-based communication, JWT authentication, and WebSocket integration.',
    technologies: [
      'Next.js',
      'Express.js',
      'WebSockets',
      'PostgreSQL',
      'Prisma',
      'Turborepo',
    ],
    previewKind: 'collaborative-whiteboard',
    screenshot: '/projects/rtc-draw.webp',
    githubUrl: 'https://github.com/Ayush-jaiswal18/RTC_DRAW_APP',
  },
  {
    id: 'ayushai',
    name: 'AyushAI',
    category: 'AI-powered developer portfolio',
    description:
      'An interactive portfolio with a resume-grounded AI assistant, resume parsing, structured output validation, session-based conversation memory, and FastAPI integration.',
    technologies: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'FastAPI',
      'Groq',
      'Python',
      'Pydantic',
    ],
    previewKind: 'portfolio',
    screenshot: '/projects/ayushai.webp',
    githubUrl: 'https://github.com/Ayush-jaiswal18/AI-Portfolio',
    liveDemoUrl: 'https://aj-portfolioai.netlify.app/',
    status: 'Live',
  },
]
