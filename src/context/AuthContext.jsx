import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null); // 'admin', 'guru', 'siswa'
    const [loading, setLoading] = useState(true);

    async function signup(email, password, role, name) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user document with role
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email,
            name,
            role,
            points: 0,
            level: 1,
            createdAt: new Date()
        });

        setUserRole(role);
        return user;
    }

    function login(email, password) {
        return signInWithEmailAndPassword(auth, email, password);
    }

    function logout() {
        return signOut(auth);
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Fetch user role
                const userDoc = await getDoc(doc(db, "users", user.uid));
                if (userDoc.exists()) {
                    setUserRole(userDoc.data().role);
                }
            } else {
                setUserRole(null);
            }
            setCurrentUser(user);
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    // Admin: Create User without logging out
    async function adminCreateUser(email, password, role, name) {
        // Dynamic import to avoid initialization errors if not needed immediately
        const { initializeApp, getApp, getApps, deleteApp } = await import("firebase/app");
        const { getAuth: getAuthSecondary, createUserWithEmailAndPassword: createSecondaryUser, signOut: signOutSecondary } = await import("firebase/auth");

        // Use a unique name for the secondary app
        const secondaryAppName = "secondaryApp";
        let secondaryApp;

        if (getApps().some(app => app.name === secondaryAppName)) {
            secondaryApp = getApp(secondaryAppName);
        } else {
            // Re-use the same config
            const m = await import("../lib/firebase");
            // We need the config object. Since we didn't export it, we have to reconstruct it or export it from firebase.js
            // modifying firebase.js to export config is cleaner, but for now lets reconstruct since we use env vars
            const firebaseConfig = {
                apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
                authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
                projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
                storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
                messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
                appId: import.meta.env.VITE_FIREBASE_APP_ID
            };
            secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
        }

        const secondaryAuth = getAuthSecondary(secondaryApp);

        try {
            const userCredential = await createSecondaryUser(secondaryAuth, email, password);
            const newUser = userCredential.user;

            // Create user document (using main DB instance is fine)
            await setDoc(doc(db, "users", newUser.uid), {
                uid: newUser.uid,
                email,
                name,
                role,
                points: 0,
                level: 1,
                createdAt: new Date()
            });

            await signOutSecondary(secondaryAuth);
            // Don't delete app immediately if we might reuse it, but strict cleanup is good
            // await deleteApp(secondaryApp); 

            return newUser;
        } catch (error) {
            console.error("Error creating user:", error);
            throw error;
        }
    }

    const value = {
        currentUser,
        userRole,
        login,
        signup,
        logout,
        adminCreateUser,
        auth
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
