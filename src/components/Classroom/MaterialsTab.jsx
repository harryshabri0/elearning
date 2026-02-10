import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Plus, FileText, Video, Link as LinkIcon, Download, CheckCircle, Circle } from "lucide-react";
import { collection, addDoc, query, where, getDocs, orderBy, doc, updateDoc, arrayUnion, arrayRemove, increment } from "firebase/firestore";
import { db } from "../../lib/firebase";
import QuizModal from "./QuizModal";

export default function MaterialsTab({ classData }) {
    const { userRole, auth } = useAuth();
    const [materials, setMaterials] = useState([]);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isQuizOpen, setIsQuizOpen] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newType, setNewType] = useState("pdf"); // pdf, video, link
    const [newUrl, setNewUrl] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchMaterials();
    }, [classData.id]);

    async function fetchMaterials() {
        try {
            const q = query(
                collection(db, "materials"),
                where("classId", "==", classData.id),
                orderBy("createdAt", "desc")
            );
            const snapshot = await getDocs(q);
            setMaterials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
            console.error("Fetch error needs index probably:", err);
            // Fallback if index missing
        }
    }

    async function handleAddMaterial(e) {
        e.preventDefault();
        setLoading(true);
        try {
            await addDoc(collection(db, "materials"), {
                classId: classData.id,
                title: newTitle,
                type: newType,
                url: newUrl, // In real app, upload file to storage and get URL
                createdAt: new Date(),
                completedBy: [] // For progress tracking
            });
            setIsUploadOpen(false);
            setNewTitle("");
            setNewUrl("");
            fetchMaterials();
        } catch (err) {
            alert("Failed to add material");
        }
        setLoading(false);
    }

    async function toggleProgress(material) {
        if (userRole !== 'siswa') return;
        const isCompleted = material.completedBy?.includes(auth.currentUser?.uid);
        try {
            const materialRef = doc(db, "materials", material.id);
            if (isCompleted) {
                await updateDoc(materialRef, { completedBy: arrayRemove(auth.currentUser.uid) });
            } else {
                await updateDoc(materialRef, { completedBy: arrayUnion(auth.currentUser.uid) });
                // Award Points
                await updateDoc(doc(db, "users", auth.currentUser.uid), { points: increment(10) });
            }
            fetchMaterials();
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <div className="space-y-6">
            {/* Quiz Section */}
            <div className="bg-indigo-900 rounded-xl p-6 text-white flex justify-between items-center mb-6 relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-1">🚀 Ujian Harian</h3>
                    <p className="text-indigo-200 text-sm">Tes pemahamanmu dengan fitur Anti-Cheat.</p>
                </div>
                <button onClick={() => setIsQuizOpen(true)} className="bg-white text-indigo-900 px-6 py-2 rounded-lg font-bold hover:bg-indigo-50 transition relative z-10">
                    {userRole === 'guru' ? 'Buat Quiz' : 'Mulai Quiz'}
                </button>
            </div>

            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Materi Pembelajaran</h3>
                {userRole === 'guru' && (
                    <button
                        onClick={() => setIsUploadOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                    >
                        <Plus size={16} /> Tambah Materi
                    </button>
                )}
            </div>

            {isUploadOpen && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 animate-in slide-in-from-top-2">
                    <h4 className="font-semibold mb-4 text-gray-700">Upload Materi Baru</h4>
                    <form onSubmit={handleAddMaterial} className="space-y-4">
                        <input
                            required
                            placeholder="Judul Materi / Pertemuan"
                            className="w-full px-4 py-2 border rounded-lg"
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                        />
                        <div className="flex gap-4">
                            <select
                                className="px-4 py-2 border rounded-lg bg-white"
                                value={newType}
                                onChange={e => setNewType(e.target.value)}
                            >
                                <option value="pdf">Dokumen (PDF/PPT)</option>
                                <option value="video">Video</option>
                                <option value="link">External Link</option>
                            </select>
                            <input
                                required
                                placeholder="Link URL (Simulasi Upload)"
                                className="flex-1 px-4 py-2 border rounded-lg"
                                value={newUrl}
                                onChange={e => setNewUrl(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setIsUploadOpen(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                            >
                                {loading ? 'Menyimpan...' : 'Simpan Materi'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-3">
                {materials.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Belum ada materi dibagikan.</p>
                ) : (
                    materials.map(item => (
                        <div key={item.id} className="flex items-start gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition group">
                            <div className={`p-3 rounded-lg ${item.type === 'video' ? 'bg-red-100 text-red-600' :
                                item.type === 'link' ? 'bg-blue-100 text-blue-600' :
                                    'bg-orange-100 text-orange-600'
                                }`}>
                                {item.type === 'video' ? <Video size={24} /> :
                                    item.type === 'link' ? <LinkIcon size={24} /> :
                                        <FileText size={24} />}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                    {item.title}
                                    {item.completedBy?.includes(auth.currentUser?.uid) && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Selesai</span>
                                    )}
                                </h4>
                                <a href={item.url} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline flex items-center gap-1 mt-1">
                                    Buka Materi <LinkIcon size={12} />
                                </a>
                            </div>
                            <div className="self-center flex items-center gap-2">
                                {userRole === 'siswa' && (
                                    <button
                                        onClick={() => toggleProgress(item)}
                                        className={`p-2 rounded-full transition ${item.completedBy?.includes(auth.currentUser?.uid) ? 'text-green-600 bg-green-50' : 'text-gray-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                        title="Tandai Selesai"
                                    >
                                        {item.completedBy?.includes(auth.currentUser?.uid) ? <CheckCircle size={24} /> : <Circle size={24} />}
                                    </button>
                                )}
                                <button className="text-gray-400 hover:text-gray-600 p-2 opacity-0 group-hover:opacity-100 transition"><Download size={20} /></button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} classId={classData.id} />
        </div>
    );
}
