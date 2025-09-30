import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, BarChart3, Users, Percent } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'

const Results = () => {
  const { account, candidates, getWinner } = useVoting()
  const [winner, setWinner] = useState(null)

  useEffect(() => {
    const fetchWinner = async () => {
      if (candidates.length > 0) {
        const winnerData = await getWinner()
        setWinner(winnerData)
      }
    }
    fetchWinner()
  }, [candidates, getWinner])

  if (!account) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Please connect your wallet to view results</p>
        </div>
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No voting data available yet</p>
        </div>
      </div>
    )
  }

  const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0)
  const sortedCandidates = [...candidates].sort((a, b) => b.voteCount - a.voteCount)

  return (
    <div className="space-y-6">
      {/* Winner Card */}
      {winner && totalVotes > 0 && (
        <motion.div 
          className="card bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center space-x-4">
            <div className="bg-yellow-100 p-4 rounded-full">
              <Trophy className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-yellow-800 mb-1">Current Leader</h2>
              <h3 className="text-xl font-semibold text-yellow-700">{winner.name}</h3>
              <p className="text-yellow-600">
                {winner.votes} votes ({totalVotes > 0 ? Math.round((winner.votes / totalVotes) * 100) : 0}%)
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Results Overview */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-primary-100 p-3 rounded-full">
            <BarChart3 className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Voting Results</h2>
            <p className="text-gray-600">Real-time vote distribution</p>
          </div>
        </div>

        <div className="space-y-4">
          {sortedCandidates.map((candidate, index) => {
            const percentage = totalVotes > 0 ? (candidate.voteCount / totalVotes) * 100 : 0
            
            return (
              <motion.div
                key={candidate.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                      index === 0 ? 'bg-yellow-500' :
                      index === 1 ? 'bg-gray-400' :
                      index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{candidate.name}</h3>
                      <p className="text-sm text-gray-500">Candidate #{candidate.id + 1}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-800">{candidate.voteCount}</div>
                    <div className="text-sm text-gray-500">{percentage.toFixed(1)}%</div>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <motion.div
                    className={`h-3 rounded-full ${
                      index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                      index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                      index === 2 ? 'bg-gradient-to-r from-amber-400 to-amber-600' : 'bg-gradient-to-r from-gray-300 to-gray-500'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: index * 0.2 }}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>

      {/* Statistics */}
      <motion.div 
        className="grid md:grid-cols-3 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Total Votes</h3>
              <p className="text-2xl font-bold text-blue-900">{totalVotes}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-full">
              <BarChart3 className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-green-800">Candidates</h3>
              <p className="text-2xl font-bold text-green-900">{candidates.length}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <Percent className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-800">Leading Margin</h3>
              <p className="text-2xl font-bold text-purple-900">
                {winner && totalVotes > 0 ? `${Math.round((winner.votes / totalVotes) * 100)}%` : '0%'}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Results