import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import { chatService, toChatUiError } from '../../services/chatService'
import type {
  ChatConversation,
  ChatMessage as ChatMessageType,
  ChatRequestState,
  ChatUiError,
} from '../../types/chat'
import { ChatHeader } from './ChatHeader'
import { ChatInput } from './ChatInput'
import { ChatMessages } from './ChatMessages'

const CHAT_STORAGE_KEY = 'ayushai.chat.v1'
const emptyConversation = (): ChatConversation => ({ sessionId: null, messages: [] })

function isChatMessage(value: unknown): value is ChatMessageType {
  if (!value || typeof value !== 'object') return false
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'role' in value &&
    (value.role === 'assistant' || value.role === 'user') &&
    'content' in value &&
    typeof value.content === 'string'
  )
}

function isChatConversation(value: unknown): value is ChatConversation {
  if (!value || typeof value !== 'object') return false
  return (
    'sessionId' in value &&
    (value.sessionId === null ||
      (typeof value.sessionId === 'string' &&
        value.sessionId.length >= 16 &&
        value.sessionId.length <= 128)) &&
    'messages' in value &&
    Array.isArray(value.messages) &&
    value.messages.every(isChatMessage)
  )
}

function readConversation(): ChatConversation {
  const serialized = window.sessionStorage.getItem(CHAT_STORAGE_KEY)
  if (!serialized) return emptyConversation()

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    window.sessionStorage.removeItem(CHAT_STORAGE_KEY)
    return emptyConversation()
  }

  if (isChatConversation(parsed)) return parsed
  window.sessionStorage.removeItem(CHAT_STORAGE_KEY)
  return emptyConversation()
}

type ChatWidgetProps = {
  isOpen: boolean
  onClose: () => void
  returnFocusRef: MutableRefObject<HTMLElement | null>
}

export function ChatWidget({
  isOpen,
  onClose,
  returnFocusRef,
}: ChatWidgetProps) {
  const prefersReducedMotion = useReducedMotion()
  const [conversation, setConversation] = useState(readConversation)
  const [draft, setDraft] = useState('')
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null)
  const [requestState, setRequestState] = useState<ChatRequestState>('idle')
  const [error, setError] = useState<ChatUiError | null>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const requestEpochRef = useRef(0)
  const inFlightRef = useRef(false)
  const isBusy = requestState === 'sending' || requestState === 'resetting'

  useEffect(() => {
    window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversation))
  }, [conversation])

  useEffect(() => {
    if (!isOpen) {
      returnFocusRef.current?.focus()
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !drawerRef.current) return
      const focusableElements = drawerRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement?.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, returnFocusRef])

  async function sendMessage() {
    const question = draft.trim()
    if (!question || Array.from(question).length > 2000 || inFlightRef.current) return

    inFlightRef.current = true
    const requestId = ++requestEpochRef.current
    setPendingQuestion(question)
    setError(null)
    setRequestState('sending')

    try {
      const response = await chatService.sendMessage({
        question,
        session_id: conversation.sessionId,
      })
      if (requestId !== requestEpochRef.current) return

      const userMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'user',
        content: question,
      }
      const assistantMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.answer,
      }
      setConversation((current) => ({
        sessionId: response.session_id,
        messages: [...current.messages, userMessage, assistantMessage],
      }))
      setDraft('')
      setPendingQuestion(null)
      setRequestState('idle')
    } catch (requestError) {
      if (requestId !== requestEpochRef.current) return
      setPendingQuestion(null)
      setError(toChatUiError(requestError, 'send'))
      setRequestState('error')
    } finally {
      if (requestId === requestEpochRef.current) inFlightRef.current = false
    }
  }

  async function resetConversation() {
    if (inFlightRef.current) return

    const sessionId = conversation.sessionId
    const requestId = ++requestEpochRef.current
    setError(null)
    setDraft('')
    setPendingQuestion(null)

    if (!sessionId) {
      setConversation(emptyConversation())
      setRequestState('idle')
      return
    }

    inFlightRef.current = true
    setRequestState('resetting')
    try {
      await chatService.resetConversation({ session_id: sessionId })
      if (requestId !== requestEpochRef.current) return
      setConversation(emptyConversation())
      setRequestState('idle')
    } catch (requestError) {
      if (requestId !== requestEpochRef.current) return
      setError(toChatUiError(requestError, 'reset'))
      setRequestState('error')
    } finally {
      if (requestId === requestEpochRef.current) inFlightRef.current = false
    }
  }

  function selectQuestion(question: string) {
    setDraft(question)
    inputRef.current?.focus()
  }

  function changeDraft(value: string) {
    const characters = Array.from(value)
    setDraft(characters.length > 2000 ? characters.slice(0, 2000).join('') : value)
  }

  function retryRequest() {
    if (error?.action === 'reset') {
      void resetConversation()
      return
    }
    void sendMessage()
  }

  const transition = {
    duration: prefersReducedMotion ? 0 : 0.24,
    ease: [0.22, 1, 0.36, 1] as const,
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chat-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition}
          >
            <div
              aria-hidden="true"
              className="chat-backdrop"
              onClick={onClose}
            />
            <motion.aside
              aria-labelledby="chat-title"
              aria-modal="true"
              className="chat-drawer"
              initial={prefersReducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              ref={drawerRef}
              role="dialog"
              transition={transition}
            >
              <ChatHeader
                isBusy={isBusy}
                onClose={onClose}
                onReset={() => void resetConversation()}
              />
              <ChatMessages
                error={error}
                messages={conversation.messages}
                onRetry={retryRequest}
                onSelectQuestion={selectQuestion}
                pendingQuestion={pendingQuestion}
                requestState={requestState}
              />
              <ChatInput
                draft={draft}
                inputRef={inputRef}
                onDraftChange={changeDraft}
                onSubmit={() => void sendMessage()}
                requestState={requestState}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
