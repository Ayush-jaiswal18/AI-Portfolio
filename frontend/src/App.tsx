import './App.css'
import { Hero } from './components/sections/Hero'
import { Navbar } from './components/layout/Navbar'
import { About } from './components/sections/About'
import { Skills } from './components/sections/Skills'
import { Experience } from './components/sections/Experience'
import { Projects } from './components/sections/Projects'
import { Achievements } from './components/sections/Achievements'
import { Contact } from './components/sections/Contact'
import { Footer } from './components/layout/Footer'
import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'

const ChatWidget = lazy(() =>
  import('./components/chat/ChatWidget').then((module) => ({
    default: module.ChatWidget,
  })),
)

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [hasOpenedChat, setHasOpenedChat] = useState(false)
  const chatTriggerRef = useRef<HTMLElement | null>(null)

  const openChat = useCallback((trigger: HTMLElement) => {
    chatTriggerRef.current = trigger
    setHasOpenedChat(true)
    setIsChatOpen(true)
  }, [])
  const closeChat = useCallback(() => setIsChatOpen(false), [])

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar onOpenChat={openChat} />
      <main id="main-content">
        <Hero onOpenChat={openChat} />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Achievements />
        <Contact />
      </main>
      <Footer />
      <button
        aria-haspopup="dialog"
        aria-hidden={isChatOpen}
        aria-label="Open AyushAI assistant"
        className="chat-floating-button"
        onClick={(event) => openChat(event.currentTarget)}
        style={{ pointerEvents: isChatOpen ? 'none' : 'auto' }}
        tabIndex={isChatOpen ? -1 : 0}
        type="button"
      >
        <Sparkles aria-hidden="true" size={17} />
        <span>Ask Ayush AI</span>
      </button>
      {hasOpenedChat && (
        <Suspense fallback={null}>
          <ChatWidget
            isOpen={isChatOpen}
            onClose={closeChat}
            returnFocusRef={chatTriggerRef}
          />
        </Suspense>
      )}
    </>
  )
}

export default App
