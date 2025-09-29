import React, { useState } from 'react'
import { validatePassword } from '../utils/validation'

interface PasswordFieldProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  minLength?: number
}

const PasswordField: React.FC<PasswordFieldProps> = ({ 
  value, 
  onChange, 
  disabled = false, 
  minLength = 8 
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const validation = validatePassword(value, minLength)

  return (
    <div className="space-y-2">
      <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Password
      </label>
      
      <div className="relative">
        <input
          id="password"
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Enter a strong password"
          className={`
            w-full px-3 py-2 pr-10 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            ${!validation.valid && value
              ? 'border-red-300 dark:border-red-600' 
              : 'border-gray-300 dark:border-gray-600'
            }
            bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        />
        
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          {showPassword ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
        </button>
      </div>
      
      <div className="text-xs text-gray-500 dark:text-gray-400">
        This password will be required to access and download the files.
      </div>
      
      {!validation.valid && value && (
        <div className="text-sm text-red-600 dark:text-red-400">
          {validation.error}
        </div>
      )}
    </div>
  )
}

export default PasswordField