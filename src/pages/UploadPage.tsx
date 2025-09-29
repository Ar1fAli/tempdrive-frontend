import React, { useState, useCallback, useEffect } from 'react'
import { useUpload } from '../contexts/UploadManager'
import Dropzone from '../components/Dropzone'
import HandleField from '../components/HandleField'
import PasswordField from '../components/PasswordField'
import FileItem from '../components/FileItem'
import { passwordProof } from '../utils/crypto'
import { validateHandle, validatePassword, isWithinLimit } from '../utils/validation'

const UploadPage: React.FC = () => {
  const { state, addFiles, uploadFile, cancelUpload, retryUpload, removeFile, clearSet } = useUpload()
  const [handle, setHandle] = useState('')
  const [password, setPassword] = useState('')
  const [expiry, setExpiry] = useState('7d')
  const [isUploading, setIsUploading] = useState(false)
  const [handleUrl, setHandleUrl] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  
  const maxFileSize = parseInt(import.meta.env.VITE_MAX_FILE_SIZE_BYTES || '1073741824')
  const minPasswordLength = parseInt(import.meta.env.VITE_PASSWORD_POLICY_MINLEN || '8')
  
  const currentSet = state.uploads.find(set => set.handle === handle)
  
  const handleFilesSelect = useCallback(async (files: File[]) => {
    setErrors([])
    const newErrors: string[] = []
    
    const handleValidation = validateHandle(handle)
    const passwordValidation = validatePassword(password, minPasswordLength)
    
    if (!handleValidation.valid) {
      newErrors.push(handleValidation.error!)
    }
    
    if (!passwordValidation.valid) {
      newErrors.push(passwordValidation.error!)
    }
    
    const oversizedFiles = files.filter(file => !isWithinLimit(file, maxFileSize))
    if (oversizedFiles.length > 0) {
      newErrors.push(
        `${oversizedFiles.length} file(s) exceed the 1 GiB limit: ${oversizedFiles.map(f => f.name).join(', ')}`
      )
    }
    
    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }
    
    try {
      const proof = await passwordProof(handle, password)
      const validFiles = files.filter(file => isWithinLimit(file, maxFileSize))
      addFiles(handle, proof, validFiles, expiry)
      
      const baseUrl = window.location.origin
      setHandleUrl(`${baseUrl}/h/${handle}`)
    } catch (error) {
      setErrors([`Failed to process password: ${error instanceof Error ? error.message : 'Unknown error'}`])
    }
  }, [handle, password, expiry, addFiles, maxFileSize, minPasswordLength])
  
  const handleUploadAll = useCallback(async () => {
    if (!currentSet || isUploading) return
    
    setIsUploading(true)
    try {
      const queuedFiles = currentSet.files.filter(f => f.status === 'queued')
      await Promise.all(
        queuedFiles.map(file => uploadFile(file.id).catch(console.error))
      )
    } finally {
      setIsUploading(false)
    }
  }, [currentSet, isUploading, uploadFile])
  
  const handleClearAll = useCallback(() => {
    if (currentSet) {
      clearSet(handle)
      setHandleUrl('')
      setErrors([])
    }
  }, [currentSet, clearSet, handle])
  
  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }, [])
  
  useEffect(() => {
    if (currentSet && !isUploading) {
      const queuedFiles = currentSet.files.filter(f => f.status === 'queued')
      if (queuedFiles.length > 0) {
        handleUploadAll()
      }
    }
  }, [currentSet?.files.length, handleUploadAll, isUploading])
  
  const hasFiles = currentSet && currentSet.files.length > 0
  const hasCompletedFiles = currentSet?.files.some(f => f.status === 'complete')
  const allFilesComplete = currentSet?.files.every(f => f.status === 'complete' || f.status === 'error' || f.status === 'cancelled')
  
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Share Files Anonymously
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          No accounts required. Just upload, share the link, and provide the password.
        </p>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <HandleField
            value={handle}
            onChange={setHandle}
            disabled={hasFiles}
          />
          
          <PasswordField
            value={password}
            onChange={setPassword}
            disabled={hasFiles}
            minLength={minPasswordLength}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Expiry
            </label>
            <select
              id="expiry"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              disabled={hasFiles}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 disabled:opacity-50"
            >
              <option value="1h">1 Hour</option>
              <option value="24h">24 Hours</option>
              <option value="7d">7 Days</option>
              <option value="30d">30 Days</option>
            </select>
          </div>
        </div>
        
        {errors.length > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <h3 className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">
              Please fix the following errors:
            </h3>
            <ul className="text-sm text-red-600 dark:text-red-400 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}
        
        <Dropzone
          onFilesSelect={handleFilesSelect}
          maxFileSize={maxFileSize}
          disabled={isUploading || !handle || !password}
        />
      </div>
      
      {hasFiles && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upload Queue ({currentSet.files.length} files)
            </h2>
            
            <div className="flex space-x-2">
              {!allFilesComplete && (
                <button
                  onClick={handleUploadAll}
                  disabled={isUploading || currentSet.files.every(f => f.status !== 'queued')}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUploading ? 'Uploading...' : 'Upload All'}
                </button>
              )}
              
              <button
                onClick={handleClearAll}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
          
          <div className="space-y-3">
            {currentSet.files.map((file) => (
              <FileItem
                key={file.id}
                file={file}
                onCancel={() => cancelUpload(file.id)}
                onRetry={() => retryUpload(file.id)}
                onRemove={() => removeFile(file.id)}
              />
            ))}
          </div>
        </div>
      )}
      
      {hasCompletedFiles && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-4">
            Upload Complete!
          </h2>
          
          <div className="space-y-4">
            {handleUrl && (
              <div>
                <label className="block text-sm font-medium text-green-700 dark:text-green-300 mb-2">
                  Handle Access URL:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={handleUrl}
                    readOnly
                    className="flex-1 px-3 py-2 bg-white dark:bg-gray-700 border border-green-300 dark:border-green-600 rounded-lg text-sm"
                  />
                  <button
                    onClick={() => copyToClipboard(handleUrl)}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Share this URL. Recipients will need the password to access files.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default UploadPage