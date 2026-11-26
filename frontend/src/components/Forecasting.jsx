import React, { useState, useEffect } from 'react'
import { 
  ResponsiveContainer, AreaChart, XAxis, YAxis, Tooltip, Area, Line, CartesianGrid 
} from 'recharts'
import { TrendingUp, Package, AlertTriangle, Settings, RefreshCw, CalendarRange, BarChart3 } from 'lucide-react'
import SearchableSelect from './SearchableSelect'

function Forecasting() {
  const [products, setProducts] = useState([])
 const [selectedProdId, setSelectedProdId] = useState(201); // Fuji apples by default
  const [days, setDays] = useState(30)
  const [seasonalEvent, setSeasonalEvent] = useState('None')
  const [loading, setLoading] = useState(false)
  
  // Forecast payload data
  const [forecastData, setForecastData] = useState(null)

  const loadProductsList = async () => {
    try {
      const res = await fetch('/api/products', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (res.ok) {
        const data = await res.json()
        setProducts(data)
      }
    } catch (e) {
      console.error("Failed to load products list", e)
    }
  }

  const runForecastingInference = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/forecast', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          product_id: parseInt(selectedProdId),
          days_to_forecast: parseInt(days),
          seasonal_event: seasonalEvent
        })
      })
      if (res.ok) {
        const data = await res.json()
        setForecastData(data)
      }
    } catch (e) {
      console.error("Forecasting model failed", e)
    } finally {
      setLoading(false)
    }
  }

  const [activeProduct, setActiveProduct] = useState(null)

  useEffect(() => {
    loadProductsList()
  }, [])

  useEffect(() => {
    if (selectedProdId) {
      runForecastingInference()
      
      const fetchActiveProduct = async () => {
        try {
          const token = localStorage.getItem('token')
          const res = await fetch(`/api/products?q=${selectedProdId}&limit=1`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (res.ok) {
            const data = await res.json()
            if (data && data.length > 0) {
              setActiveProduct(data[0])
            }
          }
        } catch (e) {
          console.error("Failed to load active product details", e)
        }
      }
      fetchActiveProduct()
    }
  }, [selectedProdId, days, seasonalEvent])

  // Combine historical and forecasted data for Recharts
  const prepareChartData = () => {
    if (!forecastData) return []
    
    const chartPoints = []
    
    // Push historical points
    forecastData.historical_sales.forEach(p => {
      chartPoints.push({
        date: p.date.substring(5), // Short date (MM-DD)
        historical: p.sales,
        forecasted: null,
        lower: null,
        upper: null
      })
    })
    
    // Connect forecast line starting from the last historical point
    const lastHist = forecastData.historical_sales[forecastData.historical_sales.length - 1]
    if (lastHist) {
      chartPoints.push({
        date: lastHist.date.substring(5),
        historical: lastHist.sales,
        forecasted: lastHist.sales,
        lower: lastHist.sales,
        upper: lastHist.sales
      })
    }
    
    // Push forecasted points
    forecastData.forecasted_sales.forEach((p, idx) => {
      chartPoints.push({
        date: p.date.substring(5),
        historical: null,
        forecasted: p.sales,
        lower: forecastData.confidence_lower[idx].sales,
        upper: forecastData.confidence_upper[idx].sales
      })
    })
    
    return chartPoints
  }

  const chartData = prepareChartData()

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-emerald-400" />
          ARIMA / SARIMAX Demand Forecasting
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Run auto-regressive statistical projections and machine-learning LSTM models to calculate safety stocks and clear reorder thresholds.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Left Control Column */}
        <div className="xl:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase flex items-center gap-2">
              <Settings className="w-4 h-4 text-emerald-400" />
              Forecasting Modifiers
            </h3>
            
            {/* Target Product Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Target Catalog Item</label>
              <SearchableSelect
                placeholder="Search catalog item..."
                url="/api/products"
                value={selectedProdId}
                onChange={(val) => setSelectedProdId(val)}
                displayField="name"
                iconField="image"
              />
            </div>

            {/* Event Multipliers */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                <CalendarRange className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                Seasonal Multiplier
              </label>
              <select
                value={seasonalEvent}
                onChange={(e) => setSeasonalEvent(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 font-semibold"
              >
                <option value="None">None (Standard Baseline)</option>
                <option value="Black Friday">Black Friday Surge (2.4x)</option>
                <option value="Summer Sale">Summer Clearance (1.65x)</option>
                <option value="Christmas Holiday">Christmas Peak (1.95x)</option>
              </select>
            </div>

            {/* Days slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Forecast Scope</span>
                <span className="text-emerald-400 font-bold">{days} Days Ahead</span>
              </div>
              <input 
                type="range" 
                min={7}
                max={60}
                step={7}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full h-1.5 bg-slate-50 dark:bg-dark-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Trigger inference manually */}
            <button
              onClick={runForecastingInference}
              disabled={loading}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all duration-200"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {loading ? 'Fitting SARIMA...' : 'Re-fit ARIMA Model'}
            </button>
          </div>

          {/* Product stock status summary info */}
          {activeProduct && forecastData && (
            <div className="p-5 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Current Shelf Stock</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{activeProduct.stock} units</p>
                </div>
                <span className={`inline-flex items-center text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                  activeProduct.stock <= 15 ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                }`}>
                  {activeProduct.stock <= 15 ? 'CRITICAL LOW' : 'STABLE'}
                </span>
              </div>
              
              <div className="w-full bg-slate-50 dark:bg-dark-950 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${activeProduct.stock <= 15 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(100, (activeProduct.stock / 250) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Columns: Analytics Data & Chart */}
        <div className="xl:col-span-3 space-y-6">
          
          {/* Top row cards */}
          {forecastData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="p-5 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Suggested Restock Qty</p>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                      {forecastData.recommended_restock_qty > 0 
                        ? `+${forecastData.recommended_restock_qty} units` 
                        : 'No Stock Order Required'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border ${
                    forecastData.stockout_risk_score >= 0.7 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                      : forecastData.stockout_risk_score >= 0.4 
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}>
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Stockout Risk Index</p>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                      {Math.round(forecastData.stockout_risk_score * 100)}% Risk
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Projected Demand Level</p>
                    <p className={`text-xl font-black mt-1 ${
                      forecastData.demand_level === 'High' ? 'text-purple-400' : forecastData.demand_level === 'Low' ? 'text-slate-600 dark:text-slate-400' : 'text-emerald-400'
                    }`}>
                      {forecastData.demand_level} Demand
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Large Recharts Forecast Plot */}
          <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h4 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
                Time Series Trend & Future Forecasting Line
              </h4>
              
              <div className="flex items-center gap-4 text-xs font-bold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-slate-600 dark:text-slate-400">Historical Sales</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-slate-600 dark:text-slate-400">SARIMA Forecast</span>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="h-80 flex flex-col items-center justify-center text-slate-500 gap-3">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
                <span className="text-xs uppercase font-bold tracking-widest animate-pulse">Running SARIMA Fit...</span>
              </div>
            ) : (
              <div className="h-80 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0b0f19', border: '1px solid #1f2937', borderRadius: '12px' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                      itemStyle={{ color: '#f8fafc' }}
                    />
                    
                    {/* Upper/Lower Confidence bounds area */}
                    <Area 
                      type="monotone" 
                      dataKey="upper" 
                      stroke="transparent" 
                      fill="rgba(16, 185, 129, 0.05)" 
                      connectNulls 
                    />
                    
                    {/* Historical Area */}
                    <Area 
                      type="monotone" 
                      dataKey="historical" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorHist)" 
                    />
                    
                    {/* Forecasted Line */}
                    <Line 
                      type="monotone" 
                      dataKey="forecasted" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      dot={false}
                      strokeDasharray="5 5"
                      connectNulls
                    />
                    <Area 
                      type="monotone" 
                      dataKey="forecasted" 
                      stroke="#10b981" 
                      strokeWidth={2.5}
                      fillOpacity={1} 
                      fill="url(#colorForecast)" 
                      connectNulls
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            
            <div className="bg-slate-50 dark:bg-dark-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60 text-xs text-slate-500 leading-relaxed font-semibold">
              ⭐ **Mathematical Model Insights**: SARIMAX models the seasonal components auto-regressively. When a **Seasonal Multiplier** is applied, the parameters dynamically project higher peaks to offset runout velocities, prompting safe safety stock requirements.
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}

export default Forecasting
