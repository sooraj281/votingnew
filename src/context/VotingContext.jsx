import React, { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'
import { 
  saveVoterToFirebase, 
  getVoterFromFirebase, 
  getAllVotersFromFirebase,
  updateVoterApprovalInFirebase,
  updateVoterVotingStatusInFirebase 
} from '../firebase/voterService'

// Fallback local storage functions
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

const VotingContext = createContext()

// Your contract address and ABI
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
  "function isEligibleToVote(address _voterAddress) public view returns (bool)",
  "event VoteCast(address indexed voter, uint256 candidateIndex)",
  "event VoterRegistered(address indexed voter, string name, string kycNumber)",
  "event VoterApproved(address indexed voter)",
  "event VoterRejected(address indexed voter)"
]

export const VotingProvider = ({ children }) => {
  const [account, setAccount] = useState('')
  const [contract, setContract] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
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
      setSigner(signer)
      setContract(contract)

      toast.success('Wallet connected successfully!')
    } catch (error) {
      console.error('Error connecting wallet:', error)
      toast.error('Failed to connect wallet')
    } finally {
      setLoading(false)
    }
  }

  // Load candidates and user data
  const loadData = async () => {
    if (!contract || !account) return

    try {
      setLoading(true)
      setOwnerCheckComplete(false)

      // Check if user is owner FIRST
      const owner = await contract.owner()
      const isContractOwner = owner.toLowerCase() === account.toLowerCase()
      const isHardcodedOwner = account.toLowerCase() === HARDCODED_OWNER.toLowerCase()
      const isOwnerResult = isContractOwner || isHardcodedOwner

      console.log('=== OWNER CHECK ===')
      console.log('Contract owner:', owner)
      console.log('Hardcoded owner:', HARDCODED_OWNER)
      console.log('Current account:', account)
      console.log('Is contract owner:', isContractOwner)
      console.log('Is hardcoded owner:', isHardcodedOwner)
      console.log('Final is owner:', isOwnerResult)

      setIsOwner(isOwnerResult)
      setOwnerCheckComplete(true)

      // Get candidates count
      const count = await contract.getCandidatesCount()
      const candidatesList = []

      // Get all candidates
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

      // Get voter information from both blockchain and Firebase
      try {
        // Try blockchain first
        const [name, kycNumber, phoneNumber, isRegistered, isApproved, hasVotedFromContract] = await contract.getVoter(account)
        
        // Also get from Firebase/local storage for additional details
        let additionalVoter
        try {
          additionalVoter = await getVoterFromFirebase(account)
        } catch (firebaseError) {
          additionalVoter = getVoterFromLocal(account)
        }
        
        setVoterInfo({
          name,
          kycNumber,
          phoneNumber,
          isRegistered,
          isApproved,
          hasVoted: hasVotedFromContract,
          // Additional Firebase/local storage data
          registrationDate: additionalVoter?.registrationDate,
          approvalDate: additionalVoter?.approvalDate,
          votingDate: additionalVoter?.votingDate,
          blockchainRegistered: additionalVoter?.blockchainRegistered || false
        })

        // Check if eligible to vote
        const eligible = await contract.isEligibleToVote(account)
        setIsEligible(eligible)
      } catch (error) {
        // If blockchain fails, try Firebase/local storage only
        let fallbackVoter
        try {
          fallbackVoter = await getVoterFromFirebase(account)
        } catch (firebaseError) {
          fallbackVoter = getVoterFromLocal(account)
        }

        if (fallbackVoter) {
          setVoterInfo({
            name: fallbackVoter.name,
            kycNumber: fallbackVoter.kycNumber,
            phoneNumber: fallbackVoter.phoneNumber,
            isRegistered: fallbackVoter.isRegistered,
            isApproved: fallbackVoter.isApproved,
            hasVoted: fallbackVoter.hasVoted,
            registrationDate: fallbackVoter.registrationDate,
            approvalDate: fallbackVoter.approvalDate,
            votingDate: fallbackVoter.votingDate,
            blockchainRegistered: fallbackVoter.blockchainRegistered || false
          })
          setIsEligible(fallbackVoter.isApproved && !fallbackVoter.hasVoted)
        } else {
          setVoterInfo(null)
          setIsEligible(false)
        }
      }

      // Load registered voters if owner
      if (isOwnerResult) {
        try {
          // Load from Firebase/local storage for comprehensive data
          let allVoters
          try {
            allVoters = await getAllVotersFromFirebase()
          } catch (firebaseError) {
            console.error('Firebase load failed, using localStorage:', firebaseError)
            allVoters = getAllVotersFromLocal()
          }
          
          // Also try to get blockchain data for verification
          try {
            const voterAddresses = await contract.getRegisteredVoters()
            const blockchainVoters = new Map()
            
            for (const address of voterAddresses) {
              const [name, kycNumber, phoneNumber, isRegistered, isApproved, hasVotedFromContract] = await contract.getVoter(address)
              blockchainVoters.set(address.toLowerCase(), {
                name,
                kycNumber,
                phoneNumber,
                isRegistered,
                isApproved,
                hasVoted: hasVotedFromContract
              })
            }

            // Merge Firebase/local storage and blockchain data
            const mergedVoters = allVoters.map(voter => {
              const blockchainData = blockchainVoters.get(voter.walletAddress.toLowerCase())
              return {
                address: voter.walletAddress,
                name: blockchainData?.name || voter.name,
                kycNumber: blockchainData?.kycNumber || voter.kycNumber,
                phoneNumber: blockchainData?.phoneNumber || voter.phoneNumber,
                isRegistered: blockchainData?.isRegistered || voter.isRegistered,
                isApproved: blockchainData?.isApproved || voter.isApproved,
                hasVoted: blockchainData?.hasVoted || voter.hasVoted,
                // Firebase/local storage-only data
                registrationDate: voter.registrationDate,
                approvalDate: voter.approvalDate,
                votingDate: voter.votingDate,
                blockchainRegistered: voter.blockchainRegistered || false
              }
            })

            setRegisteredVoters(mergedVoters)
          } catch (blockchainError) {
            console.error('Error loading from blockchain, using Firebase/localStorage only:', blockchainError)
            // Use Firebase/local storage data only
            const votersData = allVoters.map(voter => ({
              address: voter.walletAddress,
              name: voter.name,
              kycNumber: voter.kycNumber,
              phoneNumber: voter.phoneNumber,
              isRegistered: voter.isRegistered,
              isApproved: voter.isApproved,
              hasVoted: voter.hasVoted,
              registrationDate: voter.registrationDate,
              approvalDate: voter.approvalDate,
              votingDate: voter.votingDate,
              blockchainRegistered: voter.blockchainRegistered || false
            }))
            setRegisteredVoters(votersData)
          }
        } catch (error) {
          console.error('Error loading registered voters:', error)
        }
      }

    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load voting data')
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

      // Cast vote on blockchain
      const tx = await contract.vote(candidateIndex)
      await tx.wait()

      // Update Firebase/local storage
      try {
        await updateVoterVotingStatusInFirebase(account, true, candidateIndex)
      } catch (firebaseError) {
        console.error('Firebase update failed, using localStorage:', firebaseError)
        const localVoter = getVoterFromLocal(account)
        if (localVoter) {
          saveVoterToLocal({
            ...localVoter,
            hasVoted: true,
            votedFor: candidateIndex,
            votingDate: new Date().toISOString()
          })
        }
      }

      toast.success('Vote cast successfully!', { id: 'vote-tx' })
      await loadData() // Refresh data
    } catch (error) {
      console.error('Error voting:', error)
      toast.error('Failed to cast vote', { id: 'vote-tx' })
    } finally {
      setLoading(false)
    }
  }

  // Add a new candidate (admin only)
  const addCandidate = async (name) => {
    if (!contract || !isOwner) return

    try {
      setLoading(true)
      const tx = await contract.addCandidate(name)

      toast.loading('Adding candidate...', { id: 'add-candidate' })
      await tx.wait()

      toast.success('Candidate added successfully!', { id: 'add-candidate' })
      await loadData() // Refresh data
    } catch (error) {
      console.error('Error adding candidate:', error)
      toast.error('Failed to add candidate', { id: 'add-candidate' })
    } finally {
      setLoading(false)
    }
  }

  // Register voter
  const registerVoter = async (name, kycNumber, phoneNumber) => {
    if (!contract || !account) {
      toast.error('Please connect your wallet first')
      return
    }

    try {
      setLoading(true)
      toast.loading('Checking registration status...', { id: 'register-voter' })

      // Check if already registered in blockchain
      let blockchainRegistered = false
      try {
        const [existingName, existingKyc, existingPhone, isRegistered] = await contract.getVoter(account)
        console.log('Blockchain check result:', { existingName, existingKyc, existingPhone, isRegistered })
        
        if (isRegistered && existingName && existingName.length > 0) {
          console.log('User already registered on blockchain')
          toast.error('You are already registered on blockchain', { id: 'register-voter' })
          return
        }
        blockchainRegistered = isRegistered
      } catch (error) {
        // User not registered yet, continue with registration
        console.log('Blockchain check failed (user not registered):', error.message)
        blockchainRegistered = false
      }

      // Check Firebase/local storage
      let existingVoter
      try {
        existingVoter = await getVoterFromFirebase(account)
        console.log('Firebase check result:', existingVoter)
      } catch (error) {
        console.log('Firebase check failed, trying localStorage:', error.message)
        existingVoter = getVoterFromLocal(account)
        console.log('LocalStorage check result:', existingVoter)
      }

      if (existingVoter && existingVoter.isRegistered && existingVoter.name && existingVoter.name.length > 0) {
        console.log('User already registered in database')
        toast.error('You are already registered in database', { id: 'register-voter' })
        return
      }

      toast.loading('Registering voter...', { id: 'register-voter' })

      // Create voter data
      const voterData = {
        name,
        kycNumber,
        phoneNumber,
        walletAddress: account,
        isRegistered: true,
        isApproved: false,
        hasVoted: false,
        blockchainRegistered: false
      }

      // Save to Firebase first, fallback to localStorage
      try {
        await saveVoterToFirebase(voterData)
        console.log('Voter saved to Firebase successfully')
      } catch (firebaseError) {
        console.error('Firebase save failed, using localStorage:', firebaseError)
        saveVoterToLocal(voterData)
        console.log('Voter saved to local storage successfully')
      }

      // Then register on blockchain
      const tx = await contract.registerVoter(name, kycNumber, phoneNumber)
      console.log('Blockchain transaction sent:', tx.hash)
      
      await tx.wait()
      console.log('Blockchain transaction confirmed')

      // Update storage to mark blockchain registration as complete
      const updatedVoterData = {
        ...voterData,
        blockchainRegistered: true,
        transactionHash: tx.hash
      }

      try {
        await saveVoterToFirebase(updatedVoterData)
      } catch (firebaseError) {
        saveVoterToLocal(updatedVoterData)
      }

      toast.success('Registration submitted successfully! Awaiting admin approval.', { id: 'register-voter' })
      await loadData() // Refresh data
    } catch (error) {
      console.error('Error registering voter:', error)
      
      if (error.message && error.message.includes('user rejected')) {
        toast.error('Transaction rejected by user', { id: 'register-voter' })
      } else if (error.message && error.message.includes('already registered')) {
        toast.error('You are already registered', { id: 'register-voter' })
      } else if (error.code === 'CALL_EXCEPTION') {
        toast.error('Registration failed. You may already be registered.', { id: 'register-voter' })
      } else {
        toast.error('Failed to register voter. Please try again.', { id: 'register-voter' })
      }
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

      // Approve on blockchain
      const tx = await contract.approveVoter(voterAddress)
      await tx.wait()

      // Update Firebase/local storage
      try {
        await updateVoterApprovalInFirebase(voterAddress, true, account)
      } catch (firebaseError) {
        console.error('Firebase update failed, using localStorage:', firebaseError)
        const localVoter = getVoterFromLocal(voterAddress)
        if (localVoter) {
          saveVoterToLocal({
            ...localVoter,
            isApproved: true,
            approvedBy: account,
            approvalDate: new Date().toISOString()
          })
        }
      }

      toast.success('Voter approved successfully!', { id: 'approve-voter' })
      await loadData() // Refresh data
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

      // Reject on blockchain
      const tx = await contract.rejectVoter(voterAddress)
      await tx.wait()

      // Update Firebase/local storage
      try {
        await updateVoterApprovalInFirebase(voterAddress, false, account)
      } catch (firebaseError) {
        console.error('Firebase update failed, using localStorage:', firebaseError)
        const localVoter = getVoterFromLocal(voterAddress)
        if (localVoter) {
          saveVoterToLocal({
            ...localVoter,
            isApproved: false,
            rejectedBy: account,
            rejectionDate: new Date().toISOString()
          })
        }
      }

      toast.success('Voter rejected successfully!', { id: 'reject-voter' })
      await loadData() // Refresh data
    } catch (error) {
      console.error('Error rejecting voter:', error)
      toast.error('Failed to reject voter', { id: 'reject-voter' })
    } finally {
      setLoading(false)
    }
  }

  // Clear registration data for debugging
  const clearRegistrationData = () => {
    try {
      // Clear localStorage
      localStorage.removeItem('voters')
      console.log('LocalStorage cleared')
      
      // Reset voter info
      setVoterInfo(null)
      setIsEligible(false)
      
      toast.success('Registration data cleared! You can now register again.')
      
      // Reload data
      loadData()
    } catch (error) {
      console.error('Error clearing data:', error)
      toast.error('Failed to clear data')
    }
  }

  // Debug registration status
  const debugRegistrationStatus = async () => {
    console.log('=== REGISTRATION DEBUG ===')
    console.log('Account:', account)
    
    // Check blockchain
    try {
      const [name, kyc, phone, isRegistered] = await contract.getVoter(account)
      console.log('Blockchain data:', { name, kyc, phone, isRegistered })
    } catch (error) {
      console.log('Blockchain error:', error.message)
    }
    
    // Check Firebase
    try {
      const firebaseVoter = await getVoterFromFirebase(account)
      console.log('Firebase data:', firebaseVoter)
    } catch (error) {
      console.log('Firebase error:', error.message)
    }
    
    // Check localStorage
    const localVoter = getVoterFromLocal(account)
    console.log('LocalStorage data:', localVoter)
    
    // Check current state
    console.log('Current voterInfo:', voterInfo)
    console.log('Current isEligible:', isEligible)
  }

  // Test Firebase connection
  const testFirebase = async () => {
    try {
      console.log('Testing Firebase connection...')
      const testVoter = {
        name: 'Test User',
        kycNumber: 'TEST123',
        phoneNumber: '+1234567890',
        walletAddress: '0x0000000000000000000000000000000000000000',
        isRegistered: true,
        isApproved: false,
        hasVoted: false,
        blockchainRegistered: false
      }
      
      await saveVoterToFirebase(testVoter)
      console.log('Firebase connection successful!')
      toast.success('Firebase connected successfully!')
      return true
    } catch (error) {
      console.error('Firebase connection failed:', error)
      toast.error('Firebase connection failed, using local storage')
      return false
    }
  }

  // Manual owner check for debugging
  const checkOwner = async () => {
    if (!account) {
      console.log('No account available')
      return
    }

    try {
      const isHardcodedOwner = account.toLowerCase() === HARDCODED_OWNER.toLowerCase()
      let isContractOwner = false
      let contractOwner = 'N/A'

      if (contract) {
        contractOwner = await contract.owner()
        isContractOwner = contractOwner.toLowerCase() === account.toLowerCase()
      }

      const finalIsOwner = isContractOwner || isHardcodedOwner

      console.log('=== OWNER DEBUG ===')
      console.log('Contract address:', CONTRACT_ADDRESS)
      console.log('Contract owner:', contractOwner)
      console.log('Hardcoded owner:', HARDCODED_OWNER)
      console.log('Current account:', account)
      console.log('Is contract owner:', isContractOwner)
      console.log('Is hardcoded owner:', isHardcodedOwner)
      console.log('Final is owner:', finalIsOwner)
      console.log('Current isOwner state:', isOwner)

      // Force update owner state
      setIsOwner(finalIsOwner)

      return finalIsOwner
    } catch (error) {
      console.error('Error checking owner:', error)
      // Fallback to hardcoded check if contract fails
      const isHardcodedOwner = account.toLowerCase() === HARDCODED_OWNER.toLowerCase()
      setIsOwner(isHardcodedOwner)
      return isHardcodedOwner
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
          setSigner(null)
          setIsOwner(false)
          setOwnerCheckComplete(false)
        } else {
          setAccount(accounts[0])
          // Immediate hardcoded owner check
          const isHardcodedOwner = accounts[0].toLowerCase() === HARDCODED_OWNER.toLowerCase()
          if (isHardcodedOwner) {
            setIsOwner(true)
            setOwnerCheckComplete(true)
            console.log('Hardcoded owner detected immediately:', accounts[0])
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
        console.log('Hardcoded owner detected:', account)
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
    loading,
    voterInfo,
    registeredVoters,
    isEligible,
    ownerCheckComplete,
    connectWallet,
    vote,
    addCandidate,
    registerVoter,
    approveVoter,
    rejectVoter,
    getWinner,
    loadData,
    checkOwner,
    testFirebase,
    clearRegistrationData,
    debugRegistrationStatus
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