import { ArrowUpRight, ExternalLink } from 'lucide-react'
import type { Project } from '../../data/projects'
import { Reveal } from '../ui/Reveal'
import { TechnologyBadge } from '../ui/TechnologyBadge'
import { ProjectPreview } from './ProjectPreview'

type ProjectCardProps = {
  project: Project
  revealDelay?: number
}

export function ProjectCard({
  project,
  revealDelay = 0,
}: ProjectCardProps) {
  return (
    <Reveal className="project-card" delay={revealDelay}>
      <ProjectPreview project={project} />
      <div className="project-content">
        <div className="project-heading-row">
          <div>
            <p className="project-category">{project.category}</p>
            <h3>{project.name}</h3>
          </div>
          {project.status && (
            <span className="project-status">{project.status}</span>
          )}
        </div>

        <p className="project-description">{project.description}</p>

        {project.highlights && (
          <ul className="project-highlights">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        )}

        <ul aria-label={`${project.name} technologies`} className="project-technologies">
          {project.technologies.map((technology) => (
            <li key={technology}>
              <TechnologyBadge name={technology} />
            </li>
          ))}
        </ul>

        {(project.githubUrl || project.liveDemoUrl) && (
          <div className="project-actions">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                rel="noreferrer"
                target="_blank"
              >
                <ExternalLink size={15} aria-hidden="true" />
                GitHub
                <span className="sr-only"> for {project.name} (opens in a new tab)</span>
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                rel="noreferrer"
                target="_blank"
              >
                Live Demo
                <ArrowUpRight size={15} aria-hidden="true" />
                <span className="sr-only"> for {project.name} (opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </div>
    </Reveal>
  )
}
