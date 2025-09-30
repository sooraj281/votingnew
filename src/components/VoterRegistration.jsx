import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { UserCheck, FileText, Phone, CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react'
import { useVoting } from '../context/VotingContextSimple'

const VoterRegistration = () => {
  const { account, voterInfo, registerVoter, loading } = useVoting()
  const [formData, setFormData] = useState({
    name: '',
    kycNumber: '',
    phoneNumber: ''
  })

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim()) {
      toast.error('Please enter your full name')
      return
    }
    if (!formData.kycNumber.trim()) {
      toast.error('Please enter your KYC number')
      return
    }
    if (!formData.phoneNumber.trim()) {
      toast.error('Please enter your phone number')
      return
    }

    console.log('Submitting registration:', {
      name: formData.name,
      kycNumber: formData.kycNumber,
      phoneNumber: formData.phoneNumber,
      account
    })

    try {
      await registerVoter(formData.name.trim(), formData.kycNumber.trim(), formData.phoneNumber.trim())
      // Clear form on success
      setFormData({ name: '', kycNumber: '', phoneNumber: '' })
    } catch (error) {
      console.error('Registration submission error:', error)
    }
  }

  if (!account) {
    return (
      <div className="card text-center">
        <div className="text-gray-500 mb-4">
          <UserCheck className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Please connect your wallet to register as a voter</p>
        </div>
      </div>
    )
  }

  // Show registration status if user is already registered
  if (voterInfo && voterInfo.isRegistered) {
    return (
      <div className="space-y-6">
        {/* Registration Status */}
        <motion.div
          className={`card ${voterInfo.isApproved
            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
            : 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200'
            }`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center space-x-4">
            <div className={`p-4 rounded-full ${voterInfo.isApproved ? 'bg-green-100' : 'bg-yellow-100'
              }`}>
              {voterInfo.isApproved ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <Clock className="h-8 w-8 text-yellow-600" />
              )}
            </div>
            <div className="flex-1">
              <h2 className={`text-2xl font-bold mb-1 ${voterInfo.isApproved ? 'text-green-800' : 'text-yellow-800'
                }`}>
                {voterInfo.isApproved ? 'Registration Approved' : 'Registration Pending'}
              </h2>
              <p className={`${voterInfo.isApproved ? 'text-green-600' : 'text-yellow-600'
                }`}>
                {voterInfo.isApproved
                  ? 'You are eligible to vote in the election'
                  : 'Your registration is awaiting admin approval'
                }
              </p>
            </div>
          </div>
        </motion.div>

        {/* Voter Information */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Your Registration Details</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <FileText className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="font-medium text-gray-800">{voterInfo.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <CreditCard className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">KYC Number</p>
                <p className="font-medium text-gray-800">{voterInfo.kycNumber}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">Phone Number</p>
                <p className="font-medium text-gray-800">{voterInfo.phoneNumber}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  // Show registration form
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-primary-100 p-3 rounded-full">
          <UserCheck className="h-6 w-6 text-primary-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Voter Registration</h2>
          <p className="text-gray-600">Complete your KYC to participate in voting</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="h-4 w-4 inline mr-2" />
            Full Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your full legal name"
            className="input-field"
            required
          />
        </div>

        <div>
          <label htmlFor="kycNumber" className="block text-sm font-medium text-gray-700 mb-2">
            <CreditCard className="h-4 w-4 inline mr-2" />
            KYC Number *
          </label>
          <input
            type="text"
            id="kycNumber"
            name="kycNumber"
            value={formData.kycNumber}
            onChange={handleInputChange}
            placeholder="Enter your KYC/ID number"
            className="input-field"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter your government-issued ID number (Passport, National ID, etc.)
          </p>
        </div>

        <div>
          <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
            <Phone className="h-4 w-4 inline mr-2" />
            Phone Number *
          </label>
          <input
            type="tel"
            id="phoneNumber"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            placeholder="Enter your phone number"
            className="input-field"
            required
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Important Information</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Your registration will be reviewed by the admin</li>
            <li>• You can only vote after your registration is approved</li>
            <li>• All information must be accurate and verifiable</li>
            <li>• Your wallet address: {account.slice(0, 6)}...{account.slice(-4)}</li>
          </ul>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => {
                console.log('=== CONNECTION TEST ===')
                console.log('Account:', account)
                console.log('Form data:', formData)
              }}
              className="text-xs bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded transition-colors"
            >
              Test Connection (Check Console)
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !formData.name || !formData.kycNumber || !formData.phoneNumber}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Submitting Registration...</span>
            </>
          ) : (
            <>
              <UserCheck className="h-5 w-5" />
              <span>Submit Registration</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  )
}

export default VoterRegistration