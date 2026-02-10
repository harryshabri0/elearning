import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { MessageCircle, Send, User } from "lucide-react";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function PostItem({ post }) {
    const { currentUser, userRole } = useAuth();
    const [commentText, setCommentText] = useState("");
    const [loading, setLoading] = useState(false);
    const [showComments, setShowComments] = useState(false);

    async function handlePostComment(e) {
        e.preventDefault();
        if (!commentText.trim()) return;
        setLoading(true);

        try {
            const postRef = doc(db, "posts", post.id);
            await updateDoc(postRef, {
                comments: arrayUnion({
                    authorName: currentUser.displayName || currentUser.email.split('@')[0],
                    content: commentText,
                    createdAt: new Date().toISOString()
                })
            });
            setCommentText("");
        } catch (err) {
            console.error("Failed to comment:", err);
        }
        setLoading(false);
    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
            {/* Post Header */}
            <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white
          ${post.authorRole === 'guru' ? 'bg-indigo-600' : 'bg-gray-400'}`}>
                    {post.authorName?.[0]?.toUpperCase() || <User size={20} />}
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800">{post.authorName}</h4>
                    <span className="text-xs text-gray-400">
                        {new Date(post.createdAt?.seconds * 1000).toLocaleDateString()}
                    </span>
                </div>
            </div>

            {/* Post Content */}
            <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>

            {/* Actions */}
            <div className="border-t border-gray-100 pt-3 flex items-center gap-4">
                <button
                    onClick={() => setShowComments(!showComments)}
                    className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 text-sm font-medium"
                >
                    <MessageCircle size={18} />
                    {post.comments?.length || 0} Komentar
                </button>
            </div>

            {/* Comments Section */}
            {showComments && (
                <div className="mt-4 space-y-4 animate-in slide-in-from-top-2">
                    {post.comments?.map((comment, idx) => (
                        <div key={idx} className="flex gap-3 text-sm">
                            <div className="font-semibold text-gray-700 whitespace-nowrap">{comment.authorName}:</div>
                            <div className="text-gray-600 bg-gray-50 px-3 py-1 rounded-lg w-full">{comment.content}</div>
                        </div>
                    ))}

                    <form onSubmit={handlePostComment} className="flex gap-2 mt-2">
                        <input
                            className="flex-1 px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white transition"
                            placeholder="Tulis komentar..."
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                        />
                        <button disabled={loading} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg">
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
