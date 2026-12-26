import {
  BrainCircuit,
  Code2,
  Database,
  Monitor,
  Server,
  Wrench,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { skillGroups } from '../../data/portfolioContent'
import { Reveal } from '../ui/Reveal'
import { TechnologyBadge } from '../ui/TechnologyBadge'

const categoryIcons = {
  code: Code2,
  frontend: Monitor,
  backend: Server,
  database: Database,
  ai: BrainCircuit,
  tools: Wrench,
} satisfies Record<(typeof skillGroups)[number]['icon'], ComponentType<{ size?: number; 'aria-hidden'?: boolean }>>

export function Skills() {
  return (
    <section
      aria-labelledby="skills-title"
      className="content-section skills-section"
      id="skills"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">02 <span>/</span> TECHNICAL SKILLS</p>
          <span className="section-side-note">Tools and technologies I work with.</span>
        </Reveal>

        <div className="skills-heading">
          <Reveal className="skills-heading-copy">
            <h2 className="section-title" id="skills-title">
              A toolkit for
              <br />
              <span>thoughtful building.</span>
            </h2>
            <p>
              From interface to infrastructure, these are the technologies
              across my development toolkit.
            </p>
          </Reveal>

          <div className="skills-grid">
            {skillGroups.map((group, index) => {
              const CategoryIcon = categoryIcons[group.icon]

              return (
                <Reveal
                  className={`skill-group skill-group--${group.id}`}
                  delay={index * 0.045}
                  key={group.id}
                >
                  <div className="skill-group-heading">
                    <span className="skill-category-icon">
                      <CategoryIcon size={17} aria-hidden="true" />
                    </span>
                    <h3>{group.category}</h3>
                  </div>
                  <ul className="skill-list">
                    {group.skills.map((skill) => (
                      <li key={skill.name}>
                        <TechnologyBadge className="skill-chip" name={skill.name} />
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
