import React, { useState } from 'react'
import { ShieldAlert, ShieldCheck, AlertOctagon, RefreshCw, Send } from 'lucide-react'

const SAMPLE_TRANSACTIONS = [
  { id: 'TXN-902', customer: 'Alex Mercer', amount: 199.99, status: 'Approved', risk: 0.12, time: '2 mins ago' },
  { id: 'TXN-903', customer: 'Sarah Jenkins', amount: 129.98, status: 'Approved', risk: 0.08, time: '10 mins ago' },
  { id: 'TXN-904', customer: 'David Miller', amount: 10.47, status: 'Approved', risk: 0.05, time: '18 mins ago' },
  { id: 'TXN-905', customer: 'Prepaid Anonymous', amount: 650.00, status: 'Flagged_For_Review', risk: 0.55, time: '25 mins ago' },
  { id: 'TXN-906', customer: 'Bot Hijacker', amount: 2499.00, status: 'Blocked', risk: 0.95, time: '40 mins ago' },
]

function intPercent(val) {
  return Math.round(val * 100)
}

function FraudDetection() {
  const [transactions, setTransactions] = useState(SAMPLE_TRANSACTIONS)
  const [loading, setLoading] = useState(false)
  const [verifyResult, setVerifyResult] = useState(null)
  const [form, setForm] = useState({
    customer_id: 1,
    amount: 199.99,
    payment_method: 'credit_card',
    shipping_country: 'US',
    billing_country: 'US',
    device_fingerprint: 'chrome-win10-desktop-abc123',
    velocity_1h: 1,
  })

  const verifyTransaction = async (e) => {
    e.preventDefault()
    setLoading(true)
    setVerifyResult(null)
    try {
      const res = await fetch('/api/fraud/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...form,
          customer_id: parseInt(form.customer_id, 10),
          amount: parseFloat(form.amount),
          velocity_1h: parseInt(form.velocity_1h, 10),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setVerifyResult(data)
        const newTxn = {
          id: `TXN-${Math.floor(900 + Math.random() * 99)}`,
          customer: `Customer #${form.customer_id}`,
          amount: parseFloat(form.amount),
          status: data.status,
          risk: data.risk_score,
          time: 'Just now',
        }
        setTransactions((prev) => [newTxn, ...prev].slice(0, 8))
      }
    } catch (err) {
      console.error('Fraud verification failed', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-display flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-orange-400" />
          Fraud Detection
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Live transaction screening against geographic mismatches, velocity loops, and prepaid card flags.
        </p>
      </div>

      <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5.5 h-5.5 text-purple-400" />
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-wide uppercase">
                AI Fraud & Risk Monitoring Console
              </h3>
              <p className="text-xs text-slate-500">
                Screening pipeline active — velocity, geo-spoofing, and high-value prepaid checks.
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold uppercase px-3 py-1 rounded-lg">
            Active Guarding Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="pb-3">Transaction ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Audit Timestamp</th>
                <th className="pb-3 text-center">Risk Score</th>
                <th className="pb-3 text-right">Status Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {transactions.map((txn, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-dark-800/20 transition-colors duration-150">
                  <td className="py-4 font-mono text-purple-400 text-xs font-semibold">{txn.id}</td>
                  <td className="py-4 font-medium text-slate-700 dark:text-slate-300">{txn.customer}</td>
                  <td className="py-4 font-bold text-slate-900 dark:text-white">${txn.amount}</td>
                  <td className="py-4 text-xs text-slate-500">{txn.time}</td>
                  <td className="py-4">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-24 bg-slate-50 dark:bg-dark-950 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            txn.risk >= 0.7
                              ? 'bg-rose-500'
                              : txn.risk >= 0.4
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                          }`}
                          style={{ width: `${txn.risk * 100}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs font-mono font-bold ${
                          txn.risk >= 0.7
                            ? 'text-rose-400'
                            : txn.risk >= 0.4
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                        }`}
                      >
                        {intPercent(txn.risk)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                        txn.status === 'Approved'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : txn.status === 'Blocked'
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                      }`}
                    >
                      {txn.status === 'Approved' ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <AlertOctagon className="w-3 h-3" />
                      )}
                      {txn.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 rounded-2xl glass-panel bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 uppercase tracking-wide">
          Verify New Transaction
        </h3>
        <form onSubmit={verifyTransaction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Payment Method</label>
            <select
              value={form.payment_method}
              onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            >
              <option value="credit_card">Credit Card</option>
              <option value="prepaid">Prepaid</option>
              <option value="gift_card">Gift Card</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Billing Country</label>
            <input
              value={form.billing_country}
              onChange={(e) => setForm({ ...form, billing_country: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Shipping Country</label>
            <input
              value={form.shipping_country}
              onChange={(e) => setForm({ ...form, shipping_country: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Velocity (1h)</label>
            <input
              type="number"
              min="0"
              value={form.velocity_1h}
              onChange={(e) => setForm({ ...form, velocity_1h: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-semibold uppercase">Device Fingerprint</label>
            <input
              value={form.device_fingerprint}
              onChange={(e) => setForm({ ...form, device_fingerprint: e.target.value })}
              className="w-full mt-1 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-orange-600 hover:bg-orange-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 rounded-xl text-white font-bold flex items-center justify-center gap-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Run Fraud Check
            </button>
          </div>
        </form>

        {verifyResult && (
          <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Result:{' '}
              <span
                className={
                  verifyResult.status === 'Approved'
                    ? 'text-emerald-400'
                    : verifyResult.status === 'Blocked'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                }
              >
                {verifyResult.status.replace('_', ' ')}
              </span>{' '}
              — Risk {intPercent(verifyResult.risk_score)}%
            </p>
            {verifyResult.triggered_rules?.length > 0 && (
              <ul className="text-xs text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                {verifyResult.triggered_rules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default FraudDetection
