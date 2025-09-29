export interface FileUpload {
  id: string
  file: File
  status: 'queued' | 'uploading' | 'complete' | 'error' | 'cancelled'
  progress: number
  speed: number
  eta: number
  error?: string
  downloadUrl?: string
  fileId?: string
  uploadId?: string
  completedParts?: number[]
}

export interface UploadSet {
  handle: string
  passwordProof: string
  expiry?: string
  files: FileUpload[]
  createdAt: Date
}

export interface HandleInfo {
  handle: string
  available: boolean
}

export interface UploadStrategy {
  name: 'single' | 'multipart'
  maxFileSize: number
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}

export interface FileInfo {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: string
  downloadUrl?: string
}

export interface AuthResponse {
  ok: boolean
  token?: string
  files?: FileInfo[]
}

export interface UploadResponse {
  uploadUrl?: string
  downloadUrl?: string
  fileId?: string
  uploadId?: string
  partSize?: number
}

export interface MultipartPartResponse {
  url: string
  partNumber: number
}

export interface MultipartCompleteResponse {
  downloadUrl: string
  fileId?: string
}