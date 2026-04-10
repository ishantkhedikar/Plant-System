import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import useAuthStore from './store/authStore'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import MyPlants from './pages/MyPlants'
import PlantGuide from './pages/PlantGuide'
import ChatAssistant from './pages/ChatAssistant'
import Profile from './pages/Profile'
import Estimator from './pages/Estimator'
import ImageAnalysis from './pages/ImageAnalysis'
import AdminPanel from './pages/AdminPanel'
import Layout from './components/Layout'

function PrivateRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return null
  return user.role === 'admin' ? children : <Navigate to="/dashboard" replace />
}

export default function App() {
  const { isAuthenticated, fetchUser } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated) fetchUser()
  }, [isAuthenticated])

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="my-plants" element={<MyPlants />} />
          <Route path="plant-guide" element={<PlantGuide />} />
          <Route path="chat" element={<ChatAssistant />} />
          <Route path="profile" element={<Profile />} />
          <Route path="estimator" element={<Estimator />} />
          <Route path="image-analysis" element={<ImageAnalysis />} />
          <Route path="admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
