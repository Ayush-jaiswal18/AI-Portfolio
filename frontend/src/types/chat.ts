export type ChatRole = 'assistant' | 'user'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
}

export type ChatRequestState = 'idle' | 'sending' | 'resetting' | 'error'
export type ChatErrorAction = 'send' | 'reset'

export type ChatUiError = {
  message: string
  action: ChatErrorAction
}

export type ChatConversation = {
  sessionId: string | null
  messages: ChatMessage[]
}

export type ChatRequest = {
  question: string
  session_id: string | null
}

export type ChatResponse = {
  status: 'ok'
  session_id: string
  answer: string
}

export type ChatResetRequest = {
  session_id: string
}

export type ChatResetResponse = {
  status: 'ok'
  session_id: string
  message: string
}

export type ApiErrorResponse = {
  error: {
    code: string
    message: string
  }
}
