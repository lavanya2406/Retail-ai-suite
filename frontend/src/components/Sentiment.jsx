import React, { useState, useEffect } from 'react'
import { Heart, RefreshCw, Send, AlertTriangle, ShieldCheck, FileText, Info } from 'lucide-react'
import SearchableSelect from './SearchableSelect'

function Sentiment() {
  const [products, setProducts] = useState([])
  const [selectedProdId, setSelectedProdId] = useState(101)
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  // Load products list initially
  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (res.ok) {
        const data = await res.json()
        setProducts(data)
        if (data.length > 0) setSelectedProdId(data[0].id)
      }
    } catch (e) {
      console.error("Failed to load products list", e)
    }
  }

  // Sentiment Templates seed
  const templates = {
    authenticPositive: "I absolutely love my Vortex Smartwatch Pro! The battery lasts a full 7 days, screen is super crisp, and shipping was incredibly fast. Highly recommend!",
    
    authenticNegative: "Terrible quality. The sourdough bread arrived hard as a rock. It tasted extremely bad, and shipping was incredibly slow. Do not waste your money!",
    
    fakeSpamPositive: "PERFECT PERFECT PERFECT!!! THIS IS THE BEST BEST BEST WATCH EVER!!! BUY IT NOW!!! AMAZING AMAZING AMAZING!!! I LOVE IT SO MUCH I bought three smartwatches."
  }

  const pasteTemplate = (templateKey) => {
    setReviewText(templates[templateKey])
  }

  const runSentimentAnalysis = async () => {
    if (!reviewText.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/sentiment/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          review_text: reviewText,
          product_id: parseInt(selectedProdId)
        })
      })
      if (res.ok) {
        const data = await res.json()
        setResult(data)
      }
    } catch (e) {
      console.error("Sentiment analysis failed", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    setReviewText(templates.authenticPositive)
  }, [])

  // Auto-run when reviewText or product is pasted initially or updated
  useEffect(() => {
    if (reviewText.trim() && selectedProdId) {
      runSentimentAnalysis()
    }
  }, [selectedProdId])

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
          <Heart className="w-8 h-8 text-rose-400" />
          Review Sentiment & Authenticity Audit
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Apply BERT Transformers models and stylometric anomaly rules to score customer feedback sentiment and catch bot-generated spam reviews.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Input Console */}
        <div className="xl:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-400" />
              Review Audit Board
            </h3>
            
            {/* Target Catalog */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Product Catalog Target</label>
              <SearchableSelect
                placeholder="Search catalog item..."
                url="/api/products"
                value={selectedProdId}
                onChange={(val) => setSelectedProdId(val)}
                displayField="name"
                iconField="image"
              />
            </div>

            {/* Quick-paste templates */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Paste Audit Templates</label>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => pasteTemplate('authenticPositive')}
                  className="px-3 py-2 bg-slate-50 dark:bg-dark-950 hover:bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-slate-800 hover:border-rose-500/20 text-left text-[11px] font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:text-white transition-all"
                >
                  🟢 Verified Positive (Genuine Review)
                </button>
                <button
                  onClick={() => pasteTemplate('authenticNegative')}
                  className="px-3 py-2 bg-slate-50 dark:bg-dark-950 hover:bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-slate-800 hover:border-rose-500/20 text-left text-[11px] font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:text-white transition-all"
                >
                  🔴 Verified Negative (Genuine Review)
                </button>
                <button
                  onClick={() => pasteTemplate('fakeSpamPositive')}
                  className="px-3 py-2 bg-slate-50 dark:bg-dark-950 hover:bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-slate-800 hover:border-rose-500/20 text-left text-[11px] font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:text-white transition-all"
                >
                  ⚠️ Simulated Deceptive Bot (Fake Spam)
                </button>
              </div>
            </div>

            {/* Review text area */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Review Feedback Content</label>
              <textarea 
                rows={5}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-rose-500 font-semibold resize-none"
                placeholder="Write or paste a product review here..."
              />
            </div>

            <button
              onClick={runSentimentAnalysis}
              disabled={loading || !reviewText.trim()}
              className="w-full py-3.5 px-4 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all duration-200"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {loading ? 'Analyzing Syntaxes...' : 'Submit Audit Analysis'}
            </button>

          </div>
        </div>

        {/* Right Output Console */}
        <div className="xl:col-span-2 space-y-6">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400" />
            Audit Analysis Outputs
          </h3>

          {loading ? (
            <div className="h-96 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4 text-slate-600 dark:text-slate-400">
              <RefreshCw className="w-8 h-8 text-rose-400 animate-spin" />
              <span className="text-xs uppercase font-extrabold tracking-widest text-slate-500 animate-pulse">Running BERT Transformers pipeline...</span>
            </div>
          ) : result ? (
            <div className="space-y-6">
              
              {/* Row 1: Sentiment & Fake trust score cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Sentiment card */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col justify-between h-44">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Sentiment Intensity</p>
                    <h3 className={`text-4xl font-black mt-3 tracking-tight uppercase ${
                      result.sentiment === 'Positive' 
                        ? 'text-neon-glow-emerald text-emerald-400' 
                        : result.sentiment === 'Negative' 
                        ? 'text-rose-400' 
                        : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      {result.sentiment}
                    </h3>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-3 font-semibold">
                    <span>Intensity Level (-1 to 1)</span>
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white">{result.score}</span>
                  </div>
                </div>

                {/* Authenticity trust card */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col justify-between h-44">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Authenticity Risk Score</p>
                    <h3 className={`text-4xl font-black mt-3 tracking-tight ${
                      result.is_fake ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                    }`}>
                      {result.is_fake ? 'RISK HIGH' : 'SECURE'}
                    </h3>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-3">
                    <span>Fake spam probability</span>
                    <span className={`font-mono font-extrabold ${result.is_fake ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {Math.round(result.fake_probability * 100)}% Match
                    </span>
                  </div>
                </div>

              </div>

              {/* Row 2: Aspect extraction & Stylometrics checklists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Stylometrics alerts list */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
                    Stylometric Linguistic Markers
                  </h4>
                  
                  {result.linguistic_markers.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-dark-950/80 border border-slate-200 dark:border-slate-800/60 flex items-center gap-2">
                      <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">No deceptive markers detected</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.linguistic_markers.map((marker, mIdx) => (
                        <div key={mIdx} className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/10 flex items-start gap-2.5 text-xs text-rose-400">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <p className="leading-relaxed font-medium">{marker}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Aspects Extraction list */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-rose-400" />
                    Aspect Entities Analysis
                  </h4>
                  
                  {Object.keys(result.aspect_scores).length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-dark-950/80 border border-slate-200 dark:border-slate-800/60 flex items-center gap-2">
                      <Info className="w-6 h-6 text-slate-600 shrink-0" />
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">No specific aspects extracted from text</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(result.aspect_scores).map(([aspect, localSentiment]) => (
                        <div key={aspect} className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800/80 flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{aspect}</span>
                          <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                            localSentiment === 'Positive' 
                              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                              : localSentiment === 'Negative' 
                              ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' 
                              : 'bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 text-slate-500'
                          }`}>
                            {localSentiment}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            <div className="h-80 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex items-center justify-center">
              <span className="text-slate-500 text-sm font-semibold tracking-wider uppercase animate-pulse">Running Calculations...</span>
            </div>
          )}

        </div>

      </div>

    </div>
  )
}

export default Sentiment
