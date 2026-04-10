import { useState, useRef } from 'react'
import { Camera, Upload, Loader2, CheckCircle, AlertTriangle, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { imageAPI } from '../services/api'

export default function ImageAnalysis() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  const handleFileChange = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (!f.type.startsWith('image/')) { toast.error('Please select an image file'); return }
    setFile(f)
    setResult(null)
    setPreview(URL.createObjectURL(f))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); setResult(null) }
  }

  const handleAnalyze = async () => {
    if (!file) return
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const { data } = await imageAPI.analyze(fd)
      setResult(data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const clearFile = () => { setFile(null); setPreview(null); setResult(null) }

  const confidenceColor = (c) => {
    if (c >= 0.85) return 'text-green-600 bg-green-50'
    if (c >= 0.7) return 'text-amber-600 bg-amber-50'
    return 'text-red-600 bg-red-50'
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Plant Image Analysis</h2>
        <p className="text-sm text-gray-500 mt-1">Upload a plant photo to detect diseases, deficiencies, or health status</p>
      </div>

      {/* Upload Area */}
      {!preview ? (
        <div
          className="card border-2 border-dashed border-gray-300 hover:border-primary-400 transition-colors cursor-pointer text-center py-12"
          onClick={() => fileRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <Camera className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-700">Drop an image here or click to upload</p>
          <p className="text-sm text-gray-400 mt-1">Supports JPG, PNG, WEBP</p>
          <button className="btn-primary mt-4 inline-flex items-center gap-2">
            <Upload className="w-4 h-4" /> Choose Image
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </div>
      ) : (
        <div className="card">
          <div className="relative">
            <img src={preview} alt="Plant preview" className="w-full max-h-72 object-contain rounded-xl bg-gray-50" />
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-600 truncate">{file?.name}</p>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Analyze Plant'}
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="card space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">{result.diagnosis}</h3>
              <p className="text-sm text-gray-500 mt-0.5">Analysis complete</p>
            </div>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${confidenceColor(result.confidence)}`}>
              {Math.round(result.confidence * 100)}% confidence
            </span>
          </div>

          {/* Confidence bar */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Confidence Level</span>
              <span>{Math.round(result.confidence * 100)}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${result.confidence >= 0.85 ? 'bg-green-500' : result.confidence >= 0.7 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${result.confidence * 100}%` }}
              />
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary-600" />
              Recommendations
            </h4>
            <ul className="space-y-2">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="w-5 h-5 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2 text-sm text-amber-800">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>This is a simulated analysis. For critical plant health decisions, consult an agricultural expert.</p>
          </div>
        </div>
      )}
    </div>
  )
}
