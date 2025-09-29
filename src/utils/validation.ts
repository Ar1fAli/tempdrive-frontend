export function isWithinLimit(file: File, maxBytes: number): boolean {
  return file.size <= maxBytes
}

export function validateHandle(handle: string): { valid: boolean; error?: string } {
  if (!handle) {
    return { valid: false, error: 'Handle is required' }
  }
  
  const regex = new RegExp(import.meta.env.VITE_HANDLE_REGEX || '^[a-zA-Z0-9_\.\-]{3,32}$')
  if (!regex.test(handle)) {
    return { 
      valid: false, 
      error: 'Handle must be 3-32 characters with only letters, numbers, dots, dashes, and underscores' 
    }
  }
  
  return { valid: true }
}

export function validatePassword(password: string, minLength = 8): { valid: boolean; error?: string } {
  if (!password) {
    return { valid: false, error: 'Password is required' }
  }
  
  if (password.length < minLength) {
    return { valid: false, error: `Password must be at least ${minLength} characters` }
  }
  
  return { valid: true }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}