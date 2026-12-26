import { Children, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'
import type { ChatMessage as ChatMessageType } from '../../types/chat'

type ChatMessageProps = {
  message: ChatMessageType
}

function isMarkdownElement(
  value: ReactNode,
  elementType: string,
): value is ReactElement<{ children?: ReactNode }> {
  return isValidElement(value) && value.type === elementType
}

function markdownChildren(value: ReactNode): ReactNode[] {
  if (!isValidElement<{ children?: ReactNode }>(value)) return []
  return Children.toArray(value.props.children)
}

function MarkdownTableCards({ children }: { children?: ReactNode }) {
  const sections = Children.toArray(children)
  const headerSection = sections.find((section) =>
    isMarkdownElement(section, 'thead'),
  )
  const headerRow = markdownChildren(headerSection).find((row) =>
    isMarkdownElement(row, 'tr'),
  )
  const headers = headerRow
    ? markdownChildren(headerRow).map(markdownChildren)
    : []
  const bodySection = sections.find((section) =>
    isMarkdownElement(section, 'tbody'),
  )
  const rows = (bodySection ? markdownChildren(bodySection) : sections).filter(
    (row) => isMarkdownElement(row, 'tr'),
  )

  return (
    <div className="chat-markdown-table-cards" role="list">
      {rows.map((row, rowIndex) => (
        <article
          className="chat-markdown-table-card"
          key={`row-${rowIndex}`}
          role="listitem"
        >
          {markdownChildren(row).map((cell, cellIndex) => (
            <div className="chat-markdown-table-field" key={`field-${cellIndex}`}>
              <span className="chat-markdown-table-label">
                {headers[cellIndex]?.length
                  ? headers[cellIndex]
                  : `Item ${cellIndex + 1}`}
              </span>
              <div className="chat-markdown-table-value">
                {markdownChildren(cell)}
              </div>
            </div>
          ))}
        </article>
      ))}
    </div>
  )
}

const markdownComponents: Components = {
  a: ({ href, title, children }) => (
    <a href={href} rel="noopener noreferrer" target="_blank" title={title}>
      {children}
    </a>
  ),
  table: ({ children }) => <MarkdownTableCards>{children}</MarkdownTableCards>,
}

export function ChatMessage({ message }: ChatMessageProps) {
  return (
    <article className={`chat-message chat-message--${message.role}`}>
      <span className="chat-message-author">
        {message.role === 'assistant' ? 'AYUSHAI' : 'YOU'}
      </span>
      <div className="chat-message-content">
        {message.role === 'assistant' ? (
          <ReactMarkdown
            components={markdownComponents}
            remarkPlugins={[remarkGfm]}
          >
            {message.content}
          </ReactMarkdown>
        ) : (
          <p>{message.content}</p>
        )}
      </div>
    </article>
  )
}
