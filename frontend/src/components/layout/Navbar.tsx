import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Menu, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { portfolioProfile } from '../../data/portfolioContent'

type NavigationItem = {
  label: string
  href?: string
  sectionId?: string
}

const navItems: NavigationItem[] = [
  { label: 'Home', href: '#home', sectionId: 'home' },
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Skills', href: '#skills', sectionId: 'skills' },
  { label: 'Experience', href: '#experience', sectionId: 'experience' },
  { label: 'Projects', href: '#projects', sectionId: 'projects' },
  { label: 'Achievements', href: '#achievements', sectionId: 'achievements' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
]

type NavbarProps = {
  onOpenChat: (trigger: HTMLElement) => void
}

export function Navbar({ onOpenChat }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [])

  useEffect(() => {
    const sections = navItems
      .flatMap((item) => (item.sectionId ? [document.getElementById(item.sectionId)] : []))
      .filter((section): section is HTMLElement => section !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0]

        if (visibleSection) setActiveSection(visibleSection.target.id)
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const closeMenu = () => setIsMenuOpen(false)
  const menuVariants = {
    hidden: { opacity: 0, y: -8 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  }

  return (
    <header className="site-header">
      <div className="nav-shell">
        <a
          className="brand-mark"
          href="#home"
          aria-label={`${portfolioProfile.fullName}, home`}
        >
          AJ<span>.</span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) =>
            item.href && item.sectionId ? (
              <a
                aria-current={activeSection === item.sectionId ? 'location' : undefined}
                className={`nav-link${activeSection === item.sectionId ? ' nav-link--active' : ''}`}
                href={item.href}
                key={item.label}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ) : (
              <span
                aria-disabled="true"
                className="nav-link nav-link--disabled"
                key={item.label}
                title={`${item.label} section coming later`}
              >
                {item.label}
              </span>
            ),
          )}
          <button
            className="nav-ai-button"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => onOpenChat(event.currentTarget)}
          >
            <Sparkles size={14} aria-hidden="true" />
            Ask AI
          </button>
        </nav>

        <button
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen((open) => !open)}
          ref={mobileMenuToggleRef}
          type="button"
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div id="mobile-navigation">
        <AnimatePresence initial={false}>
          {isMenuOpen && (
            <motion.nav
              animate="visible"
              aria-label="Mobile navigation"
              className="mobile-nav"
              exit="exit"
              initial={prefersReducedMotion ? false : 'hidden'}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
              variants={menuVariants}
            >
              {navItems.map((item) =>
                item.href && item.sectionId ? (
                  <a
                    aria-current={activeSection === item.sectionId ? 'location' : undefined}
                    className={`mobile-nav-link${activeSection === item.sectionId ? ' mobile-nav-link--active' : ''}`}
                    href={item.href}
                    key={item.label}
                    onClick={closeMenu}
                  >
                    {item.label}
                    {activeSection === item.sectionId && (
                      <ArrowUpRight size={16} aria-hidden="true" />
                    )}
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="mobile-nav-link mobile-nav-link--disabled"
                    key={item.label}
                    title={`${item.label} section coming later`}
                  >
                    {item.label}
                  </span>
                ),
              )}
              <button
                aria-haspopup="dialog"
                className="mobile-ai-button"
                onClick={(event) => {
                  closeMenu()
                  onOpenChat(mobileMenuToggleRef.current ?? event.currentTarget)
                }}
                type="button"
              >
                <Sparkles size={16} aria-hidden="true" />
                Ask AI
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
