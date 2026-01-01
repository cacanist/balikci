'use client'

import { useState, useEffect, useRef } from 'react'
import MarkdownContent from './components/MarkdownContent'

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: number
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingMessage, setStreamingMessage] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [showWelcomePopup, setShowWelcomePopup] = useState(false)
  const [showAboutPopup, setShowAboutPopup] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || ''
  const modelId = 'mistralai/devstral-2512:free'

  // İlk yükleme
  useEffect(() => {
    const savedMessages = localStorage.getItem('chatMessages')
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages))
      } catch (e) {
        console.error('Failed to parse saved messages:', e)
      }
    }

    if (!localStorage.getItem('hasSeenWelcome')) {
      setShowWelcomePopup(true)
    }
  }, [])

  // Mesajları kaydet
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatMessages', JSON.stringify(messages))
    }
  }, [messages])

  // Otomatik aşağı kaydır
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, streamingMessage])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading || isStreaming) return

    const userMsg: Message = { role: 'user', content: inputValue.trim(), timestamp: Date.now() }
    const updatedMessages = [...messages, userMsg]

    // Son 10 mesajı LLM'e gönder
    const contextMessages = updatedMessages.slice(-10)

    setMessages(updatedMessages)
    setInputValue('')
    setIsLoading(true)

    if (inputRef.current) inputRef.current.style.height = 'auto'
    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          model: modelId,
          messages: [
            {
              role: 'system',
              content: 'Sen bir eğitim asistanısın. Kod yazmadan mantık öğret. Kod bloğu (```) kesinlikle kullanma.'
            },
            ...contextMessages.map(m => ({ role: m.role, content: m.content }))
          ],
          stream: true,
          stop: ["```"]
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || 'API Error')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      if (!reader) throw new Error('Reader error')
      setIsStreaming(true)

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            if (!data || data === '[DONE]') continue
            try {
              const json = JSON.parse(data)
              const content = json.choices[0]?.delta?.content
              if (content) {
                if (content.includes('```')) {
                  fullContent = "⚠️ Kod paylaşımı yasaktır."
                  reader.cancel()
                  break
                }
                fullContent += content
                setStreamingMessage(fullContent)
              }
            } catch (e) { }
          }
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: fullContent, timestamp: Date.now() }])
      setStreamingMessage('')
    } catch (error: any) {
      if (error.name === 'AbortError') return
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Bir hata oluştu: ${error.message}`,
        timestamp: Date.now()
      }])
    } finally {
      setIsLoading(false)
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }

  const handleClearChat = () => {
    if (confirm('Tüm sohbet silinsin mi?')) {
      setMessages([])
      setStreamingMessage('')
      localStorage.removeItem('chatMessages')
    }
  }

  return (
    <div className="h-screen flex flex-col bg-[#0D1117] text-[#D1D5DA]">
      {/* Header */}
      <header className="h-14 border-b border-[#30363D] flex items-center px-4 justify-between bg-[#0D1117] sticky top-0 z-10">
        <h1 className="text-lg font-bold">Balıkçı</h1>
        <button onClick={handleClearChat} className="text-xs text-[#8B949E] hover:text-red-400 transition-colors">Temizle</button>
      </header>

      {/* Main Chat */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-[#8B949E] py-20">
              <span className="text-6xl mb-4">🎣</span>
              <h2 className="text-2xl font-semibold text-[#D1D5DA]">Hoş Geldin!</h2>
              <p className="mt-2 text-center">Programlama mantığını öğrenmek için bir soru sor.</p>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === 'user' ? 'bg-[#238636] text-white shadow-lg' : 'bg-[#161b22] border border-[#30363D]'}`}>
                <MarkdownContent content={m.content} />
              </div>
            </div>
          ))}

          {isStreaming && (
            <div className="flex justify-start animate-fade-in">
              <div className="max-w-[85%] p-4 rounded-2xl bg-[#161b22] border border-[#30363D]">
                <MarkdownContent content={streamingMessage} />
                <span className="w-2 h-4 inline-block bg-[#8B949E] ml-1 animate-pulse"></span>
              </div>
            </div>
          )}

          {isLoading && !isStreaming && (
            <div className="flex justify-start animate-fade-in">
              <div className="p-4 bg-[#161b22] rounded-2xl border border-[#30363D] flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-[#8B949E] rounded-full animate-bounce"></div>
                  <div className="w-1 h-1 bg-[#8B949E] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1 h-1 bg-[#8B949E] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs text-[#8B949E]">Düşünüyor...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Footer Input */}
      <footer className="p-4 border-t border-[#30363D] bg-[#0D1117]">
        <div className="max-w-3xl mx-auto flex gap-3 items-end bg-[#010409] border border-[#30363D] rounded-xl p-3 focus-within:border-[#238636] transition-all shadow-xl">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Mesajınızı yazın..."
            rows={1}
            className="flex-1 bg-transparent border-none outline-none text-sm p-1 resize-none min-h-[24px] max-h-40"
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement
              t.style.height = 'auto'
              t.style.height = t.scrollHeight + 'px'
            }}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="p-2 text-[#238636] hover:bg-[#238636] hover:text-white rounded-lg transition-all disabled:opacity-30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-center mt-2 text-[#8B949E]">
          Balıkçı Mentör • Yazılım Odaklı AI
        </p>
      </footer>

      {/* Popups */}
      {showWelcomePopup && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161b22] border border-[#30363D] p-8 rounded-2xl max-w-md w-full text-center shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">🎣 Balıkçı</h2>
            <p className="text-[#8B949E] mb-6">Kod yazmayan, mantık öğreten AI asistanın. Hazırsan başlayalım!</p>
            <button onClick={() => { setShowWelcomePopup(false); localStorage.setItem('hasSeenWelcome', 'true'); }} className="w-full py-3 bg-[#238636] rounded-xl font-bold hover:bg-[#2ea043] transition-colors">Öğrenmeye Başla</button>
          </div>
        </div>
      )}

      {showAboutPopup && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={() => setShowAboutPopup(false)}>
          <div className="bg-[#161b22] border border-[#30363D] p-8 rounded-2xl max-w-sm w-full text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">ℹ️ Hakkında</h2>
            <p className="mb-2">Geliştirici: <span className="text-[#D1D5DA]">Çaça</span></p>
            <button onClick={() => setShowAboutPopup(false)} className="mt-6 w-full py-2 border border-[#30363D] rounded-lg hover:bg-[#21262d] transition-colors">Kapat</button>
          </div>
        </div>
      )}

      <button onClick={() => setShowAboutPopup(true)} className="fixed bottom-4 right-4 text-[#8B949E] hover:text-[#D1D5DA] text-xs">Hakkında</button>
    </div>
  )
}