import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Trophy, Star, Award } from "lucide-react";

export default function GamificationBar() {
    const { currentUser } = useAuth();
    const [userData, setUserData] = useState({ points: 0, level: 1 });

    useEffect(() => {
        if (!currentUser) return;
        const unsub = onSnapshot(doc(db, "users", currentUser.uid), (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                setUserData({
                    points: data.points || 0,
                    level: data.level || 1
                });
            }
        });
        return unsub;
    }, [currentUser]);

    // Badge Logic
    let badge = { label: "Novice", color: "text-gray-500", icon: <Star size={20} /> };
    if (userData.points >= 500) badge = { label: "Expert", color: "text-yellow-600", icon: <Trophy size={20} /> };
    else if (userData.points >= 100) badge = { label: "Intermediate", color: "text-indigo-600", icon: <Award size={20} /> };

    // Progress to next level (simple formula: level * 100)
    const nextLevelPoints = userData.level * 100;
    const progress = Math.min((userData.points / nextLevelPoints) * 100, 100);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className={`p-2 bg-gray-100 rounded-lg ${badge.color}`}>{badge.icon}</div>
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Rank</p>
                        <h4 className={`font-bold ${badge.color}`}>{badge.label}</h4>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-gray-800">{userData.points} <span className="text-sm font-normal text-gray-400">XP</span></div>
                    <div className="text-xs text-gray-500">Level {userData.level}</div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                    className="h-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <p className="text-xs text-center mt-2 text-gray-400">{userData.points} / {nextLevelPoints} XP to Level {userData.level + 1}</p>
        </div>
    );
}
