import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Globe2,
  Mail,
  MapPin,
} from 'lucide-react'
import githubLogo from '../../assets/technology/github.svg'
import { portfolioLinks } from '../../data/portfolioLinks'
import { Reveal } from '../ui/Reveal'

const emailHref = portfolioLinks.email ? `mailto:${portfolioLinks.email}` : null
const contactHref = emailHref ?? portfolioLinks.github

export function Contact() {
  return (
    <section
      aria-labelledby="contact-title"
      className="content-section contact-section"
      id="contact"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">06 <span>/</span> CONTACT</p>
          <span className="section-side-note">Good work starts with a conversation.</span>
        </Reveal>

        <div className="contact-layout">
          <Reveal className="contact-copy">
            <p className="contact-eyebrow">HAVE A PROJECT OR OPPORTUNITY?</p>
            <h2 className="section-title" id="contact-title">
              Let&apos;s build something
              <br />
              <span>meaningful together.</span>
            </h2>
            <p className="contact-description">
              I&apos;m open to full-stack development and AI engineering
              opportunities, internships, and exciting collaborations.
            </p>
            <a
              className="button button-primary contact-cta"
              href={contactHref}
              rel={contactHref.startsWith('http') ? 'noreferrer' : undefined}
              target={contactHref.startsWith('http') ? '_blank' : undefined}
            >
              {emailHref ? 'Start a conversation' : 'Connect on GitHub'}
              {emailHref ? (
                <ArrowRight size={17} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={16} aria-hidden="true" />
              )}
              <span className="sr-only">
                {emailHref ? '' : '(opens in a new tab)'}
              </span>
            </a>
          </Reveal>

          <Reveal className="contact-details" delay={0.08}>
            <div className="contact-detail-row">
              <span className="contact-detail-icon">
                <MapPin size={17} aria-hidden="true" />
              </span>
              <div>
                <span className="contact-detail-label">BASED IN</span>
                <p>Nagpur, India</p>
              </div>
            </div>
            <div className="contact-detail-row">
              <span className="contact-detail-icon">
                <Globe2 size={17} aria-hidden="true" />
              </span>
              <div>
                <span className="contact-detail-label">WORKING STYLE</span>
                <p>Open to remote opportunities</p>
              </div>
            </div>
            <div className="contact-links">
              <a
                aria-label="GitHub profile (opens in a new tab)"
                className="contact-social-link"
                href={portfolioLinks.github}
                rel="noreferrer"
                target="_blank"
              >
                <img alt="" aria-hidden="true" src={githubLogo} />
                GitHub
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              {portfolioLinks.linkedin && (
                <a
                  className="contact-social-link"
                  href={portfolioLinks.linkedin}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span aria-hidden="true" className="social-linkedin-mark">in</span>
                  LinkedIn
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {emailHref && (
                <a className="contact-social-link" href={emailHref}>
                  <Mail size={16} aria-hidden="true" />
                  Email
                </a>
              )}
              {portfolioLinks.resume && (
                <a
                  className="contact-social-link"
                  download="Ayush_Jaiswal_Resume_2026.pdf"
                  href={portfolioLinks.resume}
                  rel={portfolioLinks.resume.startsWith('http') ? 'noreferrer' : undefined}
                  target={portfolioLinks.resume.startsWith('http') ? '_blank' : undefined}
                >
                  <Download size={15} aria-hidden="true" />
                  Download Resume
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
