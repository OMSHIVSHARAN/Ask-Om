import { useState, useEffect, useRef, useCallback, useImperativeHandle } from 'react'
import { PaperPlaneIcon, SparkleIcon } from './Icons'
import './ChatWindow.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

const DEFAULT_SUGGESTIONS = [
  "Tell me about Om's projects.",
  "What are Om's technical skills?",
  "Tell me about Om's education.",
]

function createConversationId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `conv_${crypto.randomUUID().replace(/-/g, '')}`
  }
  return `conv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function renderInlineBold(text, keyPrefix) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-b-${idx}`}>{part.slice(2, -2)}</strong>
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>
  })
}

function FormattedMessage({ text }) {
  const lines = String(text ?? '').split('\n')
  return (
    <>
      {lines.map((line, lineIdx) => (
        <span key={`line-${lineIdx}`}>
          {renderInlineBold(line, `line-${lineIdx}`)}
          {lineIdx < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  )
}

const ChatWindow = ({
  ref,
  suggestions = DEFAULT_SUGGESTIONS,
  initialPrompt = null,
  onInitialPromptHandled,
  onOpenJobMatch,
}) => {
  const [conversationId, setConversationId] = useState(() => createConversationId())
  const [messages, setMessages] = useState(() =>
    initialPrompt?.text ? [{ role: 'user', text: initialPrompt.text }] : []
  )
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(() => Boolean(initialPrompt?.text))
  const [error, setError] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const sentInitialIdRef = useRef(null)
  const abortControllerRef = useRef(null)
  const requestGenRef = useRef(0)

  const appendAssistantToken = useCallback((token, gen) => {
    if (requestGenRef.current !== gen) return
    setMessages((prev) => {
      const last = prev[prev.length - 1]
      if (last && last.role === 'assistant') {
        const updated = prev.slice(0, -1)
        return [...updated, { ...last, text: last.text + token }]
      }
      return [...prev, { role: 'assistant', text: token }]
    })
  }, [])

  /* Stream tokens from POST /chat/stream with conversation_id for follow-up context */
  const fetchAssistantReply = useCallback(
    async (trimmed, activeConversationId) => {
      const gen = ++requestGenRef.current
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      try {
        const response = await fetch(`${API_BASE}/chat/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: trimmed,
            conversation_id: activeConversationId,
          }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`)
        }
        if (!response.body) {
          throw new Error('No response body from server')
        }

        const returnedId = response.headers.get('X-Conversation-Id')
        if (returnedId && requestGenRef.current === gen && returnedId !== activeConversationId) {
          setConversationId(returnedId)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let isErrorEvent = false
        let receivedToken = false

        while (true) {
          const { done, value } = await reader.read()
          if (done || requestGenRef.current !== gen) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const rawLine of lines) {
            const line = rawLine.replace(/\r$/, '')
            if (!line) {
              isErrorEvent = false
              continue
            }
            if (line.startsWith('event: error')) {
              isErrorEvent = true
              continue
            }
            if (line.startsWith('data: ')) {
              const payload = line.slice(6)
              if (payload === '[DONE]') {
                return
              }
              if (isErrorEvent) {
                const streamErr = new Error(payload || 'AI service error occurred during streaming.')
                streamErr.isServerStreamError = true
                throw streamErr
              }
              receivedToken = true
              appendAssistantToken(payload, gen)
            }
          }
        }

        if (!receivedToken && requestGenRef.current === gen) {
          appendAssistantToken("I'm not sure how to answer that.", gen)
        }
      } catch (err) {
        if (err.name === 'AbortError' || requestGenRef.current !== gen) {
          return
        }
        const message = err.isServerStreamError
          ? err.message
          : `Couldn't reach the backend at **${API_BASE}/chat/stream**. Make sure the FastAPI server is running and try again.`
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: message,
          },
        ])
      } finally {
        if (requestGenRef.current === gen) {
          abortControllerRef.current = null
          setIsLoading(false)
        }
      }
    },
    [appendAssistantToken]
  )

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = String(rawText ?? '').trim()
      if (!trimmed) {
        setError('Please enter a message.')
        return
      }
      if (isLoading) return

      setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
      setInput('')
      setIsLoading(true)
      setError(null)
      await fetchAssistantReply(trimmed, conversationId)
    },
    [isLoading, conversationId, fetchAssistantReply]
  )

  useImperativeHandle(
    ref,
    () => ({
      send: sendMessage,
    }),
    [sendMessage]
  )

  useEffect(() => {
    if (!initialPrompt?.text || sentInitialIdRef.current === initialPrompt.id) return
    sentInitialIdRef.current = initialPrompt.id
    onInitialPromptHandled?.()
    fetchAssistantReply(initialPrompt.text, conversationId)
  }, [initialPrompt, conversationId, onInitialPromptHandled, fetchAssistantReply])

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleNewChat = () => {
    const oldId = conversationId
    requestGenRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null

    const freshId = createConversationId()
    setConversationId(freshId)
    setMessages([])
    setInput('')
    setIsLoading(false)
    setError(null)
    inputRef.current?.focus()

    fetch(`${API_BASE}/conversations/${encodeURIComponent(oldId)}`, {
      method: 'DELETE',
    }).catch(() => {})
  }

  const hasUserMessages = messages.some((m) => m.role === 'user')
  const showTypingIndicator =
    isLoading && messages[messages.length - 1]?.role !== 'assistant'

  return (
    <div className="askom-chat">
      <div className="askom-chat-subheader">
        <span className="askom-chat-status">
          <SparkleIcon size={13} color="#38bdf8" />
          <span>Om&apos;s Portfolio Assistant</span>
        </span>
        <div className="askom-chat-actions">
          {onOpenJobMatch && (
            <button
              type="button"
              className="askom-jd-btn"
              onClick={onOpenJobMatch}
            >
              JD Match
            </button>
          )}
          <button
            type="button"
            className="askom-clear-btn"
            onClick={handleNewChat}
            disabled={messages.length === 0 && !error && !isLoading}
          >
            New Chat
          </button>
        </div>
      </div>

      <div className="askom-chat-body">
        {!hasUserMessages && !isLoading ? (
          <div className="askom-empty-state">
            <div className="askom-empty-wave" aria-hidden="true">👋</div>
            <h2 className="askom-empty-heading">Ask me anything!</h2>
            <p className="askom-empty-subtitle">
              Ask about Om&apos;s projects, technical stack, internship experience, education, or follow up on anything above.
            </p>
            <div className="askom-suggestions">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="askom-suggestion-pill"
                  onClick={() => sendMessage(suggestion)}
                  disabled={isLoading}
                >
                  <span className="askom-suggestion-dot" aria-hidden="true" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="askom-message-list">
            {messages.map((msg, index) => (
              <div key={index} className={`askom-message-row ${msg.role}`}>
                <div className={`askom-message-bubble ${msg.role}`}>
                  <FormattedMessage text={msg.text} />
                </div>
              </div>
            ))}

            {showTypingIndicator && (
              <div className="askom-message-row assistant">
                <div className="askom-message-bubble assistant askom-typing" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {error && <div className="askom-error-banner">{error}</div>}

      <form className="askom-input-bar" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          className="askom-input-field"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            if (error) setError(null)
          }}
          placeholder="Ask a question or follow up..."
          disabled={isLoading}
          aria-label="Message Ask Om"
        />
        <button
          type="submit"
          className="askom-send-btn"
          disabled={isLoading || input.trim() === ''}
          aria-label="Send message"
          title="Send"
        >
          <PaperPlaneIcon size={15} />
        </button>
      </form>
    </div>
  )
}

export default ChatWindow
