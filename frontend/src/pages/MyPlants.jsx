import { useEffect, useState } from 'react'
import { Leaf, Plus, Trash2, Droplets, TrendingUp, Calendar, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { plantsAPI } from '../services/api'
import { format } from 'date-fns'

function AddPlantModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ plantName: '', startDate: format(new Date(), 'yyyy-MM-dd'), wateringSchedule: '', precautions: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await plantsAPI.add({ ...form, startDate: new Date(form.startDate).toISOString() })
      toast.success(`${form.plantName} added!`)
      onAdded(data)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to add plant')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="font-semibold text-gray-900">Add New Plant</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Plant Name *</label>
            <input className="input-field" placeholder="e.g. Tomato, Rose, Wheat" value={form.plantName}
              onChange={(e) => setForm({ ...form, plantName: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
            <input type="date" className="input-field" value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Watering Schedule</label>
            <input className="input-field" placeholder="e.g. Every 2 days" value={form.wateringSchedule}
              onChange={(e) => setForm({ ...form, wateringSchedule: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precautions</label>
            <textarea className="input-field resize-none" rows={2} placeholder="Any special care notes..."
              value={form.precautions} onChange={(e) => setForm({ ...form, precautions: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Adding...' : 'Add Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function MyPlants() {
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    plantsAPI.myPlants().then(({ data }) => setPlants(data)).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove ${name}?`)) return
    try {
      await plantsAPI.delete(id)
      setPlants((prev) => prev.filter((p) => p.id !== id))
      toast.success(`${name} removed`)
    } catch {
      toast.error('Failed to delete plant')
    }
  }

  const getGrowthStatus = (days) => {
    if (days < 7) return { label: 'Seedling', color: 'bg-yellow-100 text-yellow-700' }
    if (days < 30) return { label: 'Growing', color: 'bg-blue-100 text-blue-700' }
    if (days < 90) return { label: 'Maturing', color: 'bg-green-100 text-green-700' }
    return { label: 'Mature', color: 'bg-purple-100 text-purple-700' }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Plants</h2>
          <p className="text-sm text-gray-500">{plants.length} plant{plants.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Plant
        </button>
      </div>

      {plants.length === 0 ? (
        <div className="card text-center py-16">
          <Leaf className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-900 mb-1">No plants yet</h3>
          <p className="text-sm text-gray-500 mb-4">Start tracking your first plant</p>
          <button onClick={() => setShowModal(true)} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Your First Plant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant) => {
            const status = getGrowthStatus(plant.growthDays)
            return (
              <div key={plant.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Leaf className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 capitalize">{plant.plantName}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}>{status.label}</span>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(plant.id, plant.plantName)} className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-gray-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span><strong>{plant.growthDays}</strong> days growing</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span>Started {format(new Date(plant.startDate), 'MMM d, yyyy')}</span>
                  </div>
                  {plant.wateringSchedule && (
                    <div className="flex items-start gap-2 text-sm text-gray-600">
                      <Droplets className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{plant.wateringSchedule}</span>
                    </div>
                  )}
                </div>

                {plant.precautions && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 line-clamp-2">⚠️ {plant.precautions}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showModal && <AddPlantModal onClose={() => setShowModal(false)} onAdded={(p) => setPlants((prev) => [p, ...prev])} />}
    </div>
  )
}
