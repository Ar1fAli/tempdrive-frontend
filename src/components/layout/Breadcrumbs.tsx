import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Breadcrumbs: React.FC = () => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  if (location.pathname === '/') {
    return null
  }

  const breadcrumbNames: Record<string, string> = {
    upload: 'Upload Files',
    about: 'About Us',
    features: 'Features',
    pricing: 'Pricing',
    contact: 'Contact',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    'how-it-works': 'How It Works',
    h: 'File Access',
    d: 'Download'
  }

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 lg:px-8 py-3">
        <ol className="flex items-center space-x-2 text-sm">
          <li>
            <Link
              to="/"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              Home
            </Link>
          </li>
          {pathnames.map((pathname, index) => {
            const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`
            const isLast = index === pathnames.length - 1
            const displayName = breadcrumbNames[pathname] || pathname

            return (
              <React.Fragment key={pathname}>
                <li className="text-gray-400 dark:text-gray-500">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </li>
                <li>
                  {isLast ? (
                    <span className="text-gray-900 dark:text-gray-100 font-medium capitalize">
                      {displayName}
                    </span>
                  ) : (
                    <Link
                      to={routeTo}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors capitalize"
                    >
                      {displayName}
                    </Link>
                  )}
                </li>
              </React.Fragment>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}

export default Breadcrumbs