import { ArrowUp } from 'lucide-react'
import type { FormEvent, KeyboardEvent, RefObject } from 'react'
import type { ChatRequestState } from '../../types/chat'

type ChatInputProps = {
  draft: string
  inputRef: RefObject<HTMLTextAreaElement | null>
  requestState: ChatRequestState
  onDraftChange: (value: string) => void
  onSubmit: () => void
}

export function ChatInput({
  draft,
  inputRef,
  requestState,
  onDraftChange,
  onSubmit,
}: ChatInputProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSubmit()
    }
  }

  const isBusy = requestState === 'sending' || requestState === 'resetting'

  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="chat-message-input">
        Write a message
      </label>
      <textarea
        id="chat-message-input"
        disabled={isBusy}
        maxLength={4000}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about Ayush..."
        ref={inputRef}
        rows={1}
        value={draft}
      />
      <button
        aria-label="Send message"
        className="chat-send-button"
        disabled={!draft.trim() || isBusy}
        type="submit"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
      <p className="chat-input-hint">Enter to send <span>·</span> Shift + Enter for a new line</p>
    </form>
  )
}
