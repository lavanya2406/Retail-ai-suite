import React, { useState, useEffect } from 'react'
import { 
  LayoutDashboard, Sparkles, TrendingUp, Coins, 
  ScanFace, MessageSquare, Heart, ShieldAlert, 
  Cpu, Activity, RefreshCw, Sun, Moon, LogOut, User as UserIcon
} from 'lucide-react'

import Overview from './components/Overview'
import Recommendations from './components/Recommendations'
import Forecasting from './components/Forecasting'
import Pricing from './components/Pricing'
import SmartCheckout from './components/SmartCheckout'
import Chatbot from './components/Chatbot'
import Sentiment from './components/Sentiment'
import FraudDetection from './components/FraudDetection'
import Login from './components/Login'
import { useTheme } from './context/ThemeContext'
import { th } from './theme'

function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [apiOnline, setApiOnline] = useState(false)
  const [checkingApi, setCheckingApi] = useState(false)
  const { theme, toggleTheme } = useTheme()

  // Authentication State
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const handleLoginSuccess = (newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const handleLogOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken('')
    setUser(null)
  }

  const checkBackendHealth = async () => {
    setCheckingApi(true)
    try {
      const res = await fetch('/api/health')
      if (res.ok) {
        setApiOnline(true)
      } else {
        setApiOnline(false)
      }
    } catch (e) {
      setApiOnline(false)
    } finally {
      setCheckingApi(false)
    }
  }

  // Token validity checker on startup
  useEffect(() => {
    const verifySavedToken = async () => {
      if (!token) return
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        if (!res.ok) {
          handleLogOut()
        }
      } catch (e) {
        // Retain token in case of simple network outages
      }
    }
    verifySavedToken()
  }, [token])

  useEffect(() => {
    checkBackendHealth()
    const interval = setInterval(checkBackendHealth, 15000)
    return () => clearInterval(interval)
  }, [])

  // Enforce role-based active tab boundaries
  useEffect(() => {
    if (user) {
      if (user.role === 'Staff' && !['overview', 'checkout', 'chatbot'].includes(activeTab)) {
        setActiveTab('overview')
      } else if (user.role === 'Manager' && activeTab === 'fraud') {
        setActiveTab('overview')
      }
    }
  }, [user, activeTab])

  const menuItems = [
    { id: 'overview', name: 'Control Room', icon: LayoutDashboard, color: 'text-blue-500 dark:text-blue-400' },
    { id: 'recommendations', name: 'AI Recommend', icon: Sparkles, color: 'text-purple-500 dark:text-purple-400' },
    { id: 'forecasting', name: 'Demand Predict', icon: TrendingUp, color: 'text-emerald-500 dark:text-emerald-400' },
    { id: 'pricing', name: 'Dynamic Price', icon: Coins, color: 'text-amber-500 dark:text-amber-400' },
    { id: 'checkout', name: 'Smart Checkout', icon: ScanFace, color: 'text-pink-500 dark:text-pink-400' },
    { id: 'chatbot', name: 'Voice Assistant', icon: MessageSquare, color: 'text-indigo-500 dark:text-indigo-400' },
    { id: 'sentiment', name: 'Review Insights', icon: Heart, color: 'text-rose-500 dark:text-rose-400' },
    { id: 'fraud', name: 'Fraud Detection', icon: ShieldAlert, color: 'text-orange-500 dark:text-orange-400' },
  ]

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview setActiveTab={setActiveTab} user={user} />
      case 'recommendations':
        return <Recommendations />
      case 'forecasting':
        return <Forecasting />
      case 'pricing':
        return <Pricing />
      case 'checkout':
        return <SmartCheckout />
      case 'chatbot':
        return <Chatbot />
      case 'sentiment':
        return <Sentiment />
      case 'fraud':
        return <FraudDetection />
      default:
        return <Overview setActiveTab={setActiveTab} />
    }
  }

  // Intercept and show login if unauthenticated
  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }


  return (
    <div className={`flex h-screen overflow-hidden font-sans ${th.page}`}>
      
      <aside className={`w-64 border-r flex flex-col justify-between z-20 shrink-0 ${th.surface} ${th.border}`}>
        <div>
          <div className={`p-6 border-b flex items-center justify-between gap-3 ${th.border}`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20 shrink-0">
                <Cpu className="w-5 h-5 text-white animate-pulse-glow" />
              </div>
              <div className="min-w-0">
                <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent font-display truncate">
                  RetailAI-360
                </h1>
                <p className={`text-[10px] font-medium tracking-widest uppercase ${th.muted}`}>Enterprise Suite</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`p-2 rounded-lg border shrink-0 transition-colors ${th.border} ${th.surfaceAlt} hover:border-purple-400/50`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500" />
              )}
            </button>
          </div>
          
          <nav className="p-4 space-y-1.5">
            {menuItems.filter(item => {
              if (!user) return false;
              if (user.role === 'Staff') {
                return ['overview', 'checkout', 'chatbot'].includes(item.id);
              }
              if (user.role === 'Manager') {
                return item.id !== 'fraud';
              }
              return true;
            }).map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm relative group ${
                    isActive ? th.navActive : th.navInactive
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 duration-300 ${isActive ? item.color : th.iconMuted}`} />
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-purple-500 dark:bg-purple-400 animate-ping" />
                  )}
                </button>
              )
            })}
          </nav>
        </div>
        
        <div className={`p-4 border-t space-y-3.5 ${th.border} bg-slate-50/80 dark:bg-dark-950/40`}>
          {/* Active Seller Profile Card */}
          {user && (
            <div className={`p-3 rounded-2xl glass-panel border ${th.border} flex items-center justify-between gap-3 shadow-md`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shrink-0 font-bold text-sm shadow-md">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className={`text-[10px] font-semibold tracking-wider uppercase ${th.muted}`}>
                    {user.role}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleLogOut}
                title="Log Out of Portal"
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors border border-transparent hover:border-rose-500/20 active:scale-95 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-xs px-2">
            <span className={`font-semibold tracking-wider uppercase ${th.muted}`}>System Node</span>
            <button 
              onClick={checkBackendHealth} 
              disabled={checkingApi}
              className={`transition-colors duration-200 ${th.subtitle} hover:text-slate-900 dark:hover:text-white`}
              title="Manual Poll Health"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingApi ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className={`flex items-center justify-between p-3 rounded-xl glass-panel border ${th.border}`}>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500 dark:text-purple-400" />
              <div>
                <p className={`text-[11px] font-bold ${th.label}`}>FastAPI Core</p>
                <p className={`text-[9px] ${th.muted}`}>Port 8000</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${apiOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`} />
              <span className={`text-[10px] font-bold tracking-wider uppercase ${apiOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {apiOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </aside>
      
      <main className={`flex-1 flex flex-col h-full relative overflow-y-auto ${th.surfaceDeep}`}>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-400/10 dark:bg-purple-600/10 rounded-full blur-3xl pointer-events-none z-0" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/10 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none z-0" />

        <div className="flex-1 p-8 z-10">
          {renderActiveComponent()}
        </div>
      </main>
      
    </div>
  )
}

export default App
