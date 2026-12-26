import { ArrowUp } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import githubLogo from '../../assets/technology/github.svg'
import { portfolioProfile } from '../../data/portfolioContent'
import { portfolioLinks } from '../../data/portfolioLinks'

const footerNavigation = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
]

export function Footer() {
  const prefersReducedMotion = useReducedMotion()
  const currentYear = new Date().getFullYear()

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <div className="footer-main">
          <a
            className="footer-brand-block"
            href="#home"
            aria-label={`${portfolioProfile.fullName}, back to home`}
          >
            <span className="brand-mark">AJ<span>.</span></span>
            <span className="footer-name">{portfolioProfile.fullName}</span>
            <span className="footer-role">Full Stack Developer &amp; Aspiring AI Engineer</span>
          </a>

          <nav aria-label="Footer navigation" className="footer-navigation">
            {footerNavigation.map((item) => (
              <a href={item.href} key={item.label}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p>© {currentYear} {portfolioProfile.fullName}</p>
          <div aria-label="Social links" className="footer-socials">
            <a
              aria-label="GitHub profile (opens in a new tab)"
              href={portfolioLinks.github}
              rel="noreferrer"
              target="_blank"
            >
              <img alt="" aria-hidden="true" src={githubLogo} />
            </a>
            {portfolioLinks.linkedin && (
              <a
                aria-label="LinkedIn profile (opens in a new tab)"
                href={portfolioLinks.linkedin}
                rel="noreferrer"
                target="_blank"
              >
                <span aria-hidden="true" className="social-linkedin-mark">in</span>
              </a>
            )}
          </div>
          <button
            aria-label="Back to top"
            className="back-to-top"
            onClick={scrollToTop}
            type="button"
          >
            Back to top
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
