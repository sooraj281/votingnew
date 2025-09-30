import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, CheckCircle, XCircle, Clock, Phone, CreditCard, FileText, Search } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'

const VoterManagement = () => {
  const { registeredVoters, approveVoter, rejectVoter, loading, loadData } = useVoting()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all, pending, approved, rejected

  const filteredVoters = registeredVoters.filter(voter => {
    const matchesSearch = voter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         voter.kycNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         voter.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'pending' && !voter.isApproved) ||
                         (filterStatus === 'approved' && voter.isApproved)
    
    return matchesSearch && matchesFilter
  })

  const getStatusInfo = (voter) => {
    if (voter.isApproved) {
      return {
        status: 'Approved',
        color: 'green',
        icon: CheckCircle,
        bgColor: 'bg-green-50',
        textColor: 'text-green-800',
        borderColor: 'border-green-200'
      }
    } else {
      return {
        status: 'Pending',
        color: 'yellow',
        icon: Clock,
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-200'
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-blue-800">Voter Management</h2>
              <p className="text-blue-600">Review and approve voter registrations</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-800">{registeredVoters.length}</div>
            <div className="text-sm text-blue-600">Total Registered</div>
          </div>
        </div>
      </motion.div>

      {/* Search and Filter */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, KYC number, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved</option>
            </select>
            <button
              onClick={loadData}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
      </motion.div>



      {/* Voters List */}
      {filteredVoters.length === 0 ? (
        <motion.div 
          className="card text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
          <p className="text-gray-500">
            {registeredVoters.length === 0 
              ? 'No voters have registered yet' 
              : 'No voters match your search criteria'
            }
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filteredVoters.map((voter, index) => {
              const statusInfo = getStatusInfo(voter)
              const StatusIcon = statusInfo.icon

              return (
                <motion.div
                  key={voter.address}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`card ${statusInfo.bgColor} ${statusInfo.borderColor}`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    {/* Voter Info */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${statusInfo.bgColor}`}>
                          <StatusIcon className={`h-5 w-5 text-${statusInfo.color}-600`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{voter.name}</h3>
                          <p className={`text-sm ${statusInfo.textColor} font-medium`}>
                            {statusInfo.status}
                          </p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-3 gap-3">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <CreditCard className="h-4 w-4" />
                          <span>KYC: {voter.kycNumber}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{voter.phoneNumber}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <FileText className="h-4 w-4" />
                          <span className="font-mono">
                            {voter.address.slice(0, 6)}...{voter.address.slice(-4)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {!voter.isApproved && (
                      <div className="flex space-x-3">
                        <button
                          onClick={() => approveVoter(voter.address)}
                          disabled={loading}
                          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => rejectVoter(voter.address)}
                          disabled={loading}
                          className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}

                    {voter.isApproved && (
                      <div className="flex items-center space-x-2 text-green-600">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">Approved Voter</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Statistics */}
      <motion.div 
        className="grid md:grid-cols-3 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-green-800">Approved</h3>
              <p className="text-2xl font-bold text-green-900">
                {registeredVoters.filter(v => v.isApproved).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-100 p-3 rounded-full">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-yellow-800">Pending</h3>
              <p className="text-2xl font-bold text-yellow-900">
                {registeredVoters.filter(v => !v.isApproved).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Total</h3>
              <p className="text-2xl font-bold text-blue-900">{registeredVoters.length}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default VoterManagement