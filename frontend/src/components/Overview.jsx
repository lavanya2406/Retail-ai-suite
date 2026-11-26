import React, { useState, useEffect } from 'react'
import { 
  Sparkles, TrendingUp, Coins, ScanFace, 
  MessageSquare, Heart, ShieldAlert,
  ArrowUpRight, DollarSign, Package, Activity 
} from 'lucide-react'

function Overview({ setActiveTab, user }) {
  // Custom simulation addition to demonstrate active CV flow
  const [activeDetections, setActiveDetections] = useState(14)
  const [totalGrossSales, setTotalGrossSales] = useState(12840.45)

  useEffect(() => {
    const interval = setInterval(() => {
      // Small simulated updates
      setTotalGrossSales(prev => prev + parseFloat((Math.random() * 5).toFixed(2)))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Module summaries card index data
  const moduleCards = [
    {
      id: 'recommendations',
      name: 'Recommendation System',
      description: 'Drives personalized catalog matching and collaborative customer recommendations.',
      icon: Sparkles,
      color: 'from-purple-500/20 to-purple-600/5 border-purple-500/20 text-purple-600 dark:text-purple-400',
      badge: '94% CTR Lift',
    },
    {
      id: 'forecasting',
      name: 'Demand Forecasting',
      description: 'Generates SARIMAX inventory restock triggers and time-series predictions.',
      icon: TrendingUp,
      color: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      badge: 'Zero Outages Target',
    },
    {
      id: 'pricing',
      name: 'Dynamic Pricing',
      description: 'Optimizes prices based on competitor grids, stock levels, and demand elasticity.',
      icon: Coins,
      color: 'from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-600 dark:text-amber-400',
      badge: '+18.4% Revenue',
    },
    {
      id: 'checkout',
      name: 'CV Smart Checkout',
      description: 'Webcam canvas conveyor tracker processing YOLOv8 bounding grocery invoices.',
      icon: ScanFace,
      color: 'from-pink-500/20 to-pink-600/5 border-pink-500/20 text-pink-600 dark:text-pink-400',
      badge: '0.4s Scan Time',
    },
    {
      id: 'chatbot',
      name: 'Voice AI Chatbot',
      description: 'NLP shopping dialogue router powered by Web Speech Synthesis and query parsing.',
      icon: MessageSquare,
      color: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 text-indigo-600 dark:text-indigo-400',
      badge: '88% Resolution Rate',
    },
    {
      id: 'sentiment',
      name: 'Review Insights',
      description: 'BERT sentiment aspect highlights and stylometric fake reviews classifier.',
      icon: Heart,
      color: 'from-rose-500/20 to-rose-600/5 border-rose-500/20 text-rose-600 dark:text-rose-400',
      badge: 'Trust Audit Core',
    },
    {
      id: 'fraud',
      name: 'Fraud Detection',
      description: 'Transaction velocity, geo-mismatch, and prepaid high-value risk scoring with live flags.',
      icon: ShieldAlert,
      color: 'from-orange-500/20 to-orange-600/5 border-orange-500/20 text-orange-600 dark:text-orange-400',
      badge: 'Real-Time Screening',
    }
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display">Control Room Overview</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Centrally monitor your real-time retail AI modules, transaction verifications, and system nodes.</p>
        </div>
        
        {/* Core Live Stats */}
        <div className="flex items-center gap-3 bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 p-2 rounded-xl">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-500/10 text-purple-400 font-bold text-xs">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>LIVE FLUID INFERENCE</span>
          </div>
        </div>
      </div>
      
      {/* Big Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="p-6 rounded-2xl glass-panel bg-gradient-to-tr from-white dark:from-dark-900 via-white dark:via-dark-900 to-purple-500/5 border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Gross Sales Flow</p>
            <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">${totalGrossSales.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
            <span className="text-[10px] text-emerald-400 font-bold mt-1 inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              +14.8% vs last week
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-md">
            <DollarSign className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-panel bg-gradient-to-tr from-white dark:from-dark-900 via-white dark:via-dark-900 to-emerald-500/5 border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Active Stock Items</p>
            <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">1,113</h3>
            <span className="text-[10px] text-slate-500 font-bold mt-1">
              Safety stock buffers active
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-md">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-panel bg-gradient-to-tr from-white dark:from-dark-900 via-white dark:via-dark-900 to-pink-500/5 border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-widest">CV Checkouts</p>
            <h3 className="text-3xl font-black mt-2 text-slate-900 dark:text-white">{activeDetections} mins</h3>
            <span className="text-[10px] text-pink-400 font-bold mt-1">
              Conveyor frame detector loaded
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 shadow-md">
            <ScanFace className="w-6 h-6" />
          </div>
        </div>
        
      </div>

      {/* Modules Dashboard grid */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-5 tracking-wide uppercase">Core Intelligence Engines</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {moduleCards.filter(card => {
            if (!user) return false;
            if (user.role === 'Staff') {
              return ['checkout', 'chatbot'].includes(card.id);
            }
            if (user.role === 'Manager') {
              return card.id !== 'fraud';
            }
            return true;
          }).map((card) => {
            const Icon = card.icon
            return (
              <div 
                key={card.id}
                onClick={() => setActiveTab(card.id)}
                className={`p-6 rounded-2xl glass-panel bg-gradient-to-tr ${card.color} border transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/35 cursor-pointer relative group flex flex-col justify-between h-48`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-dark-950 flex items-center justify-center shadow-inner">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider uppercase bg-slate-100/80 dark:bg-dark-950/70 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-400">
                      {card.badge}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base mt-4 group-hover:text-purple-400 transition-colors duration-200">{card.name}</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed">{card.description}</p>
                </div>
                
                <div className="flex items-center justify-end mt-2">
                  <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider inline-flex items-center gap-1 group-hover:underline">
                    Access Console
                    <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}

export default Overview
