'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, X, Clock } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  data?: {
    answer: string
    sources: string[]
    confidence: number
    follow_up_suggestions: string[]
    metadata: {
      conversation_context: string
      sources_used: number
      response_type: string
    }
  }
}

const SUGGESTED_QUESTIONS = [
  'What security certifications does Lyzr have?',
  'How is my data encrypted in Lyzr?',
  'What is your privacy policy?',
  'Does Lyzr comply with GDPR?',
  'How does Lyzr handle data retention?'
]

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [hoveredTimestamp, setHoveredTimestamp] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const agentId = '69021dfacb70cd01d3075935'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function handleSendMessage(question: string) {
    if (!question.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          agent_id: agentId
        })
      })

      const data = await res.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response?.answer || data.response || 'Unable to process your request',
        timestamp: new Date(),
        data: data.response && typeof data.response === 'object' ? data.response : undefined
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  function handleClearChat() {
    setMessages([])
    setInput('')
  }

  function formatTime(date: Date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  function formatFullTime(date: Date) {
    return date.toLocaleString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-blue-900">Lyzr Security</h1>
            <p className="text-sm text-slate-600">Compliance & Security FAQ</p>
          </div>
          {messages.length > 0 && (
            <Button
              onClick={handleClearChat}
              variant="ghost"
              size="sm"
              className="text-slate-600 hover:text-slate-900"
            >
              <X className="w-4 h-4 mr-2" />
              Clear Chat
            </Button>
          )}
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 w-full">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-96 text-center">
              <div className="mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-blue-900" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Security & Compliance</h2>
                <p className="text-slate-600">Ask anything about Lyzr's security certifications, data protection, and compliance</p>
              </div>

              <div className="w-full space-y-3">
                <p className="text-sm font-semibold text-slate-700 mb-4">Suggested Questions:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {SUGGESTED_QUESTIONS.map((q, idx) => (
                    <Card
                      key={idx}
                      className="p-3 cursor-pointer bg-white hover:bg-blue-50 border-slate-200 hover:border-blue-300 transition-colors"
                      onClick={() => handleSendMessage(q)}
                    >
                      <p className="text-sm text-slate-700 font-medium">{q}</p>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-2xl ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm'
                        : 'bg-white text-slate-900 rounded-2xl rounded-tl-sm border border-slate-200'
                    } px-4 sm:px-5 py-3 shadow-sm`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>

                    {/* Assistant Message Metadata */}
                    {msg.role === 'assistant' && msg.data && (
                      <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                        {/* Confidence Score */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-600">Confidence:</span>
                          <div className="flex items-center gap-1">
                            <div className="h-1.5 bg-slate-200 rounded-full w-16">
                              <div
                                className="h-1.5 bg-green-500 rounded-full"
                                style={{ width: `${msg.data.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-600 font-medium">
                              {(msg.data.confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>

                        {/* Sources */}
                        {msg.data.sources.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-slate-600 mb-2">Sources:</p>
                            <div className="flex flex-wrap gap-2">
                              {msg.data.sources.map((source, idx) => (
                                <Badge
                                  key={idx}
                                  variant="outline"
                                  className="bg-slate-50 text-slate-700 border-slate-300 text-xs"
                                >
                                  {source}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Follow-up Suggestions */}
                        {msg.data.follow_up_suggestions.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-slate-600 mb-2">Follow-up:</p>
                            <div className="space-y-2">
                              {msg.data.follow_up_suggestions.map((suggestion, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleSendMessage(suggestion)}
                                  className="block w-full text-left text-xs text-blue-600 hover:text-blue-700 hover:underline p-1.5 bg-blue-50 rounded border border-blue-200"
                                >
                                  {suggestion}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Timestamp */}
                    <div
                      className="mt-2 text-xs opacity-70 cursor-default"
                      onMouseEnter={() => setHoveredTimestamp(msg.id)}
                      onMouseLeave={() => setHoveredTimestamp(null)}
                      title={formatFullTime(msg.timestamp)}
                    >
                      {hoveredTimestamp === msg.id
                        ? formatFullTime(msg.timestamp)
                        : formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white text-slate-900 rounded-2xl rounded-tl-sm px-5 py-3 shadow-sm border border-slate-200">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 shadow-lg sticky bottom-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage(input)
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about security, compliance, or certifications..."
              disabled={loading}
              className="flex-1 bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
