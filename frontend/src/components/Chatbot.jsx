import React, { useState, useEffect, useRef } from 'react'
import { MessageSquare, Mic, MicOff, Send, Volume2, VolumeX, RefreshCw, Sparkles, User, Brain, AlertTriangle, CheckCircle2 } from 'lucide-react'

function Chatbot() {
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your RetailAI Voice Shopping Assistant. You can search for products, track active orders, or ask questions! Try saying: **"Show me eco leggings under $50"** or **"Where is my order #1002?"**' }
  ])
  const [loading, setLoading] = useState(false)
  
  // Voice Synthesis & Recognition states
  const [voiceInputActive, setVoiceInputActive] = useState(false)
  const [voiceSynthesisEnabled, setVoiceSynthesisEnabled] = useState(true)
  const [recognition, setRecognition] = useState(null)
  
  const scrollRef = useRef(null)

  // Initialize Speech Recognition on Mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      const rec = new SpeechRecognition()
      rec.continuous = false
      rec.interimResults = false
      rec.lang = 'en-US'
      
      rec.onstart = () => setVoiceInputActive(true)
      rec.onend = () => setVoiceInputActive(false)
      rec.onerror = (e) => {
        console.error("Speech recognition error", e)
        setVoiceInputActive(false)
      }
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setQuery(transcript)
        // Automatically submit the transcript
        submitUserQuery(transcript)
      }
      setRecognition(rec)
    }
  }, [])

  // Auto-scroll chat window
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  // Triggers browser speech synthesizer
  const speakText = (text) => {
    if (!voiceSynthesisEnabled || !window.speechSynthesis) return
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel()
    
    // Remove markdown symbols from speech
    const cleanText = text.replace(/[*#_`]/g, "")
    const utterance = new SpeechSynthesisUtterance(cleanText)
    utterance.rate = 1.05
    utterance.pitch = 1.0
    
    // Pick standard english female voice if available
    const voices = window.speechSynthesis.getVoices()
    const premiumVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Zira") || v.lang.startsWith("en-US"))
    if (premiumVoice) utterance.voice = premiumVoice
    
    window.speechSynthesis.speak(utterance)
  }

  const toggleVoiceInput = () => {
    if (!recognition) {
      alert("Browser Speech Recognition API is not supported in this browser. Please use Chrome/Edge!")
      return
    }
    if (voiceInputActive) {
      recognition.stop()
    } else {
      recognition.start()
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    submitUserQuery(query)
  }

  const submitUserQuery = async (queryText) => {
    const userMsg = { role: 'user', content: queryText }
    setMessages(prev => [...prev, userMsg])
    setQuery('')
    setLoading(true)
    
    try {
      const res = await fetch('/api/chatbot/query', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          query: queryText,
          history: messages.slice(-5) // Pass last 5 exchanges as context
        })
      })
      if (res.ok) {
        const data = await res.json()
        const assistantMsg = {
          role: 'assistant',
          content: data.text_reply,
          payload: data.action_payload,
          intent: data.intent
        }
        setMessages(prev => [...prev, assistantMsg])
        
        // Speak out the voice reply
        if (data.voice_reply) {
          speakText(data.voice_reply)
        }
      }
    } catch (e) {
      console.error("Chatbot NLP failed", e)
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, my NLP dialogue processor encountered an interruption. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const formatText = (text) => {
    // Simple markdown formatting helper
    return text.split('\n').map((line, i) => {
      let formatted = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
      return <p key={i} dangerouslySetInnerHTML={{ __html: formatted }} className="mt-1" />
    })
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-indigo-400" />
            AI Voice Shopping Assistant
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Search products, track orders, or generate instant return approvals using speech recognition and semantic NLP intents.</p>
        </div>
        
        {/* Voice synth toggle */}
        <button
          onClick={() => {
            setVoiceSynthesisEnabled(!voiceSynthesisEnabled)
            if (voiceSynthesisEnabled && window.speechSynthesis) window.speechSynthesis.cancel()
          }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
            voiceSynthesisEnabled 
              ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
              : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 text-slate-500'
          }`}
        >
          {voiceSynthesisEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span>{voiceSynthesisEnabled ? 'Voice Responses Enabled' : 'Muted'}</span>
        </button>
      </div>

      <div className="max-w-4xl mx-auto rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 h-[520px] flex flex-col justify-between overflow-hidden shadow-2xl relative">
        
        {/* Chat Bubbles Container */}
        <div 
          ref={scrollRef}
          className="flex-1 p-6 overflow-y-auto space-y-6 scroll-smooth bg-slate-100/80 dark:bg-dark-950/20"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user'
            return (
              <div 
                key={idx}
                className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}
              >
                {/* Robot Avatar */}
                {!isUser && (
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-md">
                    <Brain className="w-4.5 h-4.5" />
                  </div>
                )}
                
                <div className="space-y-4 max-w-[80%]">
                  {/* Bubble card */}
                  <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                    isUser 
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 border-indigo-500/20 text-white rounded-tr-none shadow-lg shadow-indigo-500/10' 
                      : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 rounded-tl-none shadow-md'
                  }`}>
                    {formatText(msg.content)}
                  </div>
                  
                  {/* Visual payloads render */}
                  {!isUser && msg.payload && (
                    <div className="animate-fade-in mt-2 space-y-3">
                      
                      {/* Products payload cards */}
                      {msg.payload.products && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {msg.payload.products.map(p => (
                            <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 flex justify-between items-center hover:border-indigo-500/35 transition-colors">
                              <div>
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{p.category}</span>
                                <h5 className="font-extrabold text-slate-900 dark:text-white text-xs mt-0.5">{p.name}</h5>
                                <p className="text-indigo-400 font-bold text-xs mt-1">${p.price}</p>
                              </div>
                              <span className="text-xl" title={p.category}>{p.image}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Order payload step tracker */}
                      {msg.payload.order && (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 space-y-4">
                          <div className="flex justify-between items-center text-xs border-b border-slate-200 dark:border-slate-800 pb-2">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Order #{msg.payload.order.order_id}</span>
                            <span className="font-extrabold text-indigo-400 uppercase">{msg.payload.order.status}</span>
                          </div>
                          
                          {/* Horizontal Tracking timeline */}
                          <div className="flex justify-between items-center relative py-2">
                            <div className="absolute left-4 right-4 h-0.5 bg-white dark:bg-dark-900 z-0 top-[22px]" />
                            {msg.payload.order.tracking_steps.map((step, sIdx) => (
                              <div key={sIdx} className="flex flex-col items-center z-10 space-y-1 select-none">
                                <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                                  step.completed 
                                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/20' 
                                    : 'bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-slate-800 text-slate-650'
                                }`}>
                                  {step.completed ? (
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  ) : (
                                    sIdx + 1
                                  )}
                                </div>
                                <span className="text-[9px] font-bold text-slate-500 whitespace-nowrap hidden md:block">{step.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Ticket returns/refund payload */}
                      {msg.payload.ticket_id && (
                        <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
                          <CheckCircle2 className="w-8 h-8 text-indigo-400 animate-pulse-glow" />
                          <div>
                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wide">Support Ticket #{msg.payload.ticket_id} Approved</p>
                            <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed font-semibold">Immediate Refund: ${msg.payload.resolution || "Refund Triggered"}</p>
                          </div>
                        </div>
                      )}

                    </div>
                  )}
                </div>
                
                {/* User avatar */}
                {isUser && (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                    <User className="w-4.5 h-4.5" />
                  </div>
                )}
              </div>
            )
          })}
          
          {/* Typings loading bubbles */}
          {loading && (
            <div className="flex gap-4 justify-start animate-slide-up">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-md">
                <Brain className="w-4.5 h-4.5 animate-pulse" />
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 text-slate-500 rounded-tl-none flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
        
        {/* Voice Active Glowing Visualizer Waves */}
        {voiceInputActive && (
          <div className="absolute inset-x-0 bottom-[80px] bg-slate-100/80 dark:bg-dark-950/90 py-3 flex items-center justify-center gap-1 border-t border-slate-200 dark:border-slate-800 z-10 animate-fade-in">
            <span className="w-1 h-3 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1 h-5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
            <span className="w-1 h-7 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
            <span className="w-1 h-4 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping mx-2" />
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 tracking-wider uppercase">Listening to voice commands...</span>
          </div>
        )}
        
        {/* Footer query input form */}
        <form 
          onSubmit={handleFormSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/ dark:bg-white dark:bg-dark-900/60 flex gap-3.5"
        >
          {/* Micro Toggle button */}
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`w-12 h-12 rounded-xl border shrink-0 flex items-center justify-center transition-all ${
              voiceInputActive 
                ? 'bg-rose-500/20 border-rose-500/30 text-rose-400 animate-pulse shadow-md shadow-rose-500/10' 
                : 'bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
            title="Toggle Voice Input (Web Speech)"
          >
            {voiceInputActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 animate-pulse" />}
          </button>
          
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            className="flex-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 font-semibold"
            placeholder="Type your message or click the mic to talk (e.g. 'Track order #1002')"
          />
          
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="w-12 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white shrink-0 flex items-center justify-center transition-all shadow-md shadow-indigo-500/10 active:scale-95"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>

      </div>

    </div>
  )
}

export default Chatbot
