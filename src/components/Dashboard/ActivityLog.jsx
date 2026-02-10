import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Clock, FileText, CheckSquare, MessageSquare } from "lucide-react";

export default function ActivityLog() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchActivities() {
            try {
                // Fetch latest materials
                const materialsQ = query(collection(db, "materials"), orderBy("createdAt", "desc"), limit(3));
                const materialsSnap = await getDocs(materialsQ);

                // Fetch latest assignments
                const assignmentsQ = query(collection(db, "assignments"), orderBy("createdAt", "desc"), limit(3));
                const assignmentsSnap = await getDocs(assignmentsQ);

                // Fetch latest posts
                const postsQ = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(3));
                const postsSnap = await getDocs(postsQ);

                // Merge and sort
                const combined = [
                    ...materialsSnap.docs.map(d => ({ type: 'material', ...d.data(), id: d.id })),
                    ...assignmentsSnap.docs.map(d => ({ type: 'assignment', ...d.data(), id: d.id })),
                    ...postsSnap.docs.map(d => ({ type: 'post', ...d.data(), id: d.id }))
                ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5); // Take top 5

                setActivities(combined);
            } catch (err) {
                console.error("Activity log error:", err);
            }
            setLoading(false);
        }
        fetchActivities();
    }, []);

    if (loading) return <div className="p-4 text-gray-500 text-sm">Loading activity...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Clock size={18} className="text-indigo-600" /> Aktivitas Terbaru
            </h3>

            <div className="space-y-4">
                {activities.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                        <div className={`mt-1 p-1.5 rounded-full flex-shrink-0 ${item.type === 'material' ? 'bg-blue-100 text-blue-600' :
                                item.type === 'assignment' ? 'bg-orange-100 text-orange-600' :
                                    'bg-purple-100 text-purple-600'
                            }`}>
                            {item.type === 'material' ? <FileText size={14} /> :
                                item.type === 'assignment' ? <CheckSquare size={14} /> :
                                    <MessageSquare size={14} />}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.title || item.content?.substring(0, 30)}</p>
                            <p className="text-xs text-gray-500">
                                {item.type === 'material' ? 'Materi Baru' :
                                    item.type === 'assignment' ? 'Tugas Baru' : 'Diskusi Baru'}
                                {' • '}{new Date(item.createdAt?.seconds * 1000).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                ))}
                {activities.length === 0 && <p className="text-sm text-gray-400 italic">Tidak ada aktivitas baru.</p>}
            </div>
        </div>
    );
}
