import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Download,
  MapPin,
  Sparkles,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { portfolioProfile } from '../../data/portfolioContent'
import { portfolioLinks } from '../../data/portfolioLinks'

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
}

type ActionLinkProps = {
  href: string | null
  children: ReactNode
  className?: string
  download?: string
  label: string
}

function ActionLink({ href, children, className, download, label }: ActionLinkProps) {
  if (href) {
    return (
      <a
        aria-label={label}
        className={className}
        download={download}
        href={href}
        rel={href.startsWith('http') ? 'noreferrer' : undefined}
        target={href.startsWith('http') ? '_blank' : undefined}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      aria-label={`${label} (not configured yet)`}
      className={`${className ?? ''} action-unavailable`}
      disabled
      title={`${label} will be available when its destination is configured`}
      type="button"
    >
      {children}
    </button>
  )
}

type HeroProps = {
  onOpenChat: (trigger: HTMLElement) => void
}

export function Hero({ onOpenChat }: HeroProps) {
  const prefersReducedMotion = useReducedMotion()
  const entrance = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.11,
        delayChildren: prefersReducedMotion ? 0 : 0.08,
      },
    },
  }
  const animationProps = prefersReducedMotion
    ? { initial: false as const, animate: 'visible' }
    : { initial: 'hidden', animate: 'visible' }

  return (
    <section aria-labelledby="hero-title" className="hero-section" id="home">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-layout">
        <motion.div
          className="hero-copy"
          variants={entrance}
          {...animationProps}
        >
          <motion.p className="hero-name" variants={reveal}>
            {portfolioProfile.fullName.toUpperCase()}
          </motion.p>
          <motion.div className="hero-eyebrow" variants={reveal}>
            <span className="status-dot" />
            <span>FULL STACK DEVELOPER <i aria-hidden="true">/</i> ASPIRING AI ENGINEER</span>
          </motion.div>

          <motion.h1 className="hero-title" id="hero-title" variants={reveal}>
            Building digital
            <br />
            experiences.
            <br />
            <span>Powered by</span>
            <br />
            <span className="title-accent">intelligence.</span>
          </motion.h1>

          <motion.p className="hero-description" variants={reveal}>
            I build modern full-stack applications and intelligent AI-powered
            solutions, combining scalable engineering with meaningful user
            experiences.
          </motion.p>

          <motion.div className="hero-primary-actions" variants={reveal}>
            <ActionLink
              className="button button-primary"
              href={portfolioLinks.projects}
              label="View projects"
            >
              View Projects
              <ArrowRight size={17} aria-hidden="true" />
            </ActionLink>
            <button
              aria-haspopup="dialog"
              className="button button-ai"
              onClick={(event) => onOpenChat(event.currentTarget)}
              type="button"
            >
              <Sparkles size={16} aria-hidden="true" />
              Know more about Ayush with AI
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </motion.div>

          <motion.div className="hero-secondary-actions" variants={reveal}>
            <span className="action-label">FIND ME ON</span>
            <ActionLink
              className="social-link"
              href={portfolioLinks.github}
              label="GitHub profile (opens in a new tab)"
            >
              <span className="social-monogram" aria-hidden="true">GH</span>
              GitHub
              <ArrowUpRight size={13} aria-hidden="true" />
            </ActionLink>
            <ActionLink
              className="social-link"
              href={portfolioLinks.linkedin}
              label="LinkedIn profile"
            >
              <span className="social-monogram" aria-hidden="true">in</span>
              LinkedIn
            </ActionLink>
            <ActionLink
              className="social-link"
              download="Ayush_Jaiswal_Resume_2026.pdf"
              href={portfolioLinks.resume}
              label="Download resume"
            >
              <Download size={16} aria-hidden="true" />
              Download Resume
            </ActionLink>
          </motion.div>
        </motion.div>

        <motion.div
          aria-label="Abstract code editor illustration"
          className="hero-visual"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: prefersReducedMotion ? 0 : 0.25 }}
          role="img"
        >
          <div className="visual-orbit visual-orbit--outer" />
          <div className="visual-orbit visual-orbit--inner" />
          <div className="editor-card">
            <div className="editor-topbar">
              <div className="window-controls" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="editor-filename">thoughtfully-built.ts</span>
              <Code2 size={15} aria-hidden="true" />
            </div>
            <div className="editor-content" aria-hidden="true">
              <div className="code-line">
                <span className="line-number">01</span>
                <span><b>const</b> purpose = <em>'make it useful'</em></span>
              </div>
              <div className="code-line">
                <span className="line-number">02</span>
                <span><b>const</b> craft = <em>'make it thoughtful'</em></span>
              </div>
              <div className="code-line code-line--blank">
                <span className="line-number">03</span>
              </div>
              <div className="code-line">
                <span className="line-number">04</span>
                <span><b>function</b> <strong>build</strong>() {'{'}</span>
              </div>
              <div className="code-line code-line--indent">
                <span className="line-number">05</span>
                <span><b>return</b> purpose + craft</span>
              </div>
              <div className="code-line">
                <span className="line-number">06</span>
                <span>{'}'}</span>
              </div>
              <div className="code-line code-line--blank">
                <span className="line-number">07</span>
              </div>
              <div className="code-line code-line--comment">
                <span className="line-number">08</span>
                <span>// always learning, always building<span className="cursor" /></span>
              </div>
            </div>
            <div className="editor-status">
              <span><span className="status-dot" /> READY TO BUILD</span>
              <span>TS <i aria-hidden="true">·</i> UTF-8</span>
            </div>
          </div>
          <div className="visual-location">
            <MapPin size={14} aria-hidden="true" />
            <span>Nagpur, India</span>
          </div>
          <div className="visual-index" aria-hidden="true">01 — 04</div>
        </motion.div>
      </div>

      <div className="hero-footer" aria-hidden="true">
        <span>{portfolioProfile.fullName.toUpperCase()}</span>
        <span className="footer-scroll"><ArrowDown size={14} /> SCROLL TO EXPLORE</span>
        <span>INDEPENDENTLY DESIGNED</span>
      </div>
    </section>
  )
}
