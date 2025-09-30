import React from 'react'
import { motion } from 'framer-motion'
import { Wallet, CheckCircle, AlertCircle } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'

const WalletConnection = () => {
  const { account, connectWallet, loading } = useVoting()

  if (account) {
    return (
      <motion.div 
        className="card mb-8 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-green-800">Wallet Connected</h3>
              <p className="text-sm text-green-600 font-mono">
                {account.slice(0, 6)}...{account.slice(-4)}
              </p>
            </div>
          </div>
          <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium">
            Connected
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div 
      className="card mb-8 text-center bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col items-center space-y-4">
        <div className="bg-blue-100 p-4 rounded-full">
          <Wallet className="h-8 w-8 text-blue-600" />
        </div>
        
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Connect Your Wallet
          </h3>
          <p className="text-gray-600 mb-6 max-w-md">
            Connect your MetaMask wallet to participate in secure, transparent voting on the blockchain.
          </p>
        </div>

        <button
          onClick={connectWallet}
          disabled={loading}
          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Wallet className="h-5 w-5" />
              <span>Connect MetaMask</span>
            </>
          )}
        </button>

        {!window.ethereum && (
          <motion.div 
            className="flex items-center space-x-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-lg border border-amber-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">
              MetaMask not detected. Please install MetaMask to continue.
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export default WalletConnection