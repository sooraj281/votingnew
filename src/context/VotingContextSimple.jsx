import React, { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'

const VotingContext = createContext()

// Contract configuration
const CONTRACT_ADDRESS = '0x4617560f3520d4a5273a93ffcdbc1b4be8362c36'
const HARDCODED_OWNER = '0x8842510B4b551a44908F0Cd219e15a00f1e5F726'

const CONTRACT_ABI = [
  "function addCandidate(string memory _name) public",
  "function vote(uint256 _candidateIndex) public",
  "function getCandidatesCount() public view returns (uint256)",
  "function getCandidate(uint256 _index) public view returns (string memory name, uint256 voteCount)",
  "function getWinner() public view returns (uint256 winnerIndex, string memory winnerName, uint256 winnerVotes)",
  "function hasVoted(address) public view returns (bool)",
  "function owner() public view returns (address)",
  "function registerVoter(string memory _name, string memory _kycNumber, string memory _phoneNumber) public",
  "function approveVoter(address _voterAddress) public",
  "function rejectVoter(address _voterAddress) public",
  "function getVoter(address _voterAddress) public view returns (string memory name, string memory kycNumber, string memory phoneNumber, bool isRegistered, bool isApproved, bool hasVoted)",
  "function getRegisteredVoters() public view returns (address[] memory)",
  "function getRegisteredVotersCount() public view returns (uint256)",
  "function isEligibleToVote(address _voterAddress) public view returns (bool)"
]

// Simple localStorage functions
const saveVoterToLocal = (voterData) => {
  try {
    const existingVoters = JSON.parse(localStorage.getItem('voters') || '[]')
    const updatedVoters = existingVoters.filter(v => v.walletAddress.toLowerCase() !== voterData.walletAddress.toLowerCase())
    updatedVoters.push({
      ...voterData,
      registrationDate: new Date().toISOString()
    })
    localStorage.setItem('voters', JSON.stringify(updatedVoters))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

const getVoterFromLocal = (walletAddress) => {
  try {
    const voters = JSON.parse(localStorage.getItem('voters') || '[]')
    return voters.find(v => v.walletAddress.toLowerCase() === walletAddress.toLowerCase()) || null
  } catch (error) {
    console.error('Error reading from localStorage:', error)
    return null
  }
}

const getAllVotersFromLocal = () => {
  try {
    return JSON.parse(localStorage.getItem('voters') || '[]')
  } catch (error) {
    console.error('Error reading all voters from localStorage:', error)
    return []
  }
}

export const VotingProvider = ({ children }) => {
  const [account, setAccount] = useState('')
  const [contract, setContract] = useState(null)
  const [provider, setProvider] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [hasVoted, setHasVoted] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [ownerCheckComplete, setOwnerCheckComplete] = useState(false)
  const [loading, setLoading] = useState(false)
  const [voterInfo, setVoterInfo] = useState(null)
  const [registeredVoters, setRegisteredVoters] = useState([])
  const [isEligible, setIsEligible] = useState(false)

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        toast.error('Please install MetaMask!')
        return
      }

      setLoading(true)
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

      setAccount(accounts[0])
      setProvider(provider)
      setContract(contract)

      toast.success('Wallet connected successfully!')
    } catch (error) {
      console.error('Error connecting wallet:', error)
      toast.error('Failed to connect wallet')
    } finally {
      setLoading(false)
    }
  }

  // Load data
  const loadData = async () => {
    if (!contract || !account) return

    try {
      setLoading(true)
      setOwnerCheckComplete(false)

      // Check if user is owner
      const isHardcodedOwner = account.toLowerCase() === HARDCODED_OWNER.toLowerCase()
      let isContractOwner = false
      
      try {
        const owner = await contract.owner()
        isContractOwner = owner.toLowerCase() === account.toLowerCase()
      } catch (error) {
        console.log('Could not get contract owner:', error)
      }

      const isOwnerResult = isContractOwner || isHardcodedOwner
      setIsOwner(isOwnerResult)
      setOwnerCheckComplete(true)

      // Get candidates
      const count = await contract.getCandidatesCount()
      const candidatesList = []
      for (let i = 0; i < count; i++) {
        const [name, voteCount] = await contract.getCandidate(i)
        candidatesList.push({
          id: i,
          name,
          voteCount: Number(voteCount)
        })
      }
      setCandidates(candidatesList)

      // Check if user has voted
      const voted = await contract.hasVoted(account)
      setHasVoted(voted)

      // Get voter information
      try {
        const [name, kycNumber, phoneNumber, isRegistered, isApproved, hasVotedFromContract] = await contract.getVoter(account)
        
        if (isRegistered && name) {
          setVoterInfo({
            name,
            kycNumber,
            phoneNumber,
            isRegistered,
            isApproved,
            hasVoted: hasVotedFromContract
          })
          setIsEligible(isApproved && !hasVotedFromContract)
        } else {
          // Check localStorage
          const localVoter = getVoterFromLocal(account)
          if (localVoter) {
            setVoterInfo(localVoter)
            setIsEligible(localVoter.isApproved && !localVoter.hasVoted)
          } else {
            setVoterInfo(null)
            setIsEligible(false)
          }
        }
      } catch (error) {
        // Check localStorage only
        const localVoter = getVoterFromLocal(account)
        if (localVoter) {
          setVoterInfo(localVoter)
          setIsEligible(localVoter.isApproved && !localVoter.hasVoted)
        } else {
          setVoterInfo(null)
          setIsEligible(false)
        }
      }

      // Load registered voters if owner
      if (isOwnerResult) {
        const localVoters = getAllVotersFromLocal()
        setRegisteredVoters(localVoters.map(voter => ({
          address: voter.walletAddress,
          name: voter.name,
          kycNumber: voter.kycNumber,
          phoneNumber: voter.phoneNumber,
          isRegistered: voter.isRegistered,
          isApproved: voter.isApproved,
          hasVoted: voter.hasVoted,
          registrationDate: voter.registrationDate
        })))
      }

    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load voting data')
    } finally {
      setLoading(false)
    }
  }

  // Register voter
  const registerVoter = async (name, kycNumber, phoneNumber) => {
    console.log('=== REGISTER VOTER DEBUG ===')
    console.log('Contract:', contract)
    console.log('Account:', account)
    console.log('Name:', name)
    console.log('KYC:', kycNumber)
    console.log('Phone:', phoneNumber)

    if (!contract) {
      console.log('ERROR: No contract')
      toast.error('Contract not connected. Please refresh and try again.')
      return
    }

    if (!account) {
      console.log('ERROR: No account')
      toast.error('Please connect your wallet first')
      return
    }

    try {
      setLoading(true)
      toast.loading('Registering voter...', { id: 'register-voter' })

      // Check if already registered first
      try {
        const [existingName, , , isRegistered] = await contract.getVoter(account)
        console.log('Existing registration check:', { existingName, isRegistered })
        
        if (isRegistered && existingName && existingName.length > 0) {
          toast.error('You are already registered on the blockchain', { id: 'register-voter' })
          return
        }
      } catch (checkError) {
        console.log('Registration check failed (user not registered):', checkError.message)
      }

      // Create voter data
      const voterData = {
        name,
        kycNumber,
        phoneNumber,
        walletAddress: account,
        isRegistered: true,
        isApproved: false,
        hasVoted: false,
        registrationDate: new Date().toISOString()
      }

      console.log('Saving to localStorage:', voterData)
      // Save to localStorage
      const saved = saveVoterToLocal(voterData)
      console.log('LocalStorage save result:', saved)

      console.log('Calling contract.registerVoter...')
      // Register on blockchain
      const tx = await contract.registerVoter(name, kycNumber, phoneNumber)
      console.log('Transaction sent:', tx.hash)
      
      console.log('Waiting for transaction confirmation...')
      const receipt = await tx.wait()
      console.log('Transaction confirmed:', receipt)

      toast.success('Registration submitted successfully! Awaiting admin approval.', { id: 'register-voter' })
      await loadData()
    } catch (error) {
      console.error('=== REGISTRATION ERROR ===')
      console.error('Error object:', error)
      console.error('Error message:', error.message)
      console.error('Error code:', error.code)
      console.error('Error reason:', error.reason)
      
      if (error.message && error.message.includes('user rejected')) {
        toast.error('Transaction rejected by user', { id: 'register-voter' })
      } else if (error.message && error.message.includes('already registered')) {
        toast.error('You are already registered', { id: 'register-voter' })
      } else if (error.reason) {
        toast.error(`Registration failed: ${error.reason}`, { id: 'register-voter' })
      } else {
        toast.error(`Failed to register voter: ${error.message}`, { id: 'register-voter' })
      }
    } finally {
      setLoading(false)
    }
  }

  // Vote for a candidate
  const vote = async (candidateIndex) => {
    if (!contract || !account) return

    try {
      setLoading(true)
      toast.loading('Processing your vote...', { id: 'vote-tx' })

      const tx = await contract.vote(candidateIndex)
      await tx.wait()

      // Update localStorage
      const localVoter = getVoterFromLocal(account)
      if (localVoter) {
        saveVoterToLocal({
          ...localVoter,
          hasVoted: true,
          votedFor: candidateIndex,
          votingDate: new Date().toISOString()
        })
      }

      toast.success('Vote cast successfully!', { id: 'vote-tx' })
      await loadData()
    } catch (error) {
      console.error('Error voting:', error)
      toast.error('Failed to cast vote', { id: 'vote-tx' })
    } finally {
      setLoading(false)
    }
  }

  // Add candidate (admin only)
  const addCandidate = async (name) => {
    if (!contract || !isOwner) return

    try {
      setLoading(true)
      const tx = await contract.addCandidate(name)
      
      toast.loading('Adding candidate...', { id: 'add-candidate' })
      await tx.wait()
      
      toast.success('Candidate added successfully!', { id: 'add-candidate' })
      await loadData()
    } catch (error) {
      console.error('Error adding candidate:', error)
      toast.error('Failed to add candidate', { id: 'add-candidate' })
    } finally {
      setLoading(false)
    }
  }

  // Approve voter (admin only)
  const approveVoter = async (voterAddress) => {
    if (!contract || !isOwner) return

    try {
      setLoading(true)
      toast.loading('Approving voter...', { id: 'approve-voter' })

      const tx = await contract.approveVoter(voterAddress)
      await tx.wait()

      // Update localStorage
      const localVoter = getVoterFromLocal(voterAddress)
      if (localVoter) {
        saveVoterToLocal({
          ...localVoter,
          isApproved: true,
          approvedBy: account,
          approvalDate: new Date().toISOString()
        })
      }

      toast.success('Voter approved successfully!', { id: 'approve-voter' })
      await loadData()
    } catch (error) {
      console.error('Error approving voter:', error)
      toast.error('Failed to approve voter', { id: 'approve-voter' })
    } finally {
      setLoading(false)
    }
  }

  // Reject voter (admin only)
  const rejectVoter = async (voterAddress) => {
    if (!contract || !isOwner) return

    try {
      setLoading(true)
      toast.loading('Rejecting voter...', { id: 'reject-voter' })

      const tx = await contract.rejectVoter(voterAddress)
      await tx.wait()

      // Update localStorage
      const localVoter = getVoterFromLocal(voterAddress)
      if (localVoter) {
        saveVoterToLocal({
          ...localVoter,
          isApproved: false,
          rejectedBy: account,
          rejectionDate: new Date().toISOString()
        })
      }

      toast.success('Voter rejected successfully!', { id: 'reject-voter' })
      await loadData()
    } catch (error) {
      console.error('Error rejecting voter:', error)
      toast.error('Failed to reject voter', { id: 'reject-voter' })
    } finally {
      setLoading(false)
    }
  }

  // Get winner
  const getWinner = async () => {
    if (!contract) return null

    try {
      const [winnerIndex, winnerName, winnerVotes] = await contract.getWinner()
      return {
        index: Number(winnerIndex),
        name: winnerName,
        votes: Number(winnerVotes)
      }
    } catch (error) {
      console.error('Error getting winner:', error)
      return null
    }
  }

  // Load data when contract or account changes
  useEffect(() => {
    if (contract && account) {
      loadData()
    }
  }, [contract, account])

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          setAccount('')
          setContract(null)
          setProvider(null)
          setIsOwner(false)
          setOwnerCheckComplete(false)
        } else {
          setAccount(accounts[0])
          // Immediate hardcoded owner check
          const isHardcodedOwner = accounts[0].toLowerCase() === HARDCODED_OWNER.toLowerCase()
          if (isHardcodedOwner) {
            setIsOwner(true)
            setOwnerCheckComplete(true)
          }
        }
      })
    }
  }, [])

  // Immediate owner check when account changes
  useEffect(() => {
    if (account) {
      const isHardcodedOwner = account.toLowerCase() === HARDCODED_OWNER.toLowerCase()
      if (isHardcodedOwner) {
        setIsOwner(true)
        setOwnerCheckComplete(true)
      }
    }
  }, [account])

  const value = {
    account,
    contract,
    provider,
    candidates,
    hasVoted,
    isOwner,
    ownerCheckComplete,
    loading,
    voterInfo,
    registeredVoters,
    isEligible,
    connectWallet,
    vote,
    addCandidate,
    registerVoter,
    approveVoter,
    rejectVoter,
    getWinner,
    loadData
  }

  return (
    <VotingContext.Provider value={value}>
      {children}
    </VotingContext.Provider>
  )
}

export const useVoting = () => {
  const context = useContext(VotingContext)
  if (!context) {
    throw new Error('useVoting must be used within a VotingProvider')
  }
  return context
}