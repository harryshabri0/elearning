# Firebase Configuration Guide

## 1. Authentication Settings
1. Go to your **Firebase Console** -> **Build** -> **Authentication**.
2. Click **Get Started** (if not already).
3. Go to the **Sign-in method** tab.
4. Click **Email/Password**.
5. **Enable** "Email/Password". 
   - Leave "Email link (passwordless sign-in)" **Disabled**.
6. Click **Save**.

## 2. Firestore Database Rules
1. Go to **Firebase Console** -> **Build** -> **Firestore Database**.
2. Go to the **Rules** tab.
3. Replace the entire content with the code below (which is also saved in `firestore.rules` in your project folder):

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    
    function isRole(role) {
      return getUserData().role == role;
    }
    
    function isAdmin() {
      return isRole('admin');
    }
    
    function isGuru() {
      return isRole('guru') || isAdmin();
    }

    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    match /classes/{classId} {
      allow read: if request.auth != null;
      allow create, update, delete: if request.auth != null; 
    }

    match /materials/{docId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /assignments/{docId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /attendance_sessions/{docId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }

    match /submissions/{subId} {
      allow read, write: if request.auth != null;
    }

    match /notifications/{notifId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null; 
    }
  }
}
```

4. Click **Publish**.

*Note: These rules are "relaxed" to ensure your MVP features (like `adminCreateUser` and `Auto Attendance`) work smoothly without complex backend triggers. In a production environment, you would want tighter restrictions using Custom Claims.*

## 3. Indexes (If Required)
If you see an error in the console saying "The query requires an index", simply **click the link provided in the error message**. Firebase will automatically create the required index for you.

Common indexes likely needed for this project:
- `assignments`: `classId` Ascending + `createdAt` Descending
- `attendance_sessions`: `classId` Ascending + `createdAt` Descending
