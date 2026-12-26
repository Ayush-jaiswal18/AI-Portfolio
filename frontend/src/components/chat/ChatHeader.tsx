import { RotateCcw, Sparkles, X } from 'lucide-react'

type ChatHeaderProps = {
  isBusy: boolean
  onClose: () => void
  onReset: () => void
}

export function ChatHeader({ isBusy, onClose, onReset }: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <span className="chat-assistant-icon" aria-hidden="true">
        <Sparkles size={19} />
      </span>
      <div className="chat-header-copy">
        <h2 id="chat-title">Ask Ayush AI</h2>
        <p><span className="chat-status-dot" /> Portfolio assistant</p>
      </div>
      <div className="chat-header-actions">
        <button
          aria-label="Reset conversation"
          className="chat-icon-button"
          disabled={isBusy}
          onClick={onReset}
          title="Reset conversation"
          type="button"
        >
          <RotateCcw size={17} aria-hidden="true" />
        </button>
        <button
          aria-label="Close AI assistant"
          className="chat-icon-button"
          onClick={onClose}
          type="button"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
