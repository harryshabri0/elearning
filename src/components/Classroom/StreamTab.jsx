import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Send, AlertCircle, Video } from "lucide-react";
import { collection, addDoc, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import PostItem from "./PostItem";

export default function StreamTab({ classData }) {
    const { currentUser, userRole } = useAuth();
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Real-time listener for posts
        const q = query(
            collection(db, "posts"),
            where("classId", "==", classData.id),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (error) => {
            console.error("Stream error:", error);
        });

        return () => unsubscribe();
    }, [classData.id]);

    async function handlePost(e) {
        e.preventDefault();
        if (!newPost.trim()) return;
        setLoading(true);

        try {
            await addDoc(collection(db, "posts"), {
                classId: classData.id,
                content: newPost,
                authorId: currentUser.uid,
                authorName: currentUser.displayName || currentUser.email.split('@')[0],
                authorRole: userRole,
                comments: [], // Initialize empty
                createdAt: new Date()
            });
            setNewPost("");
        } catch (err) {
            alert("Failed to post: " + err.message);
        }
        setLoading(false);
    }

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <h2 className="text-2xl font-bold mb-1">{classData.name}</h2>
                <p className="text-indigo-100 opacity-90">{classData.description || classData.subject}</p>
            </div>

            {/* Post Input */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex gap-4">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        {currentUser?.email?.[0].toUpperCase()}
                    </div>
                    <form onSubmit={handlePost} className="flex-1">
                        <textarea
                            className="w-full border-none focus:ring-0 resize-none text-gray-700 placeholder-gray-400 min-h-[80px]"
                            placeholder={userRole === 'guru' ? "Umumkan sesuatu ke kelas..." : "Tanya sesuatu atau bagikan info..."}
                            value={newPost}
                            onChange={e => setNewPost(e.target.value)}
                        />
                        <div className="flex justify-end border-t border-gray-100 pt-2 mt-2">
                            <button
                                disabled={loading || !newPost.trim()}
                                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
                            >
                                {loading ? 'Posting...' : <><Send size={16} /> Post</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Posts Feed */}
            <div className="space-y-4">
                {posts.length === 0 && (
                    <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-dashed border-gray-200">
                        <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                        <p>Belum ada diskusi di kelas ini.</p>
                    </div>
                )}
                {posts.map(post => (
                    <PostItem key={post.id} post={post} />
                ))}
            </div>
        </div>
    );
}
