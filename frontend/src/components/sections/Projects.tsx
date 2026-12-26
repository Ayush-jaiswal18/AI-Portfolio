import { projects } from '../../data/projects'
import { ProjectCard } from '../projects/ProjectCard'
import { Reveal } from '../ui/Reveal'

export function Projects() {
  return (
    <section
      aria-labelledby="projects-title"
      className="content-section projects-section"
      id="projects"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">04 <span>/</span> PROJECTS</p>
          <span className="section-side-note">Selected work and experiments.</span>
        </Reveal>

        <div className="projects-intro">
          <Reveal>
            <h2 className="section-title" id="projects-title">
              Built to solve
              <br />
              <span>something real.</span>
            </h2>
          </Reveal>
          <Reveal className="projects-intro-note" delay={0.06}>
            <p>
              Applications across full-stack development, real-time
              collaboration, and applied AI.
            </p>
          </Reveal>
        </div>

        <div className="projects-grid">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              revealDelay={index * 0.06}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
