import React from 'react'
import { motion } from 'framer-motion'
import { Vote, Shield, Users } from 'lucide-react'

const Header = () => {
  return (
    <motion.header 
      className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto px-4 py-4 max-w-6xl">
        <div className="flex items-center justify-between">
          <motion.div 
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <div className="bg-gradient-to-br from-primary-500 to-primary-700 p-3 rounded-2xl shadow-lg">
              <Vote className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                VoteChain
              </h1>
              <p className="text-sm text-gray-600">Decentralized Voting Platform</p>
            </div>
          </motion.div>

          <div className="hidden md:flex items-center space-x-8">
            <div className="flex items-center space-x-2 text-gray-600">
              <Shield className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Blockchain Secured</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Users className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium">Transparent Voting</span>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  )
}

export default Header