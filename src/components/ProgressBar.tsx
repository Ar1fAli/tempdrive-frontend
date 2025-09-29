import React from 'react'

interface ProgressBarProps {
  progress: number
  label?: string
  indeterminate?: boolean
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  label, 
  indeterminate = false 
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress))
  
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-sm text-gray-700 dark:text-gray-300 mb-1">
          <span>{label}</span>
          {!indeterminate && (
            <span>{Math.round(clampedProgress)}%</span>
          )}
        </div>
      )}
      
      <div 
        className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : clampedProgress}
      >
        <div 
          className={`h-full transition-all duration-300 ease-out ${
            indeterminate 
              ? 'bg-primary-500 animate-pulse' 
              : 'bg-primary-500'
          }`}
          style={{ 
            width: indeterminate ? '100%' : `${clampedProgress}%`
          }}
        />
      </div>
    </div>
  )
}

export default ProgressBar