// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VotingSystem {
    // Struct for candidates
    struct Candidate {
        string name;
        uint256 voteCount;
    }

    // Struct for voter registration
    struct Voter {
        string name;
        string kycNumber;
        string phoneNumber;
        address walletAddress;
        bool isRegistered;
        bool isApproved;
        bool hasVoted;
    }

    // Contract owner (admin)
    address public owner;

    // Array of candidates (using array for simplicity; index starts from 0)
    Candidate[] public candidates;

    // Mapping to track voter information
    mapping(address => Voter) public voters;
    
    // Array to keep track of all registered voter addresses
    address[] public registeredVoters;

    // Mapping to track if an address has voted (keeping for backward compatibility)
    mapping(address => bool) public hasVoted;

    // Events
    event VoteCast(address indexed voter, uint256 candidateIndex);
    event VoterRegistered(address indexed voter, string name, string kycNumber);
    event VoterApproved(address indexed voter);
    event VoterRejected(address indexed voter);

    // Modifier to restrict to owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // Admin function to add a candidate
    function addCandidate(string memory _name) public onlyOwner {
        candidates.push(Candidate(_name, 0));
    }

    // Function for voter registration
    function registerVoter(
        string memory _name,
        string memory _kycNumber,
        string memory _phoneNumber
    ) public {
        require(!voters[msg.sender].isRegistered, "Voter already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_kycNumber).length > 0, "KYC number cannot be empty");
        require(bytes(_phoneNumber).length > 0, "Phone number cannot be empty");

        voters[msg.sender] = Voter({
            name: _name,
            kycNumber: _kycNumber,
            phoneNumber: _phoneNumber,
            walletAddress: msg.sender,
            isRegistered: true,
            isApproved: false,
            hasVoted: false
        });

        registeredVoters.push(msg.sender);
        emit VoterRegistered(msg.sender, _name, _kycNumber);
    }

    // Admin function to approve voter
    function approveVoter(address _voterAddress) public onlyOwner {
        require(voters[_voterAddress].isRegistered, "Voter not registered");
        require(!voters[_voterAddress].isApproved, "Voter already approved");

        voters[_voterAddress].isApproved = true;
        emit VoterApproved(_voterAddress);
    }

    // Admin function to reject voter
    function rejectVoter(address _voterAddress) public onlyOwner {
        require(voters[_voterAddress].isRegistered, "Voter not registered");
        require(!voters[_voterAddress].isApproved, "Cannot reject approved voter");

        voters[_voterAddress].isApproved = false;
        emit VoterRejected(_voterAddress);
    }

    // Function for users to vote (updated with registration check)
    function vote(uint256 _candidateIndex) public {
        require(voters[msg.sender].isRegistered, "You must be registered to vote");
        require(voters[msg.sender].isApproved, "Your registration must be approved by admin");
        require(!voters[msg.sender].hasVoted, "You have already voted");
        require(_candidateIndex < candidates.length, "Invalid candidate index");

        voters[msg.sender].hasVoted = true;
        hasVoted[msg.sender] = true; // Keep for backward compatibility
        candidates[_candidateIndex].voteCount += 1;

        emit VoteCast(msg.sender, _candidateIndex);
    }

    // Function to get the number of candidates
    function getCandidatesCount() public view returns (uint256) {
        return candidates.length;
    }

    // Function to get candidate details by index
    function getCandidate(uint256 _index) public view returns (string memory name, uint256 voteCount) {
        require(_index < candidates.length, "Invalid candidate index");
        Candidate memory cand = candidates[_index];
        return (cand.name, cand.voteCount);
    }

    // Function to get voter details
    function getVoter(address _voterAddress) public view returns (
        string memory name,
        string memory kycNumber,
        string memory phoneNumber,
        bool isRegistered,
        bool isApproved,
        bool hasVoted
    ) {
        Voter memory voter = voters[_voterAddress];
        return (
            voter.name,
            voter.kycNumber,
            voter.phoneNumber,
            voter.isRegistered,
            voter.isApproved,
            voter.hasVoted
        );
    }

    // Function to get all registered voters (admin only)
    function getRegisteredVoters() public view onlyOwner returns (address[] memory) {
        return registeredVoters;
    }

    // Function to get registered voters count
    function getRegisteredVotersCount() public view returns (uint256) {
        return registeredVoters.length;
    }

    // Function to check if voter is eligible to vote
    function isEligibleToVote(address _voterAddress) public view returns (bool) {
        return voters[_voterAddress].isRegistered && 
               voters[_voterAddress].isApproved && 
               !voters[_voterAddress].hasVoted;
    }

    // Function to get the winner (index with highest votes; ties return first occurrence)
    function getWinner() public view returns (uint256 winnerIndex, string memory winnerName, uint256 winnerVotes) {
        require(candidates.length > 0, "No candidates added");

        uint256 maxVotes = 0;
        uint256 maxIndex = 0;

        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                maxIndex = i;
            }
        }

        return (maxIndex, candidates[maxIndex].name, maxVotes);
    }
}