import { createContext, useContext, useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext();

export function useNotification() {
    return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
    const { currentUser } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!currentUser) {
            setNotifications([]);
            return;
        }

        // Listen for notifications targeting this user OR 'all' (simplified)
        // ideally we filter 'all' based on classId contexts too, but for MVP:
        const q = query(
            collection(db, "notifications"),
            where("userId", "==", currentUser.uid),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const auditData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setNotifications(auditData);
            setUnreadCount(auditData.filter(n => !n.read).length);
        });

        return () => unsubscribe();
    }, [currentUser]);

    const markAsRead = async (notifId) => {
        try {
            await updateDoc(doc(db, "notifications", notifId), {
                read: true
            });
        } catch (error) {
            console.error("Error marking read:", error);
        }
    };

    const value = {
        notifications,
        unreadCount,
        markAsRead
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
}
