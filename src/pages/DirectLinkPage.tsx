import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getFreshDownloadUrl } from '../utils/api'
import { formatFileSize } from '../utils/formatters'

const DirectLinkPage: React.FC = () => {
  const { fileId } = useParams<{ fileId: string }>()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null)

  useEffect(() => {
    // Extract file info from URL parameters if available
    const params = new URLSearchParams(window.location.search)
    const name = params.get('name')
    const size = params.get('size')
    
    if (name && size) {
      setFileInfo({ name, size: parseInt(size) })
    }
  }, [])

  const handleDownload = async () => {
    if (!fileId || downloading) return
    
    setDownloading(true)
    setError(null)
    
    try {
      const response = await getFreshDownloadUrl(fileId)
      
      // Create download link
      const link = document.createElement('a')
      link.href = response.downloadUrl
      if (fileInfo?.name) {
        link.download = fileInfo.name
      }
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed')
    } finally {
      setDownloading(false)
    }
  }

  if (!fileId) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Invalid File Link</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">The file ID in the URL is not valid.</p>
        <Link to="/" className="text-primary-500 hover:text-primary-600">Go Home</Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Download File
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Click the button below to download your file
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8">
        {fileInfo && (
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {fileInfo.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatFileSize(fileInfo.size)}
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="text-center">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center px-8 py-4 bg-primary-500 text-white text-lg font-medium rounded-lg hover:bg-primary-600 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl"
          >
            {downloading ? (
              <>
                <svg className="w-5 h-5 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Downloading...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download File
              </>
            )}
          </button>
        </div>

        <div className="mt-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              <p className="font-medium mb-1">Download Tips:</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>The download will start automatically when you click the button</li>
                <li>If the download doesn't start, check your browser's download settings</li>
                <li>This link will expire according to the uploader's settings</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DirectLinkPage