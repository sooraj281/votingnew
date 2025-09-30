import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield, User, RefreshCw } from 'lucide-react'
import { useVoting } from '../context/VotingContext'

const OwnerStatus = () => {
  const { account, contract, isOwner, checkOwner, ownerCheckComplete } = useVoting()
  const [contractOwner, setContractOwner] = useState('')
  const [checking, setChecking] = useState(false)

  const getContractOwner = async () => {
    if (!contract) return
    
    try {
      const owner = await contract.owner()
      setContractOwner(owner)
    } catch (error) {
      console.error('Error getting contract owner:', error)
    }
  }

  const handleRefreshCheck = async () => {
    setChecking(true)
    await checkOwner()
    await getContractOwner()
    setChecking(false)
  }

  useEffect(() => {
    if (contract) {
      getContractOwner()
    }
  }, [contract])

  if (!account) return null

  return (
    <motion.div 
      className="card bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-full ${isOwner ? 'bg-green-100' : 'bg-gray-100'}`}>
            {isOwner ? (
              <Shield className="h-6 w-6 text-green-600" />
            ) : (
              <User className="h-6 w-6 text-gray-600" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Admin Status</h3>
            <p className={`text-sm ${isOwner ? 'text-green-600' : 'text-gray-600'}`}>
              {ownerCheckComplete ? (isOwner ? 'Contract Owner' : 'Regular User') : 'Checking...'}
            </p>
          </div>
        </div>
        <button
          onClick={handleRefreshCheck}
          disabled={checking}
          className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>
      
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Your Address:</span>
          <span className="font-mono text-gray-800">
            {account.slice(0, 6)}...{account.slice(-4)}
          </span>
        </div>
        {contractOwner && (
          <div className="flex justify-between">
            <span className="text-gray-600">Contract Owner:</span>
            <span className="font-mono text-gray-800">
              {contractOwner.slice(0, 6)}...{contractOwner.slice(-4)}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-600">Match:</span>
          <span className={`font-medium ${isOwner ? 'text-green-600' : 'text-red-600'}`}>
            {ownerCheckComplete ? (isOwner ? 'Yes' : 'No') : 'Checking...'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

export default OwnerStatus