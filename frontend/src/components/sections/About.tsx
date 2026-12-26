import { GraduationCap } from 'lucide-react'
import { aboutContent } from '../../data/portfolioContent'
import { Reveal } from '../ui/Reveal'

export function About() {
  return (
    <section
      aria-labelledby="about-title"
      className="content-section about-section"
      id="about"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">01 <span>/</span> ABOUT</p>
          <span className="section-side-note">A little context, a lot of curiosity.</span>
        </Reveal>

        <div className="about-layout">
          <Reveal className="about-intro">
            <h2 className="section-title" id="about-title">
              Curious by nature.
              <br />
              <span>Built to create.</span>
            </h2>
            <p className="about-copy">{aboutContent.introduction}</p>
          </Reveal>

          <Reveal className="education-card" delay={0.08}>
            <div className="education-card-top">
              <span className="education-icon">
                <GraduationCap size={19} aria-hidden="true" />
              </span>
              <span className="education-label">EDUCATION</span>
            </div>
            <div>
              <p className="education-period">{aboutContent.education.period}</p>
              <h3>{aboutContent.education.degree}</h3>
              <p className="education-institution">{aboutContent.education.institution}</p>
            </div>
            <p className="education-location">{aboutContent.education.location}</p>
          </Reveal>
        </div>

        <Reveal className="about-focus">
          <p className="focus-heading">WHAT I’M DRAWN TO</p>
          <ul className="focus-list">
            {aboutContent.focusAreas.map((area, index) => (
              <li key={area}>
                <span aria-hidden="true">0{index + 1}</span>
                {area}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
