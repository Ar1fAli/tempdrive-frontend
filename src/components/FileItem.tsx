import React from 'react'
import { FileUpload } from '../types'
import ProgressBar from './ProgressBar'
import { formatFileSize, formatSpeed, formatETA } from '../utils/formatters'

interface FileItemProps {
  file: FileUpload
  onCancel: () => void
  onRetry: () => void
  onRemove: () => void
}

const FileItem: React.FC<FileItemProps> = ({ file, onCancel, onRetry, onRemove }) => {
  const getStatusColor = () => {
    switch (file.status) {
      case 'complete': return 'text-green-600 dark:text-green-400'
      case 'error': return 'text-red-600 dark:text-red-400'
      case 'uploading': return 'text-blue-600 dark:text-blue-400'
      case 'cancelled': return 'text-gray-500 dark:text-gray-400'
      default: return 'text-gray-600 dark:text-gray-300'
    }
  }

  const getStatusText = () => {
    switch (file.status) {
      case 'queued': return 'Queued'
      case 'uploading': return 'Uploading'
      case 'complete': return 'Complete'
      case 'error': return 'Error'
      case 'cancelled': return 'Cancelled'
      default: return 'Unknown'
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {file.file.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatFileSize(file.file.size)} • {file.file.type || 'Unknown type'}
          </p>
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <span className={`text-xs font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
          
          {file.status === 'uploading' && (
            <button
              onClick={onCancel}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          
          {file.status === 'error' && (
            <button
              onClick={onRetry}
              className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}
          
          {(file.status === 'queued' || file.status === 'cancelled' || file.status === 'error') && (
            <button
              onClick={onRemove}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
      
      {file.status === 'uploading' && (
        <div className="space-y-2">
          <ProgressBar
            progress={file.progress}
            label={`${file.progress}% complete`}
          />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{formatSpeed(file.speed)}</span>
            <span>ETA: {formatETA(file.eta)}</span>
          </div>
        </div>
      )}
      
      {file.status === 'error' && file.error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded">
          {file.error}
        </div>
      )}
      
      {file.status === 'complete' && file.downloadUrl && (
        <div className="space-y-2">
          <div className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded">
            Upload complete! This link requires the password to open.
          </div>
          <div className="flex space-x-2">
            <input
              type="text"
              value={file.downloadUrl}
              readOnly
              className="flex-1 px-2 py-1 text-xs bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded"
            />
            <button
              onClick={() => copyToClipboard(file.downloadUrl!)}
              className="px-2 py-1 text-xs bg-primary-500 text-white rounded hover:bg-primary-600 transition-colors"
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FileItem