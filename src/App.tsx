import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { UploadProvider } from './contexts/UploadManager'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import UploadPage from './pages/UploadPage'
import HandleAccessPage from './pages/HandleAccessPage'
import DirectLinkPage from './pages/DirectLinkPage'
import AboutPage from './pages/AboutPage'
import HowItWorksPage from './pages/HowItWorksPage'
import FeaturesPage from './pages/FeaturesPage'
import PricingPage from './pages/PricingPage'
import ContactPage from './pages/ContactPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <UploadProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/h/:handle" element={<HandleAccessPage />} />
            <Route path="/d/:fileId" element={<DirectLinkPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </Router>
    </UploadProvider>
  )
}

export default App