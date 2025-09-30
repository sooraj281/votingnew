import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Vote, CheckCircle, Users, Clock } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'

const VotingInterface = () => {
  const { account, candidates, hasVoted, vote, loading, voterInfo, isEligible } = useVoting()
  const [selectedCandidate, setSelectedCandidate] = useState(null)

  if (!account) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <Vote className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Please connect your wallet to view voting options</p>
        </div>
      </div>
    )
  }

  // Check if user is registered and approved
  if (!voterInfo || !voterInfo.isRegistered) {
    return (
      <div className="card text-center">
        <div className="text-amber-500 mb-4">
          <Users className="h-12 w-12 mx-auto mb-3" />
          <h3 className="text-xl font-semibold text-amber-800 mb-2">Registration Required</h3>
          <p className="text-amber-600 mb-4">
            You must register as a voter before you can participate in voting.
          </p>
          <p className="text-sm text-amber-500">
            Please go to the "Register" tab to complete your voter registration.
          </p>
        </div>
      </div>
    )
  }

  if (!voterInfo.isApproved) {
    return (
      <div className="card text-center">
        <div className="text-yellow-500 mb-4">
          <Clock className="h-12 w-12 mx-auto mb-3" />
          <h3 className="text-xl font-semibold text-yellow-800 mb-2">Approval Pending</h3>
          <p className="text-yellow-600 mb-4">
            Your voter registration is pending admin approval.
          </p>
          <p className="text-sm text-yellow-500">
            Please wait for the administrator to review and approve your registration.
          </p>
        </div>
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No candidates available yet</p>
          <p className="text-sm">Check back later or contact the administrator</p>
        </div>
      </div>
    )
  }

  const handleVote = async () => {
    if (selectedCandidate !== null) {
      await vote(selectedCandidate)
      setSelectedCandidate(null)
    }
  }

  const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0)

  return (
    <div className="space-y-6">
      {hasVoted ? (
        <motion.div 
          className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-800 mb-2">
            Thank You for Voting!
          </h3>
          <p className="text-green-600">
            Your vote has been recorded on the blockchain and cannot be changed.
          </p>
        </motion.div>
      ) : (
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-primary-100 p-3 rounded-full">
              <Vote className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Cast Your Vote</h2>
              <p className="text-gray-600">Select a candidate and submit your vote</p>
            </div>
          </div>

          <div className="grid gap-4 mb-6">
            <AnimatePresence>
              {candidates.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedCandidate === candidate.id
                      ? 'border-primary-500 bg-primary-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                  onClick={() => setSelectedCandidate(candidate.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full border-2 ${
                        selectedCandidate === candidate.id
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedCandidate === candidate.id && (
                          <div className="w-full h-full rounded-full bg-white scale-50"></div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{candidate.name}</h3>
                        <p className="text-sm text-gray-500">Candidate #{candidate.id + 1}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-800">{candidate.voteCount}</div>
                      <div className="text-sm text-gray-500">votes</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleVote}
              disabled={selectedCandidate === null || loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Vote className="h-5 w-5" />
                  <span>Submit Vote</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}

      {/* Voting Stats */}
      <motion.div 
        className="card bg-gradient-to-r from-gray-50 to-slate-50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gray-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-gray-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Voting Statistics</h3>
              <p className="text-gray-600">Current participation</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-800">{totalVotes}</div>
            <div className="text-sm text-gray-500">Total Votes</div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default VotingInterface