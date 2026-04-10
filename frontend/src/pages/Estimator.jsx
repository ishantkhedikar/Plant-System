import { useState, useEffect } from 'react'
import { Calculator, TrendingUp, DollarSign, Loader2, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { estimatorAPI } from '../services/api'

function StatCard({ label, value, prefix = '', suffix = '', color }) {
  return (
    <div className={`rounded-xl p-4 border ${color}`}>
      <p className="text-xs font-medium opacity-70 mb-1">{label}</p>
      <p className="text-2xl font-bold">
        {prefix}{typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}{suffix}
      </p>
    </div>
  )
}

export default function Estimator() {
  const [crops, setCrops] = useState([])
  const [form, setForm] = useState({ crop: '', landSize: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    estimatorAPI.crops().then(({ data }) => setCrops(data.crops)).catch(() => {})
  }, [])

  const handleCalculate = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const { data } = await estimatorAPI.calculate({ crop: form.crop, landSize: parseFloat(form.landSize) })
      setResult(data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Calculation failed')
    } finally {
      setLoading(false)
    }
  }

  const isProfit = result?.estimatedProfit >= 0

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Crop Yield & Profit Estimator</h2>
        <p className="text-sm text-gray-500 mt-1">Deterministic calculation using hardcoded agricultural averages — no AI</p>
      </div>

      <div className="card">
        <form onSubmit={handleCalculate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Crop Type *</label>
              <div className="relative">
                <select
                  className="input-field appearance-none pr-10"
                  value={form.crop}
                  onChange={(e) => setForm({ ...form, crop: e.target.value })}
                  required
                >
                  <option value="">Select a crop...</option>
                  {crops.map((c) => (
                    <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Land Size (acres) *</label>
              <input
                type="number"
                className="input-field"
                placeholder="e.g. 5"
                min="0.1"
                step="0.1"
                value={form.landSize}
                onChange={(e) => setForm({ ...form, landSize: e.target.value })}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
            {loading ? 'Calculating...' : 'Calculate Estimate'}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Estimated Yield"
              value={result.estimatedYield}
              suffix=" units"
              color="border-green-200 bg-green-50 text-green-900"
            />
            <StatCard
              label="Total Cost"
              value={result.totalCost}
              prefix="$"
              color="border-red-200 bg-red-50 text-red-900"
            />
            <StatCard
              label={isProfit ? 'Net Profit' : 'Net Loss'}
              value={Math.abs(result.estimatedProfit)}
              prefix={isProfit ? '+$' : '-$'}
              color={isProfit ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}
            />
          </div>

          {/* Breakdown */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary-600" />
              Cost Breakdown
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Seed Cost', value: result.breakdown.seedCost },
                { label: 'Fertilizer Cost', value: result.breakdown.fertilizerCost },
                { label: 'Labor Cost', value: result.breakdown.laborCost },
              ].map(({ label, value }) => {
                const pct = Math.round((value / result.totalCost) * 100)
                return (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium">${value.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Market Price</span>
                <span className="font-medium">${result.marketPrice}/unit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Revenue</span>
                <span className="font-medium text-green-600">${result.breakdown.revenue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Land Size</span>
                <span className="font-medium">{result.landSize} acres</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">ROI</span>
                <span className={`font-medium ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                  {result.totalCost > 0 ? ((result.estimatedProfit / result.totalCost) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Formula note */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-500 font-mono space-y-1">
            <p>yield = land_size × avg_yield_per_acre</p>
            <p>cost = seed_cost + fertilizer_cost + labor_cost</p>
            <p>profit = (yield × market_price) − cost</p>
          </div>
        </div>
      )}
    </div>
  )
}
