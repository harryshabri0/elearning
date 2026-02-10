import { createContext, useContext, useState, useEffect } from "react";
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    doc,
    updateDoc,
    arrayUnion,
    getDoc
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";

const ClassContext = createContext();

export function useClass() {
    return useContext(ClassContext);
}

export function ClassProvider({ children }) {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);

    // Helper to generate a random 6-char code
    const generateClassCode = () => {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    };

    // Create a new class (Teacher only)
    async function createClass(className, subject, description) {
        if (!auth.currentUser) throw new Error("Not authenticated");

        const code = generateClassCode();
        const newClass = {
            name: className,
            subject,
            description,
            code,
            teacherId: auth.currentUser.uid,
            teacherName: auth.currentUser.displayName || auth.currentUser.email,
            students: [],
            createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, "classes"), newClass);
        return { id: docRef.id, ...newClass };
    }

    // Join a class (Student)
    async function joinClass(code) {
        if (!auth.currentUser) throw new Error("Not authenticated");

        const q = query(collection(db, "classes"), where("code", "==", code));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            throw new Error("Class not found with this code");
        }

        const classDoc = querySnapshot.docs[0];
        const classData = classDoc.data();

        if (classData.students.includes(auth.currentUser.uid)) {
            throw new Error("You are already enrolled in this class");
        }

        await updateDoc(doc(db, "classes", classDoc.id), {
            students: arrayUnion(auth.currentUser.uid)
        });

        return { id: classDoc.id, ...classData };
    }

    // Fetch classes for current user
    async function fetchClasses(role) {
        if (!auth.currentUser) return;
        setLoading(true);

        let q;
        if (role === 'guru') {
            q = query(collection(db, "classes"), where("teacherId", "==", auth.currentUser.uid));
        } else {
            // For students, this query is tricky in NoSQL without 'array-contains' index setup clearly.
            // We'll trust 'array-contains' simplifies this.
            q = query(collection(db, "classes"), where("students", "array-contains", auth.currentUser.uid));
        }

        try {
            const querySnapshot = await getDocs(q);
            const fetchedClasses = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setClasses(fetchedClasses);
        } catch (error) {
            console.error("Error fetching classes:", error);
        }
        setLoading(false);
    }

    const value = {
        classes,
        createClass,
        joinClass,
        fetchClasses,
        loading
    };

    return (
        <ClassContext.Provider value={value}>
            {children}
        </ClassContext.Provider>
    );
}
