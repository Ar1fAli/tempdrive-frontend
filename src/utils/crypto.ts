export async function passwordProof(handle: string, password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(`${handle}:${password}`)
  
  try {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = new Uint8Array(hashBuffer)
    const hashBase64 = btoa(String.fromCharCode(...hashArray))
    
    return hashBase64
  } catch (error) {
    console.error('Error generating password proof:', error)
    return btoa(`${handle}:${password}`)
  }
}

export async function enhancedPasswordProof(
  handle: string, 
  password: string, 
  iterations = 100000
): Promise<string> {
  try {
    const encoder = new TextEncoder()
    const salt = encoder.encode(handle)
    const key = encoder.encode(password)
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      'PBKDF2',
      false,
      ['deriveBits']
    )
    
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: iterations,
        hash: 'SHA-256'
      },
      cryptoKey,
      256
    )
    
    const hashArray = new Uint8Array(derivedBits)
    return btoa(String.fromCharCode(...hashArray))
  } catch (error) {
    console.warn('PBKDF2 not available, falling back to simple hash:', error)
    return passwordProof(handle, password)
  }
}