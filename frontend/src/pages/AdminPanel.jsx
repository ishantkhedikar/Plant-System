import { useEffect, useState } from 'react'
import { Users, Leaf, MessageCircle, Bell, Trash2, ShieldCheck, ShieldOff, Loader2, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminAPI } from '../services/api'
import { format } from 'date-fns'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)

  useEffect(() => {
    Promise.all([adminAPI.users(), adminAPI.analytics()])
      .then(([u, a]) => { setUsers(u.data); setAnalytics(a.data) })
      .catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}" and all their data?`)) return
    setActionId(id)
    try {
      await adminAPI.deleteUser(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      toast.success(`${name} deleted`)
    } catch {
      toast.error('Delete failed')
    } finally {
      setActionId(null)
    }
  }

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    setActionId(user.id)
    try {
      await adminAPI.updateRole(user.id, newRole)
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, role: newRole } : u))
      toast.success(`Role updated to ${newRole}`)
    } catch {
      toast.error('Role update failed')
    } finally {
      setActionId(null)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  )

  const statCards = analytics ? [
    { label: 'Total Users', value: analytics.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Plants', value: analytics.totalPlants, icon: Leaf, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Chat Messages', value: analytics.totalChats, icon: MessageCircle, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Notifications', value: analytics.totalNotifications, icon: Bell, color: 'text-orange-600', bg: 'bg-orange-50' },
  ] : []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Admin Panel</h2>
          <p className="text-sm text-gray-500">Platform management & analytics</p>
        </div>
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-3">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">User Management ({users.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-2 text-gray-500 font-medium">User</th>
                <th className="text-left py-3 px-2 text-gray-500 font-medium">Role</th>
                <th className="text-left py-3 px-2 text-gray-500 font-medium">Plants</th>
                <th className="text-left py-3 px-2 text-gray-500 font-medium">Joined</th>
                <th className="text-right py-3 px-2 text-gray-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-700 font-semibold text-xs">{user.name?.[0]?.toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-1 text-gray-600">
                      <Leaf className="w-3.5 h-3.5 text-green-500" />
                      {user.plantCount}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-gray-500">
                    {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleRoleToggle(user)}
                        disabled={actionId === user.id}
                        title={user.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-primary-600"
                      >
                        {actionId === user.id
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : user.role === 'admin'
                            ? <ShieldOff className="w-4 h-4" />
                            : <ShieldCheck className="w-4 h-4" />
                        }
                      </button>
                      <button
                        onClick={() => handleDelete(user.id, user.name)}
                        disabled={actionId === user.id}
                        className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-gray-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
