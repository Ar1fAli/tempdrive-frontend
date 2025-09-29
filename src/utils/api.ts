import { 
  ApiResponse, 
  HandleInfo, 
  UploadResponse, 
  MultipartPartResponse, 
  MultipartCompleteResponse, 
  AuthResponse,
  FileInfo 
} from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

async function apiRequest<T = any>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      return {
        success: false,
        error: data.message || `HTTP ${response.status}: ${response.statusText}`
      }
    }
    
    return {
      success: true,
      data
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error'
    }
  }
}

export async function checkHandleAvailability(handle: string): Promise<HandleInfo> {
  const response = await apiRequest<HandleInfo>('/handles/check', {
    method: 'POST',
    body: JSON.stringify({ handle })
  })
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to check handle availability')
  }
  
  return response.data!
}

export async function createSingleUpload(
  name: string,
  size: number,
  contentType: string,
  handle: string,
  passwordProof: string,
  expiry?: string
): Promise<UploadResponse> {
  const response = await apiRequest<UploadResponse>('/uploads/create', {
    method: 'POST',
    body: JSON.stringify({
      name,
      size,
      contentType,
      handle,
      passwordProof,
      expiry
    })
  })
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to create upload')
  }
  
  return response.data!
}

export async function createMultipartUpload(
  name: string,
  size: number,
  contentType: string,
  handle: string,
  passwordProof: string,
  expiry?: string
): Promise<UploadResponse> {
  const response = await apiRequest<UploadResponse>('/uploads/multipart/create', {
    method: 'POST',
    body: JSON.stringify({
      name,
      size,
      contentType,
      handle,
      passwordProof,
      expiry
    })
  })
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to create multipart upload')
  }
  
  return response.data!
}

export async function getMultipartPartUrl(
  uploadId: string,
  partNumber: number
): Promise<MultipartPartResponse> {
  const response = await apiRequest<MultipartPartResponse>(
    `/uploads/multipart/part?uploadId=${uploadId}&partNumber=${partNumber}`
  )
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to get part upload URL')
  }
  
  return response.data!
}

export async function completeMultipartUpload(
  uploadId: string,
  parts: Array<{ partNumber: number; etag: string }>
): Promise<MultipartCompleteResponse> {
  const response = await apiRequest<MultipartCompleteResponse>('/uploads/multipart/complete', {
    method: 'POST',
    body: JSON.stringify({ uploadId, parts })
  })
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to complete multipart upload')
  }
  
  return response.data!
}

export async function authorizeAccess(
  handleOrFileId: string,
  passwordProof: string
): Promise<AuthResponse> {
  const response = await apiRequest<AuthResponse>('/access/authorize', {
    method: 'POST',
    body: JSON.stringify({ handleOrFileId, passwordProof })
  })
  
  if (!response.success) {
    throw new Error(response.error || 'Authorization failed')
  }
  
  return response.data!
}

export async function getFreshDownloadUrl(
  fileId: string,
  token?: string,
  passwordProof?: string
): Promise<{ downloadUrl: string }> {
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (passwordProof) headers['X-Password-Proof'] = passwordProof
  
  const response = await apiRequest<{ downloadUrl: string }>(
    `/downloads/fresh?fileId=${fileId}`,
    { headers }
  )
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to get download URL')
  }
  
  return response.data!
}

export function uploadFileToUrl(
  url: string,
  file: File,
  onProgress: (percent: number, speedBps: number, eta: number) => void,
  signal: AbortSignal
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    
    let lastLoaded = 0
    let lastTime = performance.now()
    
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const now = performance.now()
        const deltaBytes = e.loaded - lastLoaded
        const deltaMs = now - lastTime
        const speedBps = deltaMs > 0 ? (deltaBytes * 1000) / deltaMs : 0
        const percent = Math.round((e.loaded / e.total) * 100)
        const remainingBytes = e.total - e.loaded
        const eta = speedBps > 0 ? remainingBytes / speedBps : 0
        
        onProgress(percent, speedBps, eta)
        lastLoaded = e.loaded
        lastTime = now
      }
    }
    
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve()
      } else {
        reject(new Error(`HTTP ${xhr.status}`))
      }
    }
    
    xhr.onerror = () => reject(new Error('Network error'))
    xhr.onabort = () => reject(new Error('Aborted'))
    
    const onAbort = () => xhr.abort()
    signal.addEventListener('abort', onAbort, { once: true })
    
    xhr.send(file)
  })
}

export async function uploadSingleFile(
  file: File,
  handle: string,
  passwordProof: string,
  expiry: string | undefined,
  onProgress: (percent: number, speedBps: number, eta: number) => void,
  signal: AbortSignal
): Promise<{ downloadUrl: string; fileId: string }> {
  const uploadInfo = await createSingleUpload(
    file.name,
    file.size,
    file.type || 'application/octet-stream',
    handle,
    passwordProof,
    expiry
  )
  
  if (!uploadInfo.uploadUrl) {
    throw new Error('No upload URL received')
  }
  
  await uploadFileToUrl(uploadInfo.uploadUrl, file, onProgress, signal)
  
  return {
    downloadUrl: uploadInfo.downloadUrl || '',
    fileId: uploadInfo.fileId || ''
  }
}

export async function uploadMultipartFile(
  file: File,
  handle: string,
  passwordProof: string,
  expiry: string | undefined,
  onProgress: (percent: number, speedBps: number, eta: number) => void,
  signal: AbortSignal
): Promise<{ downloadUrl: string; fileId: string }> {
  const uploadInfo = await createMultipartUpload(
    file.name,
    file.size,
    file.type || 'application/octet-stream',
    handle,
    passwordProof,
    expiry
  )
  
  if (!uploadInfo.uploadId || !uploadInfo.partSize) {
    throw new Error('Invalid multipart upload response')
  }
  
  const partSize = uploadInfo.partSize
  const totalParts = Math.ceil(file.size / partSize)
  const parts: Array<{ partNumber: number; etag: string }> = []
  let uploadedBytes = 0
  const startTime = performance.now()
  
  for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
    if (signal.aborted) {
      throw new Error('Aborted')
    }
    
    const start = (partNumber - 1) * partSize
    const end = Math.min(start + partSize, file.size)
    const chunk = file.slice(start, end)
    
    const partInfo = await getMultipartPartUrl(uploadInfo.uploadId, partNumber)
    
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('PUT', partInfo.url)
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
      
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const partUploadedBytes = uploadedBytes + e.loaded
          const percent = Math.round((partUploadedBytes / file.size) * 100)
          const now = performance.now()
          const elapsedMs = now - startTime
          const speedBps = elapsedMs > 0 ? (partUploadedBytes * 1000) / elapsedMs : 0
          const remainingBytes = file.size - partUploadedBytes
          const eta = speedBps > 0 ? remainingBytes / speedBps : 0
          
          onProgress(percent, speedBps, eta)
        }
      }
      
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const etag = xhr.getResponseHeader('ETag') || `"part-${partNumber}"`
          parts.push({ partNumber, etag: etag.replace(/"/g, '') })
          uploadedBytes += chunk.size
          resolve()
        } else {
          reject(new Error(`HTTP ${xhr.status}`))
        }
      }
      
      xhr.onerror = () => reject(new Error('Network error'))
      xhr.onabort = () => reject(new Error('Aborted'))
      
      const onAbort = () => xhr.abort()
      signal.addEventListener('abort', onAbort, { once: true })
      
      xhr.send(chunk)
    })
  }
  
  const result = await completeMultipartUpload(uploadInfo.uploadId, parts)
  
  return {
    downloadUrl: result.downloadUrl,
    fileId: uploadInfo.fileId || ''
  }
}