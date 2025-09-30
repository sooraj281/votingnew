import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where,
  serverTimestamp 
} from "firebase/firestore";
import { db } from "./config";

const VOTERS_COLLECTION = "voters";

// Save voter registration to Firebase
export const saveVoterToFirebase = async (voterData) => {
  try {
    const voterRef = doc(db, VOTERS_COLLECTION, voterData.walletAddress.toLowerCase());
    
    const voterDoc = {
      ...voterData,
      walletAddress: voterData.walletAddress.toLowerCase(),
      registrationDate: serverTimestamp(),
      lastUpdated: serverTimestamp()
    };

    await setDoc(voterRef, voterDoc);
    console.log("Voter saved to Firebase:", voterData.walletAddress);
    return true;
  } catch (error) {
    console.error("Error saving voter to Firebase:", error);
    throw error;
  }
};

// Get voter from Firebase
export const getVoterFromFirebase = async (walletAddress) => {
  try {
    const voterRef = doc(db, VOTERS_COLLECTION, walletAddress.toLowerCase());
    const voterSnap = await getDoc(voterRef);
    
    if (voterSnap.exists()) {
      return voterSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error getting voter from Firebase:", error);
    throw error;
  }
};

// Get all voters from Firebase
export const getAllVotersFromFirebase = async () => {
  try {
    const votersRef = collection(db, VOTERS_COLLECTION);
    const querySnapshot = await getDocs(votersRef);
    
    const voters = [];
    querySnapshot.forEach((doc) => {
      voters.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return voters;
  } catch (error) {
    console.error("Error getting all voters from Firebase:", error);
    throw error;
  }
};

// Update voter approval status
export const updateVoterApprovalInFirebase = async (walletAddress, isApproved, approvedBy = null) => {
  try {
    const voterRef = doc(db, VOTERS_COLLECTION, walletAddress.toLowerCase());
    
    const updateData = {
      isApproved,
      lastUpdated: serverTimestamp()
    };

    if (approvedBy) {
      updateData.approvedBy = approvedBy;
      updateData.approvalDate = serverTimestamp();
    }

    await updateDoc(voterRef, updateData);
    console.log("Voter approval status updated in Firebase:", walletAddress);
    return true;
  } catch (error) {
    console.error("Error updating voter approval in Firebase:", error);
    throw error;
  }
};

// Update voter voting status
export const updateVoterVotingStatusInFirebase = async (walletAddress, hasVoted, votedFor = null) => {
  try {
    const voterRef = doc(db, VOTERS_COLLECTION, walletAddress.toLowerCase());
    
    const updateData = {
      hasVoted,
      lastUpdated: serverTimestamp()
    };

    if (hasVoted && votedFor !== null) {
      updateData.votedFor = votedFor;
      updateData.votingDate = serverTimestamp();
    }

    await updateDoc(voterRef, updateData);
    console.log("Voter voting status updated in Firebase:", walletAddress);
    return true;
  } catch (error) {
    console.error("Error updating voter voting status in Firebase:", error);
    throw error;
  }
};

// Search voters by various criteria
export const searchVotersInFirebase = async (searchTerm) => {
  try {
    const votersRef = collection(db, VOTERS_COLLECTION);
    const querySnapshot = await getDocs(votersRef);
    
    const voters = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Simple client-side search (for more complex searches, use Algolia or similar)
      if (
        data.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.kycNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.phoneNumber.includes(searchTerm) ||
        data.walletAddress.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        voters.push({
          id: doc.id,
          ...data
        });
      }
    });
    
    return voters;
  } catch (error) {
    console.error("Error searching voters in Firebase:", error);
    throw error;
  }
};