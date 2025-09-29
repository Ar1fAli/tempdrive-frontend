import React, { createContext, useContext, useReducer, useCallback } from 'react'
import { FileUpload, UploadSet } from '../types'

interface UploadState {
  uploads: UploadSet[]
  activeUploads: Map<string, AbortController>
}

type UploadAction =
  | { type: 'ADD_FILES'; payload: { handle: string; passwordProof: string; expiry?: string; files: File[] } }
  | { type: 'UPDATE_FILE'; payload: { fileId: string; updates: Partial<FileUpload> } }
  | { type: 'REMOVE_FILE'; payload: { fileId: string } }
  | { type: 'CLEAR_SET'; payload: { handle: string } }

const initialState: UploadState = {
  uploads: [],
  activeUploads: new Map()
}

function uploadReducer(state: UploadState, action: UploadAction): UploadState {
  switch (action.type) {
    case 'ADD_FILES':
      const { handle, passwordProof, expiry, files } = action.payload
      const fileUploads: FileUpload[] = files.map(file => ({
        id: Date.now().toString(),
        file,
        status: 'queued',
        progress: 0,
        speed: 0,
        eta: 0
      }))
      
      const newSet: UploadSet = {
        handle,
        passwordProof,
        expiry,
        files: fileUploads,
        createdAt: new Date()
      }
      return { ...state, uploads: [...state.uploads, newSet] }
    
    default:
      return state
  }
}

interface UploadContextValue {
  state: UploadState
  addFiles: (handle: string, passwordProof: string, files: File[], expiry?: string) => void
  uploadFile: (fileId: string) => Promise<void>
  cancelUpload: (fileId: string) => void
  retryUpload: (fileId: string) => Promise<void>
  removeFile: (fileId: string) => void
  clearSet: (handle: string) => void
}

const UploadContext = createContext<UploadContextValue | null>(null)

export const useUpload = () => {
  const context = useContext(UploadContext)
  if (!context) {
    throw new Error('useUpload must be used within UploadProvider')
  }
  return context
}

export const UploadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(uploadReducer, initialState)

  const addFiles = useCallback((handle: string, passwordProof: string, files: File[], expiry?: string) => {
    dispatch({ type: 'ADD_FILES', payload: { handle, passwordProof, expiry, files } })
  }, [])

  const uploadFile = useCallback(async (fileId: string) => {
    console.log('Upload file:', fileId)
  }, [])

  const cancelUpload = useCallback((fileId: string) => {
    console.log('Cancel upload:', fileId)
  }, [])

  const retryUpload = useCallback(async (fileId: string) => {
    console.log('Retry upload:', fileId)
  }, [])

  const removeFile = useCallback((fileId: string) => {
    dispatch({ type: 'REMOVE_FILE', payload: { fileId } })
  }, [])

  const clearSet = useCallback((handle: string) => {
    dispatch({ type: 'CLEAR_SET', payload: { handle } })
  }, [])

  const value: UploadContextValue = {
    state,
    addFiles,
    uploadFile,
    cancelUpload,
    retryUpload,
    removeFile,
    clearSet
  }

  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>
}