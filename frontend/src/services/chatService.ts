import axios from 'axios'
import { apiClient } from './api'
import type {
  ApiErrorResponse,
  ChatRequest,
  ChatResponse,
  ChatResetRequest,
  ChatResetResponse,
  ChatUiError,
} from '../types/chat'

export class ChatApiError extends Error {
  readonly userMessage: string

  constructor(userMessage: string) {
    super(userMessage)
    this.name = 'ChatApiError'
    this.userMessage = userMessage
  }
}

export interface ChatService {
  sendMessage(request: ChatRequest): Promise<ChatResponse>
  resetConversation(request: ChatResetRequest): Promise<ChatResetResponse>
}

function toChatApiError(error: unknown): ChatApiError {
  if (error instanceof ChatApiError) return error
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return new ChatApiError('Something went wrong. Please try again.')
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ChatApiError('The assistant took too long to respond. Please try again.')
  }

  const apiError = error.response?.data?.error
  if (apiError?.code === 'rate_limited') {
    const retryAfter = Number(error.response?.headers['retry-after'])
    const waitMessage =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? ` Please try again in about ${Math.ceil(retryAfter)} seconds.`
        : ' Please wait a moment before trying again.'
    return new ChatApiError(`The assistant is receiving too many requests.${waitMessage}`)
  }

  if (apiError?.code === 'ai_provider_rate_limited') {
    return new ChatApiError('The AI service is temporarily busy. Please try again shortly.')
  }

  if (apiError?.code === 'ai_provider_timeout') {
    return new ChatApiError('The assistant took too long to respond. Please try again.')
  }

  if (apiError?.code === 'validation_error' || apiError?.code === 'invalid_request') {
    return new ChatApiError('Please enter a question with up to 2,000 characters.')
  }

  if (!error.response) {
    return new ChatApiError('Unable to reach the assistant. Check that the backend is running.')
  }

  return new ChatApiError(
    apiError?.message ?? 'The assistant is temporarily unavailable. Please try again.',
  )
}

export function toChatUiError(error: unknown, action: ChatUiError['action']): ChatUiError {
  const apiError = error instanceof ChatApiError ? error : toChatApiError(error)
  return { message: apiError.userMessage, action }
}

export const chatService: ChatService = {
  async sendMessage(request) {
    try {
      const response = await apiClient.post<ChatResponse>('/chat', request)
      if (
        response.data.status !== 'ok' ||
        typeof response.data.session_id !== 'string' ||
        response.data.session_id.length < 16 ||
        typeof response.data.answer !== 'string' ||
        !response.data.answer.trim()
      ) {
        throw new ChatApiError('The assistant returned an invalid response. Please retry.')
      }
      return response.data
    } catch (error) {
      throw toChatApiError(error)
    }
  },

  async resetConversation(request) {
    try {
      const response = await apiClient.post<ChatResetResponse>('/chat/reset', request)
      if (
        response.data.status !== 'ok' ||
        response.data.session_id !== request.session_id
      ) {
        throw new ChatApiError('The conversation could not be reset. Please retry.')
      }
      return response.data
    } catch (error) {
      throw toChatApiError(error)
    }
  },
}
