import React, { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { motion } from 'framer-motion'
import Header from './components/Header'
import WalletConnection from './components/WalletConnection'
import VotingInterface from './components/VotingInterface'
import AdminPanel from './components/AdminPanel'
import Results from './components/Results'
import VoterRegistration from './components/VoterRegistration'

import { VotingProvider } from './context/VotingContextSimple'
import { useVoting } from './context/VotingContextSimple'

const AppContent = () => {
  const { isOwner, ownerCheckComplete } = useVoting()
  const [activeTab, setActiveTab] = useState('register')

  // Create tabs array based on owner status
  const getTabs = () => {
    const baseTabs = [
      { id: 'register', label: 'Register', icon: '📝' },
      { id: 'vote', label: 'Vote', icon: '🗳️' },
      { id: 'results', label: 'Results', icon: '📊' }
    ]

    // Only add admin tab if user is owner
    if (ownerCheckComplete && isOwner) {
      baseTabs.push({ id: 'admin', label: 'Admin', icon: '⚙️' })
    }

    return baseTabs
  }

  // Reset to register tab if admin tab is selected but user is not owner
  React.useEffect(() => {
    if (activeTab === 'admin' && (!isOwner || !ownerCheckComplete)) {
      setActiveTab('register')
    }
  }, [isOwner, ownerCheckComplete, activeTab])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#374151',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            },
          }}
        />
        
        <Header />
        
        <main className="container mx-auto px-4 py-8 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <WalletConnection />
            
            {/* Navigation Tabs */}
            <div className="flex justify-center mb-8">
              <div className="bg-white rounded-2xl p-2 shadow-lg border border-gray-100">
                <div className="flex space-x-2">
                  {getTabs().map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-primary-600 text-white shadow-md'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tab Content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'register' && <VoterRegistration />}
              {activeTab === 'vote' && <VotingInterface />}
              {activeTab === 'results' && <Results />}
              {activeTab === 'admin' && <AdminPanel />}
            </motion.div>
          </motion.div>
        </main>
      </div>
  )
}

function App() {
  return (
    <VotingProvider>
      <AppContent />
    </VotingProvider>
  )
}

export default App