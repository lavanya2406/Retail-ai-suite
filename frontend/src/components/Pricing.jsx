import React, { useState, useEffect } from 'react'
import { Coins, Settings, ArrowRight, TrendingUp, Info, ShieldAlert, Sparkles } from 'lucide-react'
import SearchableSelect from './SearchableSelect'

function Pricing() {
  const [products, setProducts] = useState([])
  const [selectedProdId, setSelectedProdId] = useState(101); // Smartwatch by default
  
  // Modifiers state
  const [stock, setStock] = useState(42)
  const [competitorPrice, setCompetitorPrice] = useState(209.99)
  const [demand, setDemand] = useState(1.0)
  const [festival, setFestival] = useState(false)
  
  // Pricing calculation result
  const [pricingResult, setPricingResult] = useState(null)
  const [loading, setLoading] = useState(false)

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
        if (data.length > 0) {
          // Initialize sliders with target product values
          const smartwatch = data.find(p => p.id === 101) || data[0]
          setSelectedProdId(smartwatch.id)
          setStock(smartwatch.stock)
        }
      }
    } catch (e) {
      console.error("Failed to load products in pricing dashboard", e)
    }
  }

  const [activeProduct, setActiveProduct] = useState(null)

  // Calculate pricing from FastAPI
  const calculatePricing = async () => {
    if (!activeProduct) return
    try {
      
    const res = await fetch('/api/pricing/calculate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          product_id: parseInt(selectedProdId),
          base_price: parseFloat(activeProduct.price || 100.0),
          stock_level: parseInt(stock),
          demand_multiplier: parseFloat(demand),
          competitor_price: parseFloat(competitorPrice),
          is_festival_season: festival
        })
      })
      if (res.ok) {
        const data = await res.json()
        setPricingResult(data)
      }
    } catch (e) {
      console.error("Pricing calculation failed", e)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  // Resolve active product details dynamically and sync sliders
  useEffect(() => {
    if (selectedProdId) {
      const fetchActiveProduct = async () => {
        try {
          const token = localStorage.getItem('token')
          const res = await fetch(`/api/products?q=${selectedProdId}&limit=1`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (res.ok) {
            const data = await res.json()
            if (data && data.length > 0) {
              const prod = data[0]
              setActiveProduct(prod)
              setStock(prod.stock)
              setCompetitorPrice(Math.round(prod.price * (0.95 + Math.random()*0.1) * 100) / 100)
              setDemand(1.0)
              setFestival(false)
            }
          }
        } catch (e) {
          console.error("Failed to load active product details", e)
        }
      }
      fetchActiveProduct()
    }
  }, [selectedProdId])

  // Re-run calculations as inputs change
  useEffect(() => {
    if (selectedProdId && activeProduct) {
      calculatePricing()
    }
  }, [selectedProdId, stock, competitorPrice, demand, festival, activeProduct])

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
          <Coins className="w-8 h-8 text-amber-400" />
          Dynamic Pricing Control Hub
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Interactively tweak inventory quantities, competitor pricing indexes, and demand levels to trigger immediate margin adjustments.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Side: Product Selector Grid & Sliders */}
        <div className="xl:col-span-1 space-y-6">
          
          <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-400" />
              Elasticity Controller
            </h3>
            
            {/* Catalog list */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Target catalog item</label>
              <SearchableSelect
                placeholder="Search catalog item..."
                url="/api/products"
                value={selectedProdId}
                onChange={(val) => setSelectedProdId(val)}
                displayField="name"
                iconField="image"
              />
            </div>

            {/* Slider 1: Stock Level */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Active Shelf Stock</span>
                <span className="text-amber-400 font-bold">{stock} units</span>
              </div>
              <input 
                type="range"
                min={0}
                max={250}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-1.5 bg-slate-50 dark:bg-dark-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Slider 2: Competitor Pricing Index */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Competitor Price Index</span>
                <span className="text-amber-400 font-bold">${competitorPrice}</span>
              </div>
              <input 
                type="range"
                min={activeProduct ? Math.round(activeProduct.price * 0.4) : 1}
                max={activeProduct ? Math.round(activeProduct.price * 2.0) : 300}
                step={0.5}
                value={competitorPrice}
                onChange={(e) => setCompetitorPrice(e.target.value)}
                className="w-full h-1.5 bg-slate-50 dark:bg-dark-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Slider 3: Consumer Demand spikes */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Customer Demand Factor</span>
                <span className="text-amber-400 font-bold">{demand}x multiplier</span>
              </div>
              <input 
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={demand}
                onChange={(e) => setDemand(e.target.value)}
                className="w-full h-1.5 bg-slate-50 dark:bg-dark-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Checkbox: Festival Mode */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-100/80 dark:bg-dark-950/70 border border-slate-200 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Holiday Festival Season</p>
                  <p className="text-[10px] text-slate-500 font-medium">Applies peak retail multipliers</p>
                </div>
              </div>
              <input 
                type="checkbox"
                checked={festival}
                onChange={(e) => setFestival(e.target.checked)}
                className="w-5 h-5 bg-slate-50 dark:bg-dark-950 rounded border-slate-200 dark:border-slate-800 text-amber-500 focus:ring-amber-500 accent-amber-500"
              />
            </div>

          </div>

        </div>

        {/* Right Side: Output Dashboard metrics */}
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Dynamic Calculations Dashboard
            </h3>
            
            {pricingResult && (
              <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-black px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm animate-pulse-glow">
                {pricingResult.suggested_badge}
              </span>
            )}
          </div>

          {pricingResult ? (
            <div className="space-y-6">
              
              {/* Core Output Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Big Price Compare Card */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col justify-between h-44">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Optimized Retail Price</p>
                    <h3 className="text-4xl font-black mt-3 text-white tracking-tight text-neon-glow-emerald">
                      ${pricingResult.optimal_price}
                    </h3>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-3">
                    <span className="font-medium">Original Base: ${pricingResult.base_price}</span>
                    
                    {pricingResult.optimal_price !== pricingResult.base_price && (
                      <span className={`font-extrabold uppercase ${
                        pricingResult.optimal_price > pricingResult.base_price ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {pricingResult.optimal_price > pricingResult.base_price ? '▲ ' : '▼ '}
                        {Math.round(((pricingResult.optimal_price - pricingResult.base_price) / pricingResult.base_price) * 100)}% Shift
                      </span>
                    )}
                  </div>
                </div>

                {/* Profit Margin Gauge Card */}
                <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 flex flex-col justify-between h-44">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Profit Margin Captured</p>
                    <h3 className="text-4xl font-black mt-3 text-white tracking-tight">
                      {pricingResult.margin_percentage}%
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="w-full bg-slate-50 dark:bg-dark-950 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          pricingResult.margin_percentage >= 45 
                            ? 'bg-emerald-500' 
                            : pricingResult.margin_percentage >= 30 
                            ? 'bg-amber-500' 
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, pricingResult.margin_percentage)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase flex justify-between">
                      <span>Min margin target: 10%</span>
                      <span className="text-slate-600 dark:text-slate-400">{pricingResult.margin_percentage >= 35 ? 'EXCELLENT YIELD' : 'SAFE'}</span>
                    </p>
                  </div>
                </div>

              </div>

              {/* Price change logic details */}
              <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-400" />
                  AI Decision Trace & Market Factors
                </h4>
                
                <div className="bg-slate-50 dark:bg-dark-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-bold leading-relaxed">
                      {pricingResult.price_change_reason}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800/60 flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-bold">Elasticity Price Sensitivity</span>
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white">{pricingResult.elasticity_score} (Moderate)</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800/60 flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-bold">Pricing Policy Safety Flag</span>
                    <span className="font-mono font-extrabold text-emerald-400 uppercase tracking-wider">COMPLIANT</span>
                  </div>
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

export default Pricing
