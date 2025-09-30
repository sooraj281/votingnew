# Firebase Setup Guide

## 🔥 Firebase Configuration

Your Firebase project is already configured with the following details:
- **Project ID**: voting-a8002
- **Database**: Firestore
- **Collection**: voters

## 📋 Required Firestore Rules

To allow the voting app to read/write voter data, update your Firestore rules:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `voting-a8002`
3. Navigate to **Firestore Database** → **Rules**
4. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to voters collection
    match /voters/{document} {
      allow read, write: if true;
    }
    
    // Deny access to all other collections
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 🚀 Testing Firebase Connection

1. Open your voting app
2. Go to **Debug** tab
3. Click **"Test Firebase"** button
4. Check console for connection status

## 🔧 Troubleshooting

### Issue: Firebase Connection Failed
**Solution**: 
1. Check internet connection
2. Verify Firestore rules are published
3. Ensure project ID matches in config

### Issue: Permission Denied
**Solution**:
1. Update Firestore rules as shown above
2. Publish the rules
3. Wait 1-2 minutes for propagation

### Issue: Quota Exceeded
**Solution**:
1. Check Firebase usage in console
2. Upgrade to Blaze plan if needed
3. Or use localStorage fallback

## 📊 Data Structure

The app stores voter data in this format:

```json
{
  "name": "John Doe",
  "kycNumber": "ID123456789",
  "phoneNumber": "+1234567890",
  "walletAddress": "0x1234...5678",
  "isRegistered": true,
  "isApproved": false,
  "hasVoted": false,
  "blockchainRegistered": true,
  "registrationDate": "2024-01-01T00:00:00.000Z",
  "approvalDate": null,
  "votingDate": null,
  "transactionHash": "0xabc...def"
}
```

## 🔒 Security Notes

- Current rules allow public read/write for demo purposes
- For production, implement proper authentication
- Consider adding user-based access controls
- Monitor usage and set appropriate quotas

## 📱 Local Development

The app automatically falls back to localStorage if Firebase fails:
- No internet connection required
- Data persists in browser
- Easy testing and development
- Seamless transition to Firebase when available