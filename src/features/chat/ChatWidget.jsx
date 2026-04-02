import React, { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { groqStream, isGroqConfigured } from '../../services/ai/groqService'
import { PROMPTS } from '../../services/ai/promptTemplates'
import { WIDGET_META } from '../../utils/constants'
import { Button } from '../../components/ui/Button'
import { useStore } from '../../store'

const DOMAINS = Object.keys(WIDGET_META).filter(d => d !== 'chat')

const QUICK_PROMPTS = {
  finance: ['Summarise my finances', 'What stocks are performing well?', 'Explain P&L'],
  health: ['How was my sleep?', 'Am I hitting my step goal?', 'Tips to improve health'],
  weather: ['What should I wear today?', 'Is it good for outdoor exercise?', 'Rain forecast?'],
  news: ['What are the top stories?', 'Summarise tech news', 'Any market news?'],
  calendar: ['What do I have today?', 'Optimise my schedule', 'Any conflicts this week?'],
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      {[1, 2, 3].map(i => (
        <div key={i} className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-500" />
      ))}
    </div>
  )
}

function MessageBubble({ msg, light }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs mr-2 shrink-0 mt-0.5">
          🤖
        </div>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : light
              ? 'bg-gray-100 text-gray-800 rounded-bl-sm'
              : 'bg-slate-800 text-slate-200 rounded-bl-sm'
        }`}
      >
        {isUser ? (
          <p>{msg.content}</p>
        ) : (
          <div className={`prose prose-sm max-w-none ${light ? 'prose-gray' : 'prose-invert'}`}>
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-1 space-y-0.5">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside mb-1 space-y-0.5">{children}</ol>,
                li: ({ children }) => <li className={light ? 'text-gray-700' : 'text-slate-300'}>{children}</li>,
                code: ({ inline, children }) =>
                  inline
                    ? <code className={`px-1 rounded text-xs font-mono ${light ? 'bg-gray-200' : 'bg-slate-700'}`}>{children}</code>
                    : <pre className={`p-2 rounded-lg text-xs font-mono overflow-x-auto mt-1 ${light ? 'bg-gray-200' : 'bg-slate-700'}`}>{children}</pre>,
                strong: ({ children }) => <strong className={`font-semibold ${light ? 'text-gray-900' : 'text-white'}`}>{children}</strong>,
              }}
            >
              {msg.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}

export function ChatWidget() {
  const theme = useStore(s => s.theme)
  const refreshTrigger = useStore(s => s.refreshTriggers.chat)
  const light = theme === 'light'

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI assistant. Select a domain context and ask me anything about your dashboard data, or just chat!",
    },
  ])
  const [input, setInput] = useState('')
  const [domain, setDomain] = useState('finance')
  const [streaming, setStreaming] = useState(false)
  const [streamContent, setStreamContent] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamContent])

  useEffect(() => {
    if (refreshTrigger > 0) {
      setMessages([messages[0]])
    }
  }, [refreshTrigger])

  const sendMessage = async (text) => {
    const userText = (text || input).trim()
    if (!userText || streaming) return

    setInput('')
    const newMessages = [...messages, { role: 'user', content: userText }]
    setMessages(newMessages)
    setStreaming(true)
    setStreamContent('')

    if (!isGroqConfigured()) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: '⚠️ Groq API key not configured. Please add `VITE_GROQ_API_KEY` to your `.env` file to enable the AI chat.'
      }])
      setStreaming(false)
      return
    }

    try {
      const { system } = PROMPTS.chat(domain)
      const apiMessages = [
        { role: 'system', content: system },
        ...newMessages.map(m => ({ role: m.role, content: m.content })),
      ]

      let full = ''
      await groqStream(
        apiMessages,
        (chunk) => {
          full += chunk
          setStreamContent(full)
        },
        { max_tokens: 1024, temperature: 0.8 }
      )

      setMessages(m => [...m, { role: 'assistant', content: full }])
      setStreamContent('')
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', content: `⚠️ Error: ${e.message}` }])
      setStreamContent('')
    } finally {
      setStreaming(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const quickPrompts = QUICK_PROMPTS[domain] || []

  return (
    <div className="flex flex-col h-full min-h-0" style={{ minHeight: 380 }}>
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        <span className={`text-xs mr-1 ${light ? 'text-gray-400' : 'text-slate-500'}`}>Context:</span>
        {DOMAINS.map(d => (
          <button
            key={d}
            onClick={() => setDomain(d)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              domain === d
                ? 'bg-blue-600 text-white'
                : light ? 'bg-gray-100 text-gray-500 hover:text-gray-800' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {WIDGET_META[d].icon} {WIDGET_META[d].label}
          </button>
        ))}
      </div>

      <div className="flex gap-1.5 mb-3 overflow-x-auto scrollbar-thin pb-1">
        {quickPrompts.map(q => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            disabled={streaming}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-xs transition-colors disabled:opacity-40
              ${light
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200'
              }`}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1 mb-3" style={{ maxHeight: 280 }}>
        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} light={light} />
        ))}

        {streaming && streamContent && (
          <div className="flex justify-start mb-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs mr-2 shrink-0 mt-0.5">
              🤖
            </div>
            <div className={`max-w-[85%] rounded-2xl rounded-bl-sm px-3 py-2.5 text-sm leading-relaxed
              ${light ? 'bg-gray-100 text-gray-800' : 'bg-slate-800 text-slate-200'}`}>
              <ReactMarkdown>{streamContent}</ReactMarkdown>
              <span className="inline-block w-0.5 h-3.5 bg-blue-400 animate-pulse ml-0.5 align-middle" />
            </div>
          </div>
        )}

        {streaming && !streamContent && (
          <div className="flex items-start mb-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs mr-2 shrink-0">
              🤖
            </div>
            <div className={`rounded-2xl rounded-bl-sm ${light ? 'bg-gray-100' : 'bg-slate-800'}`}>
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {messages.length > 1 && (
        <div className="flex justify-end mb-1.5">
          <button
            onClick={() => setMessages([messages[0]])}
            className={`text-xs transition-colors ${light ? 'text-gray-400 hover:text-gray-600' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Clear chat
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything… (Enter to send)"
          rows={1}
          disabled={streaming}
          className={`flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:opacity-40
            ${light
              ? 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400'
              : 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-600'
            }`}
          style={{ minHeight: 40, maxHeight: 120 }}
        />
        <Button
          variant="primary"
          size="sm"
          onClick={() => sendMessage()}
          disabled={!input.trim() || streaming}
          loading={streaming}
          className="shrink-0 self-end"
        >
          {streaming ? '' : '↑'}
        </Button>
      </div>
    </div>
  )
}
