import { BriefcaseBusiness } from 'lucide-react'
import { experienceEntries } from '../../data/portfolioContent'
import { Reveal } from '../ui/Reveal'

export function Experience() {
  return (
    <section
      aria-labelledby="experience-title"
      className="content-section experience-section"
      id="experience"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">03 <span>/</span> EXPERIENCE</p>
          <span className="section-side-note">Learning through building with a team.</span>
        </Reveal>

        <div className="experience-heading">
          <Reveal>
            <h2 className="section-title" id="experience-title">
              Work, in practice.
            </h2>
          </Reveal>
          <Reveal className="experience-summary" delay={0.06}>
            <p>
              A snapshot of my professional experience, focused on building
              useful software and working across the stack.
            </p>
          </Reveal>
        </div>

        <ol className="experience-timeline">
          {experienceEntries.map((entry) => (
            <li className="experience-entry" key={`${entry.company}-${entry.startDate}`}>
              <Reveal className="experience-date">
                <time dateTime={entry.startDate}>{entry.startLabel}</time>
                <span aria-hidden="true"> – </span>
                <time dateTime={entry.endDate}>{entry.endLabel}</time>
              </Reveal>
              <span aria-hidden="true" className="timeline-marker" />
              <Reveal className="experience-card" delay={0.08}>
                <div className="experience-card-top">
                  <span className="experience-icon">
                    <BriefcaseBusiness size={18} aria-hidden="true" />
                  </span>
                  <span className="experience-type">INTERNSHIP</span>
                </div>
                <h3>{entry.role}</h3>
                <p className="experience-company">{entry.company}</p>
                <ul className="responsibility-list">
                  {entry.responsibilities.map((responsibility) => (
                    <li key={responsibility}>{responsibility}</li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
