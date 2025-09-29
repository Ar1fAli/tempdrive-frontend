import React, { useState, useCallback } from 'react'
import { checkHandleAvailability } from '../utils/api'
import { validateHandle } from '../utils/validation'

interface HandleFieldProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

const HandleField: React.FC<HandleFieldProps> = ({ value, onChange, disabled = false }) => {
  const [isChecking, setIsChecking] = useState(false)
  const [availability, setAvailability] = useState<'available' | 'unavailable' | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    onChange(newValue)
    setAvailability(null)
    
    const validation = validateHandle(newValue)
    setValidationError(validation.error || null)
  }, [onChange])

  const checkAvailability = useCallback(async () => {
    if (!value || validationError || isChecking) return
    
    setIsChecking(true)
    try {
      const result = await checkHandleAvailability(value)
      setAvailability(result.available ? 'available' : 'unavailable')
    } catch (error) {
      console.error('Error checking handle availability:', error)
      setAvailability(null)
    } finally {
      setIsChecking(false)
    }
  }, [value, validationError, isChecking])

  return (
    <div className="space-y-2">
      <label htmlFor="handle" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Handle
      </label>
      
      <div className="flex space-x-2">
        <input
          id="handle"
          type="text"
          value={value}
          onChange={handleChange}
          disabled={disabled}
          placeholder="my-team-share"
          className={`
            flex-1 px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            ${validationError 
              ? 'border-red-300 dark:border-red-600' 
              : 'border-gray-300 dark:border-gray-600'
            }
            bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        />
        
        <button
          type="button"
          onClick={checkAvailability}
          disabled={disabled || !value || !!validationError || isChecking}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isChecking ? 'Checking...' : 'Check'}
        </button>
      </div>
      
      <div className="text-xs text-gray-500 dark:text-gray-400">
        Choose a unique handle (like a username). This and the password protect the files.
      </div>
      
      {validationError && (
        <div className="text-sm text-red-600 dark:text-red-400">
          {validationError}
        </div>
      )}
      
      {availability && (
        <div className={`text-sm ${
          availability === 'available' 
            ? 'text-green-600 dark:text-green-400' 
            : 'text-red-600 dark:text-red-400'
        }`}>
          {availability === 'available' ? 'Handle available.' : 'Handle unavailable. Try another.'}
        </div>
      )}
    </div>
  )
}

export default HandleField