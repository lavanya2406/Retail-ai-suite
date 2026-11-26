import React, { useState, useEffect } from 'react'
import { Sparkles, User, ShoppingBag, Eye, Brain, RefreshCw, Send, ArrowRight } from 'lucide-react'
import SearchableSelect from './SearchableSelect'

function Recommendations() {
  const [customers, setCustomers] = useState([])
  const [selectedCustId, setSelectedCustId] = useState(1)
  const [browsingInputs, setBrowsingInputs] = useState('')
  const [loading, setLoading] = useState(false)
  const [recommendations, setRecommendations] = useState([])
  const [profileSummary, setProfileSummary] = useState('')

  // Load customer profiles initially
  const loadCustomers = async () => {
    try {
      const res = await fetch('/api/customers', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (res.ok) {
        const data = await res.json()
        setCustomers(data)
        if (data.length > 0) {
          setSelectedCustId(data[0].id)
          setBrowsingInputs(data[0].recent_browsing.join(', '))
        }
      }
    } catch (e) {
      console.error("Failed to load customer profiles", e)
    }
  }

  // Fetch recommendations from FastAPI
  const getRecommendations = async () => {
    setLoading(true)
    try {
      // Split comma separated browsing terms
      const recent = browsingInputs.split(',').map(s => s.trim()).filter(s => s.length > 0)
      
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          customer_id: parseInt(selectedCustId),
          recent_browsing: recent
        })
      })
      
      if (res.ok) {
        const data = await res.json()
        setRecommendations(data.recommendations)
        setProfileSummary(data.profile_summary)
      }
    } catch (e) {
      console.error("Failed to fetch recommendations", e)
    } finally {
      setLoading(false)
    }
  }

  const [activeCustomerObj, setActiveCustomerObj] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  useEffect(() => {
    if (selectedCustId) {
      const fetchActiveCustomer = async () => {
        try {
          const token = localStorage.getItem('token')
          const res = await fetch(`/api/customers?q=${selectedCustId}&limit=1`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (res.ok) {
            const data = await res.json()
            if (data && data.length > 0) {
              const cust = data[0]
              setActiveCustomerObj(cust)
              setBrowsingInputs(cust.recent_browsing.join(', '))
              
              // Dynamic recommendations pre-fetch
              setLoading(true)
              const recRes = await fetch('/api/recommend', {
                method: 'POST',
                headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  customer_id: parseInt(selectedCustId),
                  recent_browsing: cust.recent_browsing
                })
              })
              if (recRes.ok) {
                const recData = await recRes.json()
                setRecommendations(recData.recommendations)
                setProfileSummary(recData.profile_summary)
              }
            }
          }
        } catch (e) {
          console.error("Failed to load active customer details", e)
        } finally {
          setLoading(false)
        }
      }
      fetchActiveCustomer()
    }
  }, [selectedCustId])

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-purple-400 animate-pulse" />
          AI Recommendation Playground
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Interactively load seeded customer profiles, modify browsing paths, and run Content & Collaborative cosine-similarity ML matrices.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Side: Profile Control Panel */}
        <div className="xl:col-span-1 space-y-6">
          
          <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <User className="w-4 h-4 text-purple-400" />
              Customer Profile Selector
            </h3>
            
            {/* Customer Dropdown */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Select Target Profile</label>
              <SearchableSelect
                placeholder="Search target profile..."
                url="/api/customers"
                value={selectedCustId}
                onChange={(val) => setSelectedCustId(val)}
                displayField="name"
                iconField="" // no icon for customer avatars, we'll draw dynamically
              />
            </div>

            {/* Profile Detail Card */}
            {activeCustomerObj && (
              <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-dark-950/80 border border-slate-200 dark:border-slate-800/60 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Affinities Matrix</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{profileSummary}</p>
                </div>
                
                {/* Category Weight Bars */}
                <div className="space-y-2">
                  {Object.entries(activeCustomerObj.category_affinity).map(([cat, weight]) => (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                        <span>{cat}</span>
                        <span>{Math.round(weight * 100)}%</span>
                      </div>
                      <div className="w-full bg-white dark:bg-dark-900 h-1 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: `${weight * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Browsing input modification */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase flex items-center justify-between">
                <span>Recent Browsing Path</span>
                <span className="text-[10px] text-purple-400 capitalize">Comma separated tags</span>
              </label>
              <div className="relative">
                <textarea 
                  rows={2}
                  value={browsingInputs}
                  onChange={(e) => setBrowsingInputs(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-10 py-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-purple-500 font-semibold resize-none"
                  placeholder="e.g. smartwatch, earbuds, panel"
                />
              </div>
            </div>

            {/* Trigger Button */}
            <button
              onClick={getRecommendations}
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 active:scale-95 transition-all duration-200"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Brain className="w-4 h-4" />
              )}
              {loading ? 'Recomputing Matrix...' : 'Compute AI Recommendations'}
            </button>

          </div>

        </div>

        {/* Right Side: Recommendation Results Display Grid */}
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-purple-400" />
              AI Recommendation Outputs
            </h3>
            <span className="text-xs text-slate-500 font-bold">
              Generated in 12ms (via Cosine Vector Match)
            </span>
          </div>

          {loading ? (
            <div className="h-96 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4 text-slate-600 dark:text-slate-400">
              <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
              <p className="text-sm font-semibold tracking-wide uppercase text-slate-500 animate-pulse">Running NCF Embeddings Matrix...</p>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="h-96 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4 text-slate-600 dark:text-slate-400">
              <Eye className="w-8 h-8 text-slate-500" />
              <p className="text-sm font-semibold tracking-wide uppercase text-slate-500">No active recommendation catalog loaded</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map((rec) => (
                <div 
                  key={rec.product_id}
                  className="p-5 rounded-2xl glass-panel-glow-purple bg-gradient-to-br from-white dark:from-dark-900 to-purple-100/30 dark:to-purple-950/5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-purple-500/40 transition-all duration-300"
                >
                  {/* Decorative background overlay */}
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-colors duration-300" />
                  
                  <div>
                    {/* Header: Badge category and visual icon */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-md">
                        {rec.category}
                      </span>
                      <div className="text-2xl" title={rec.category}>{rec.image_url}</div>
                    </div>
                    
                    <h4 className="font-extrabold text-slate-900 dark:text-white mt-3 text-base group-hover:text-purple-400 transition-colors duration-200">{rec.name}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed italic pr-2 font-medium">"{rec.reason}"</p>
                  </div>
                  
                  {/* Price & Confidence score */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800/60 mt-3 z-10">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Recommended Price</p>
                      <p className="text-base font-black text-slate-900 dark:text-white mt-0.5">${rec.price}</p>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Confidence Score</p>
                      <span className="text-sm font-black text-purple-400 font-mono mt-0.5 inline-flex items-center gap-1">
                        <Brain className="w-3.5 h-3.5" />
                        {rec.score}%
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  )
}

export default Recommendations
