import {
  BrainCircuit,
  Braces,
  MessageSquareText,
  Radio,
  Workflow,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TechnologyName } from '../../data/portfolioContent'
import cssLogo from '../../assets/technology/css.svg'
import dockerLogo from '../../assets/technology/docker.svg'
import expressLogo from '../../assets/technology/express.svg'
import fastapiLogo from '../../assets/technology/fastapi.svg'
import gitLogo from '../../assets/technology/git.svg'
import githubLogo from '../../assets/technology/github.svg'
import htmlLogo from '../../assets/technology/html5.svg'
import javascriptLogo from '../../assets/technology/javascript.svg'
import jestLogo from '../../assets/technology/jest.svg'
import mongodbLogo from '../../assets/technology/mongodb.svg'
import nextLogo from '../../assets/technology/nextdotjs.svg'
import nodeLogo from '../../assets/technology/nodedotjs.svg'
import pandasLogo from '../../assets/technology/pandas.svg'
import plotlyLogo from '../../assets/technology/plotly.svg'
import postgresqlLogo from '../../assets/technology/postgresql.svg'
import pydanticLogo from '../../assets/technology/pydantic.svg'
import prismaLogo from '../../assets/technology/prisma.svg'
import pythonLogo from '../../assets/technology/python.svg'
import reactLogo from '../../assets/technology/react.svg'
import renderLogo from '../../assets/technology/render.svg'
import streamlitLogo from '../../assets/technology/streamlit.svg'
import tailwindLogo from '../../assets/technology/tailwindcss.svg'
import turborepoLogo from '../../assets/technology/turborepo.svg'
import typescriptLogo from '../../assets/technology/typescript.svg'
import netlifyLogo from '../../assets/technology/vercel.svg'

const brandLogos: Partial<Record<TechnologyName, string>> = {
  React: reactLogo,
  'Next.js': nextLogo,
  TypeScript: typescriptLogo,
  JavaScript: javascriptLogo,
  Python: pythonLogo,
  'Node.js': nodeLogo,
  'Express.js': expressLogo,
  FastAPI: fastapiLogo,
  'Tailwind CSS': tailwindLogo,
  PostgreSQL: postgresqlLogo,
  MongoDB: mongodbLogo,
  'Prisma ORM': prismaLogo,
  Prisma: prismaLogo,
  Pydantic: pydanticLogo,
  Git: gitLogo,
  GitHub: githubLogo,
  Docker: dockerLogo,
  Turborepo: turborepoLogo,
  Netlify: netlifyLogo,
  Render: renderLogo,
  HTML: htmlLogo,
  CSS: cssLogo,
  Jest: jestLogo,
  Streamlit: streamlitLogo,
  Pandas: pandasLogo,
  Plotly: plotlyLogo,
}

const conceptIcons: Partial<Record<TechnologyName, LucideIcon>> = {
  'LLM Integration': BrainCircuit,
  'Prompt Engineering': MessageSquareText,
  'REST APIs': Workflow,
  WebSockets: Radio,
  'Structured Outputs': Braces,
  Groq: BrainCircuit,
  'Groq API': BrainCircuit,
}

type TechnologyBadgeProps = {
  name: TechnologyName
  className?: string
}

export function TechnologyBadge({ name, className = '' }: TechnologyBadgeProps) {
  const logo = brandLogos[name]
  const ConceptIcon = conceptIcons[name]
  const fallbackMark = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return (
    <span className={`technology-badge ${className}`.trim()}>
      {logo ? (
        <img alt="" aria-hidden="true" className="technology-logo" src={logo} />
      ) : ConceptIcon ? (
        <ConceptIcon aria-hidden="true" className="technology-concept-icon" size={16} />
      ) : (
        <span aria-hidden="true" className="technology-fallback-mark">
          {fallbackMark}
        </span>
      )}
      <span className="technology-name">{name}</span>
    </span>
  )
}
