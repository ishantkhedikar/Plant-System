import { useState, useRef } from 'react'
import { User, MapPin, Lock, Camera, Loader2, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { userAPI } from '../services/api'
import useAuthStore from '../store/authStore'

export default function Profile() {
  const { user, setUser } = useAuthStore()
  const fileRef = useRef()

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    country: user?.location?.country || '',
    state: user?.location?.state || '',
  })
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [uploadingPic, setUploadingPic] = useState(false)

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const payload = {
        name: profileForm.name,
        location: { country: profileForm.country, state: profileForm.state },
      }
      const { data } = await userAPI.update(payload)
      setUser(data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    if (pwForm.new_password !== pwForm.confirm) {
      toast.error('New passwords do not match')
      return
    }
    setSavingPw(true)
    try {
      await userAPI.changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password })
      toast.success('Password changed!')
      setPwForm({ current_password: '', new_password: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Password change failed')
    } finally {
      setSavingPw(false)
    }
  }

  const handlePicUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPic(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const { data } = await userAPI.uploadPicture(fd)
      setUser({ ...user, profilePic: data.profilePic })
      toast.success('Profile picture updated!')
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploadingPic(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Profile Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage your account information</p>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden">
            {user?.profilePic
              ? <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
              : <span className="text-3xl font-bold text-primary-600">{user?.name?.[0]?.toUpperCase()}</span>
            }
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploadingPic}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 hover:bg-primary-700 rounded-full flex items-center justify-center shadow-md transition-colors"
          >
            {uploadingPic ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Camera className="w-3.5 h-3.5 text-white" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePicUpload} />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{user?.name}</h3>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className="inline-block mt-1 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full capitalize font-medium">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Profile Info */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-primary-600" />
          <h3 className="font-semibold text-gray-900">Personal Information</h3>
        </div>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              className="input-field"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              required
              minLength={2}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="w-3.5 h-3.5 inline mr-1" />Country *
              </label>
              <input
                className="input-field"
                placeholder="e.g. India, USA, UK"
                value={profileForm.country}
                onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State / Province</label>
              <input
                className="input-field"
                placeholder="e.g. Punjab, California"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingProfile}>
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-4 h-4 text-primary-600" />
          <h3 className="font-semibold text-gray-900">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="Min. 6 characters"
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              required
              minLength={6}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="Repeat new password"
              value={pwForm.confirm}
              onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingPw}>
            {savingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
