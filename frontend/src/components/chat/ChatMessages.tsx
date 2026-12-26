import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import type {
  ChatMessage as ChatMessageType,
  ChatRequestState,
  ChatUiError,
} from '../../types/chat'
import { ChatMessage } from './ChatMessage'
import { SuggestedQuestions } from './SuggestedQuestions'

type ChatMessagesProps = {
  messages: ChatMessageType[]
  requestState: ChatRequestState
  pendingQuestion: string | null
  error: ChatUiError | null
  onSelectQuestion: (question: string) => void
  onRetry: () => void
}

export function ChatMessages({
  messages,
  requestState,
  pendingQuestion,
  error,
  onSelectQuestion,
  onRetry,
}: ChatMessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }, [error, messages, pendingQuestion, prefersReducedMotion, requestState])

  return (
    <div aria-label="Conversation" className="chat-messages" ref={scrollRef} role="log">
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {messages.length === 0 && !pendingQuestion && (
        <p className="chat-welcome">
          Ask about Ayush&apos;s skills, experience, projects, or education.
        </p>
      )}
      {pendingQuestion && (
        <ChatMessage
          message={{ id: 'pending-question', role: 'user', content: pendingQuestion }}
        />
      )}
      {messages.length === 0 && !pendingQuestion && (
        <SuggestedQuestions onSelect={onSelectQuestion} />
      )}
      {requestState === 'sending' && (
        <div aria-label="AyushAI is responding" className="chat-typing" role="status">
          <span />
          <span />
          <span />
        </div>
      )}
      {requestState === 'resetting' && (
        <p className="chat-reset-status" role="status">Resetting conversation…</p>
      )}
      {error && (
        <div className="chat-error" role="alert">
          <p>{error.message}</p>
          <button onClick={onRetry} type="button">
            {error.action === 'reset' ? 'Retry reset' : 'Retry message'}
          </button>
        </div>
      )}
    </div>
  )
}
