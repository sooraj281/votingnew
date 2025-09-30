import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Bug, RefreshCw, Trash2, Database } from 'lucide-react'
import { useVoting } from '../context/VotingContext'

const DebugPanel = () => {
  const { 
    account, 
    contract, 
    voterInfo, 
    registeredVoters, 
    isOwner,
    loadData,
    clearRegistrationData,
    testFirebase 
  } = useVoting()
  
  const [debugInfo, setDebugInfo] = useState('')

  const runDebugCheck = async () => {
    let info = '=== DEBUG INFORMATION ===\n\n'
    
    info += `Account: ${account || 'Not connected'}\n`
    info += `Contract: ${contract ? 'Connected' : 'Not connected'}\n`
    info += `Is Owner: ${isOwner ? 'Yes' : 'No'}\n`
    info += `Voter Info: ${voterInfo ? 'Loaded' : 'None'}\n`
    info += `Registered Voters: ${registeredVoters.length}\n\n`

    if (voterInfo) {
      info += '--- Current Voter ---\n'
      info += `Name: ${voterInfo.name}\n`
      info += `KYC: ${voterInfo.kycNumber}\n`
      info += `Phone: ${voterInfo.phoneNumber}\n`
      info += `Registered: ${voterInfo.isRegistered}\n`
      info += `Approved: ${voterInfo.isApproved}\n`
      info += `Has Voted: ${voterInfo.hasVoted}\n\n`
    }

    // Check localStorage
    try {
      const voters = JSON.parse(localStorage.getItem('voters') || '[]')
      info += `--- LocalStorage ---\n`
      info += `Total Voters: ${voters.length}\n`
      if (account) {
        const currentVoter = voters.find(v => v.walletAddress?.toLowerCase() === account.toLowerCase())
        info += `Current User in Storage: ${currentVoter ? 'Yes' : 'No'}\n`
      }
      info += '\n'
    } catch (error) {
      info += `LocalStorage Error: ${error.message}\n\n`
    }

    // Check blockchain
    if (contract && account) {
      try {
        const [name, kyc, phone, isRegistered] = await contract.getVoter(account)
        info += '--- Blockchain ---\n'
        info += `Name: ${name}\n`
        info += `KYC: ${kyc}\n`
        info += `Phone: ${phone}\n`
        info += `Is Registered: ${isRegistered}\n`
      } catch (error) {
        info += `Blockchain Error: ${error.message}\n`
      }
    }

    setDebugInfo(info)
    console.log(info)
  }

  return (
    <div className="space-y-6">
      {/* Debug Header */}
      <motion.div 
        className="card bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center space-x-3">
          <div className="bg-purple-100 p-3 rounded-full">
            <Bug className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-purple-800">Debug Panel</h2>
            <p className="text-purple-600">System diagnostics and troubleshooting</p>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <button
            onClick={testFirebase}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
          >
            <Database className="h-4 w-4" />
            <span>Test Firebase</span>
          </button>
          <button
            onClick={clearRegistrationData}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Data</span>
          </button>
          <button
            onClick={loadData}
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reload All</span>
          </button>
          <button
            onClick={runDebugCheck}
            className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg transition-colors"
          >
            <Bug className="h-4 w-4" />
            <span>Run Debug</span>
          </button>
        </div>
      </motion.div>

      {/* System Status */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-xl font-semibold text-gray-800 mb-4">System Status</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Connection Status</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Wallet:</span>
                <span className={account ? 'text-green-600' : 'text-red-600'}>
                  {account ? '✅ Connected' : '❌ Not Connected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Contract:</span>
                <span className={contract ? 'text-green-600' : 'text-red-600'}>
                  {contract ? '✅ Connected' : '❌ Not Connected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Is Owner:</span>
                <span className={isOwner ? 'text-green-600' : 'text-red-600'}>
                  {isOwner ? '✅ Yes' : '❌ No'}
                </span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Data Status</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Current Voter:</span>
                <span className={voterInfo ? 'text-green-600' : 'text-red-600'}>
                  {voterInfo ? '✅ Loaded' : '❌ None'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Voters:</span>
                <span className="font-semibold">{registeredVoters.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Account:</span>
                <span className="font-mono text-xs">
                  {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'None'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Debug Output */}
      {debugInfo && (
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Debug Information</h3>
          <pre className="text-xs bg-gray-50 p-4 rounded border overflow-auto max-h-96 whitespace-pre-wrap">
            {debugInfo}
          </pre>
        </motion.div>
      )}

      {/* Current Voter Info */}
      {voterInfo && (
        <motion.div 
          className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold text-green-800 mb-4">Current Voter Information</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Name:</strong> {voterInfo.name}</p>
              <p><strong>KYC:</strong> {voterInfo.kycNumber}</p>
              <p><strong>Phone:</strong> {voterInfo.phoneNumber}</p>
            </div>
            <div>
              <p><strong>Registered:</strong> {voterInfo.isRegistered ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Approved:</strong> {voterInfo.isApproved ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Has Voted:</strong> {voterInfo.hasVoted ? '✅ Yes' : '❌ No'}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default DebugPanel