import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, UserPlus, Shield, AlertTriangle, Users } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'
import VoterManagement from './VoterManagement'
import OwnerStatus from './OwnerStatus'

const AdminPanel = () => {
  const { account, isOwner, addCandidate, loading, candidates, checkOwner, ownerCheckComplete } = useVoting()
  const [candidateName, setCandidateName] = useState('')
  const [activeAdminTab, setActiveAdminTab] = useState('candidates')

  const handleAddCandidate = async (e) => {
    e.preventDefault()
    if (candidateName.trim()) {
      await addCandidate(candidateName.trim())
      setCandidateName('')
    }
  }

  if (!account) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <Settings className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Please connect your wallet to access admin panel</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <motion.div 
        className="card bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-100 p-3 rounded-full">
            <Shield className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-indigo-800">Admin Panel</h2>
            <p className="text-indigo-600">Manage voting system settings</p>
          </div>
        </div>
      </motion.div>

      {/* Admin Navigation */}
      <div className="flex justify-center">
        <div className="bg-white rounded-2xl p-2 shadow-lg border border-gray-100">
          <div className="flex space-x-2">
            {[
              { id: 'candidates', label: 'Candidates', icon: UserPlus },
              { id: 'voters', label: 'Voters', icon: Users }
            ].map((tab) => {
              const IconComponent = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveAdminTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                    activeAdminTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Admin Content */}
      {activeAdminTab === 'voters' && <VoterManagement />}
      
      {activeAdminTab === 'candidates' && (
        <>
          {/* Add Candidate Form */}
          <motion.div 
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-green-100 p-3 rounded-full">
            <UserPlus className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-800">Add New Candidate</h3>
            <p className="text-gray-600">Add candidates to the voting ballot</p>
          </div>
        </div>

        <form onSubmit={handleAddCandidate} className="space-y-4">
          <div>
            <label htmlFor="candidateName" className="block text-sm font-medium text-gray-700 mb-2">
              Candidate Name
            </label>
            <input
              type="text"
              id="candidateName"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="Enter candidate name..."
              className="input-field"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !candidateName.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <UserPlus className="h-5 w-5" />
                <span>Add Candidate</span>
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Current Candidates */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Current Candidates</h3>
        
        {candidates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <UserPlus className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No candidates added yet</p>
            <p className="text-sm">Add your first candidate above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {candidates.map((candidate, index) => (
              <motion.div
                key={candidate.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-primary-600">#{candidate.id + 1}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{candidate.name}</h4>
                    <p className="text-sm text-gray-500">Candidate ID: {candidate.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-800">{candidate.voteCount}</div>
                  <div className="text-sm text-gray-500">votes</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Contract Info */}
      <motion.div 
        className="card bg-gradient-to-r from-gray-50 to-slate-50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Contract Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Contract Address:</span>
            <span className="font-mono text-sm bg-gray-100 px-3 py-1 rounded">
              0x107f...53cb
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Candidates:</span>
            <span className="font-semibold">{candidates.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Votes Cast:</span>
            <span className="font-semibold">
              {candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0)}
            </span>
          </div>
        </div>
      </motion.div>
        </>
      )}
    </div>
  )
}

export default AdminPanel