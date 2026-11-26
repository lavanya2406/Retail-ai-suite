import React, { useState } from 'react'
import { Cpu, Mail, Lock, User, Shield, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import { th } from '../theme'

function Login({ onLoginSuccess }) {
  const [isLoginView, setIsLoginView] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form states
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Staff')

  const toggleView = () => {
    setIsLoginView(!isLoginView)
    setError('')
    setSuccess('')
    setUsername('')
    setPassword('')
    setName('')
    setEmail('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    // Quick client-side validations
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.')
      setLoading(false)
      return
    }

    if (!isLoginView) {
      if (!name.trim()) {
        setError('Please enter your full name.')
        setLoading(false)
        return
      }
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address.')
        setLoading(false)
        return
      }
    }

    const url = isLoginView ? '/api/auth/login' : '/api/auth/register'
    const bodyPayload = isLoginView
      ? { username, password }
      : { username, password, name, email, role }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyPayload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'An unexpected authentication error occurred.')
      }

      if (isLoginView) {
        setSuccess('Authentication successful! Opening control room...')
        setTimeout(() => {
          onLoginSuccess(data.access_token, data.user)
        }, 1000)
      } else {
        setSuccess('Seller registration complete! Logging in...')
        setTimeout(() => {
          onLoginSuccess(data.access_token, data.user)
        }, 1200)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-dark-950 px-4">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-pink-500/10 to-blue-500/20 blur-[100px]" />

      {/* Main Container */}
      <div className="w-full max-w-md z-10 transition-all duration-500">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 items-center justify-center shadow-2xl shadow-purple-500/30 mb-4 animate-bounce-slow">
            <Cpu className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-black text-3xl tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent font-display">
            RetailAI-360
          </h1>
          <p className="text-sm font-semibold tracking-widest text-purple-600 dark:text-purple-400 uppercase mt-1">
            Enterprise Portal
          </p>
        </div>

        {/* Premium Glassmorphic Card */}
        <div className="glass-panel border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500" />
          
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">
            {isLoginView ? 'Seller Dashboard Access' : 'Create Seller Profile'}
          </h2>

          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-relaxed animate-shake">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold leading-relaxed animate-pulse">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name (Sign Up only) */}
            {!isLoginView && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-dark-950 border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            )}

            {/* Email Address (Sign Up only) */}
            {!isLoginView && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Business Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@retailai360.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-dark-950 border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            )}

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-dark-950 border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Password
                </label>
                {isLoginView && (
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold cursor-not-allowed">
                    Forgot Password?
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLoginView ? '••••••••' : 'Create strong password'}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border bg-white dark:bg-dark-950 border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-800 dark:text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Role Selector (Sign Up Only) */}
            {!isLoginView && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Seller Role
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Shield className="w-4 h-4" />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-dark-950 border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-800 dark:text-slate-200 appearance-none"
                  >
                    <option value="Staff">Store Staff</option>
                    <option value="Manager">Store Manager</option>
                    <option value="Admin">System Administrator</option>
                  </select>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:from-purple-600/60 disabled:to-indigo-600/60 text-white font-semibold text-sm rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/35 transition-all duration-300 flex items-center justify-center gap-2 group active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{isLoginView ? 'Sign In to Dashboard' : 'Complete Registration'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Toggle View */}
          <div className="mt-6 text-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {isLoginView ? 'First time using RetailAI-360? ' : 'Already have a seller profile? '}
            </span>
            <button
              type="button"
              onClick={toggleView}
              className="font-bold text-purple-600 dark:text-purple-400 hover:underline active:opacity-80"
            >
              {isLoginView ? 'Create Account' : 'Sign In'}
            </button>
          </div>
        </div>

        {/* Small Notice */}
        <div className="mt-8 text-center text-[10px] text-slate-400 dark:text-slate-600 leading-normal">
          This system is strictly for authorized personnel. Active security logging is enabled.
          <br />
          Default Credentials: <span className="font-bold">admin / password123</span>
        </div>
      </div>
    </div>
  )
}

export default Login
