export type PortfolioLinks = {
  github: string
  email: string | null
  linkedin: string | null
  resume: string | null
  projects: string | null
}

export const portfolioLinks: PortfolioLinks = {
  github: 'https://github.com/Ayush-jaiswal18',
  email: null,
  linkedin: 'https://www.linkedin.com/in/ayush--jaiswal/',
  resume: '/resume/Ayush_Jaiswal_Resume_2026.pdf',
  projects: '#projects',
} as const
