import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Bell, MessageCircle, Calculator, TrendingUp, Droplets, CheckCircle } from 'lucide-react'
import { plantsAPI, notificationsAPI } from '../services/api'
import useAuthStore from '../store/authStore'
import { formatDistanceToNow } from 'date-fns'

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const [plants, setPlants] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([plantsAPI.myPlants(), notificationsAPI.getAll()])
      .then(([p, n]) => { setPlants(p.data); setNotifications(n.data) })
      .finally(() => setLoading(false))
  }, [])

  const unread = notifications.filter((n) => !n.isRead).length

  const stats = [
    { label: 'My Plants', value: plants.length, icon: Leaf, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Notifications', value: unread, icon: Bell, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Avg Growth Days', value: plants.length ? Math.round(plants.reduce((a, p) => a + p.growthDays, 0) / plants.length) : 0, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  const quickLinks = [
    { to: '/plant-guide', icon: Leaf, label: 'Get Plant Guide', desc: 'AI-powered plant care', color: 'bg-green-500' },
    { to: '/chat', icon: MessageCircle, label: 'AI Chat', desc: 'Ask anything about plants', color: 'bg-blue-500' },
    { to: '/estimator', icon: Calculator, label: 'Crop Estimator', desc: 'Calculate yield & profit', color: 'bg-orange-500' },
  ]

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 🌱</h2>
        <p className="text-primary-100 mt-1">
          {user?.location?.country ? `Growing from ${user.location.state ? `${user.location.state}, ` : ''}${user.location.country}` : 'Set your location in Profile for better AI guidance'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Links */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickLinks.map(({ to, icon: Icon, label, desc, color }) => (
              <Link key={to} to={to} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Notifications */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent Notifications</h3>
            {unread > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{unread} unread</span>}
          </div>
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((n) => (
                <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl ${n.isRead ? 'bg-gray-50' : 'bg-blue-50'}`}>
                  <Droplets className={`w-4 h-4 mt-0.5 flex-shrink-0 ${n.isRead ? 'text-gray-400' : 'text-blue-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
                  </div>
                  {!n.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Plants */}
      {plants.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">My Plants</h3>
            <Link to="/my-plants" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {plants.slice(0, 3).map((plant) => (
              <div key={plant.id} className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                    <Leaf className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900 capitalize">{plant.plantName}</h4>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                  <span>{plant.growthDays} days growing</span>
                </div>
                {plant.wateringSchedule && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <Droplets className="w-3 h-3 text-blue-400" />
                    <span className="truncate">{plant.wateringSchedule}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
