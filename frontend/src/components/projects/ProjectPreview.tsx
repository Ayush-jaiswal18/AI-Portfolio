import {
  Bot,
  PencilRuler,
  Ticket,
  WandSparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Project } from '../../data/projects'

const previewIcons: Record<Project['previewKind'], LucideIcon> = {
  'event-booking': Ticket,
  'website-builder': WandSparkles,
  'collaborative-whiteboard': PencilRuler,
  portfolio: Bot,
}

type ProjectPreviewProps = {
  project: Project
}

export function ProjectPreview({ project }: ProjectPreviewProps) {
  const PreviewIcon = previewIcons[project.previewKind]

  if (project.screenshot) {
    return (
      <div className={`project-preview project-preview--${project.previewKind}`}>
        <img
          alt={`${project.name} project screenshot`}
          className="project-screenshot"
          loading="lazy"
          src={project.screenshot}
        />
      </div>
    )
  }

  return (
    <div
      aria-label={`${project.name} screenshot placeholder`}
      className={`project-preview project-preview--${project.previewKind} project-preview-placeholder`}
      role="img"
    >
      <div aria-hidden="true" className="project-placeholder-content">
        <span className="project-placeholder-label">VISUAL PLACEHOLDER</span>
        <span className="project-placeholder-symbol">
          <PreviewIcon size={34} strokeWidth={1.4} />
        </span>
        <span className="project-placeholder-note">Screenshot not yet available</span>
      </div>
    </div>
  )
}
