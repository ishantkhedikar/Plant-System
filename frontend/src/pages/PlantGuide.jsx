import { useState } from 'react'
import { Search, Leaf, Droplets, FlaskConical, ShieldAlert, Loader2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { aiAPI, plantsAPI } from '../services/api'
import useAuthStore from '../store/authStore'

function Section({ icon: Icon, title, content, color }) {
  if (!content) return null
  return (
    <div className={`rounded-xl p-4 border ${color}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" />
        <h4 className="font-semibold text-sm">{title}</h4>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
    </div>
  )
}

export default function PlantGuide() {
  const user = useAuthStore((s) => s.user)
  const [plantName, setPlantName] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!plantName.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const { data } = await aiAPI.plantGuide(plantName.trim())
      setResult(data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to get plant guide')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToMyPlants = async () => {
    if (!result) return
    setAdding(true)
    try {
      await plantsAPI.add({
        plantName: result.plantName,
        startDate: new Date().toISOString(),
        wateringSchedule: result.watering,
        precautions: result.precautions,
      })
      toast.success(`${result.plantName} added to My Plants!`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to add plant')
    } finally {
      setAdding(false)
    }
  }

  const hasLocation = user?.location?.country

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">AI Plant Guide</h2>
        <p className="text-sm text-gray-500 mt-1">
          Get complete care instructions powered by TinyLlama AI
          {hasLocation && ` · Tailored for ${user.location.state ? `${user.location.state}, ` : ''}${user.location.country}`}
        </p>
      </div>

      {!hasLocation && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          💡 Set your location in <a href="/profile" className="font-medium underline">Profile</a> for location-specific plant guidance.
        </div>
      )}

      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-10"
            placeholder="Enter plant name (e.g. Tomato, Wheat, Rose...)"
            value={plantName}
            onChange={(e) => setPlantName(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary px-6 flex items-center gap-2" disabled={loading || !plantName.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {loading ? 'Analyzing...' : 'Get Guide'}
        </button>
      </form>

      {loading && (
        <div className="card text-center py-12">
          <Loader2 className="w-10 h-10 animate-spin text-primary-600 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">TinyLlama is analyzing {plantName}...</p>
          <p className="text-sm text-gray-400 mt-1">This may take up to 60 seconds</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 capitalize text-lg">{result.plantName}</h3>
                <p className="text-xs text-gray-500">AI-generated care guide</p>
              </div>
            </div>
            <button
              onClick={handleAddToMyPlants}
              disabled={adding}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {adding ? 'Adding...' : 'Track This Plant'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Section
              icon={Leaf}
              title="Growth Stages & Lifecycle"
              content={result.lifecycle}
              color="border-green-200 bg-green-50 text-green-900"
            />
            <Section
              icon={Droplets}
              title="Watering Schedule"
              content={result.watering}
              color="border-blue-200 bg-blue-50 text-blue-900"
            />
            <Section
              icon={FlaskConical}
              title="Soil Requirements"
              content={result.soil}
              color="border-amber-200 bg-amber-50 text-amber-900"
            />
            <Section
              icon={ShieldAlert}
              title="Precautions & Warnings"
              content={result.precautions}
              color="border-red-200 bg-red-50 text-red-900"
            />
          </div>

          {result.rawResponse && (
            <details className="card cursor-pointer">
              <summary className="text-sm font-medium text-gray-600 select-none">View raw AI response</summary>
              <pre className="mt-3 text-xs text-gray-500 whitespace-pre-wrap leading-relaxed">{result.rawResponse}</pre>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
