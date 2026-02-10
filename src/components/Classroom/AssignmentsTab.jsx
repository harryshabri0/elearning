import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Plus, CheckSquare, Clock, ChevronLeft, Upload, Save, User } from "lucide-react";
import { collection, addDoc, query, where, getDocs, orderBy, doc, setDoc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { aiService } from "../../lib/aiService";

export default function AssignmentsTab({ classData }) {
    const { userRole, currentUser } = useAuth();
    const [assignments, setAssignments] = useState([]);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Creation State
    const [title, setTitle] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [submissionLink, setSubmissionLink] = useState("");

    // Grading/Submission State
    const [submissions, setSubmissions] = useState([]);
    const [mySubmission, setMySubmission] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAssignments();
    }, [classData.id]);

    async function fetchAssignments() {
        try {
            const q = query(
                collection(db, "assignments"),
                where("classId", "==", classData.id),
                orderBy("createdAt", "desc")
            );
            const snapshot = await getDocs(q);
            setAssignments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
            console.error("Assignment fetch error:", err);
        }
    }

    async function fetchSubmissions(assignmentId) {
        setLoading(true);
        try {
            // For Teacher: Fetch all submissions
            if (userRole === 'guru') {
                const q = query(collection(db, "submissions"), where("assignmentId", "==", assignmentId));
                const snap = await getDocs(q);
                setSubmissions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            }
            // For Student: Fetch own submission
            else {
                const docRef = doc(db, "submissions", `${assignmentId}_${currentUser.uid}`);
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    setMySubmission(snap.data());
                } else {
                    setMySubmission(null);
                }
            }
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    }

    async function handleCreate(e) {
        e.preventDefault();
        setLoading(true);
        const newAssignmentRef = await addDoc(collection(db, "assignments"), {
            classId: classData.id,
            title,
            dueDate,
            createdAt: new Date(),
        });

        // Notify All Students
        if (classData.students && classData.students.length > 0) {
            const batchPromises = classData.students.map(uid =>
                addDoc(collection(db, "notifications"), {
                    userId: uid,
                    title: "New Assignment: " + title,
                    message: `Teacher has posted a new assignment in ${classData.name}. Due: ${dueDate}`,
                    read: false,
                    createdAt: new Date()
                })
            );
            await Promise.all(batchPromises);
        }

        setLoading(false);
        setIsCreateOpen(false);
        setTitle("");
        setDueDate("");
        fetchAssignments();
    }

    async function handleTurnIn() {
        if (!submissionLink) return alert("Please enter a link (Google Drive, GitHub, etc.)");
        if (!confirm("Kumpulkan tugas ini?")) return;
        setLoading(true);
        const subId = `${selectedAssignment.id}_${currentUser.uid}`;
        try {
            await setDoc(doc(db, "submissions", subId), {
                assignmentId: selectedAssignment.id,
                studentId: currentUser.uid,
                studentName: currentUser.displayName || currentUser.email,
                link: submissionLink,
                status: 'turned_in',
                submittedAt: new Date(),
                grade: null
            });
            // Award Points
            await updateDoc(doc(db, "users", currentUser.uid), { points: increment(50) });

            fetchSubmissions(selectedAssignment.id);
        } catch (err) {
            alert("Error submitting");
        }
        setLoading(false);
    }

    // ... (existing code for handleGrade)

    // View: Detail
    if (selectedAssignment) {
        return (
            <div className="space-y-6 animate-in slide-in-from-right-4">
                {/* ... (existing header code) ... */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">{selectedAssignment.title}</h2>
                            <p className="text-gray-500 flex items-center gap-2 mt-1"><Clock size={16} /> Due: {selectedAssignment.dueDate || "No Deadline"}</p>
                        </div>
                        {userRole === 'siswa' && mySubmission?.grade && (
                            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg text-right">
                                <div className="font-bold text-xl">Nilai: {mySubmission.grade}/100</div>
                                {mySubmission.feedback && <div className="text-xs text-green-700 mt-1 italic max-w-[200px]">{mySubmission.feedback}</div>}
                            </div>
                        )}
                    </div>

                    {/* Student View */}
                    {userRole === 'siswa' && (
                        <div className="border-t border-gray-100 pt-6">
                            {mySubmission ? (
                                <div className="text-center py-8 bg-green-50 rounded-xl border border-green-100">
                                    <CheckSquare size={48} className="mx-auto text-green-600 mb-2" />
                                    <h3 className="font-bold text-green-800">Tugas Sudah Dikumpulkan</h3>
                                    <p className="text-green-600 text-sm mb-2">Dikumpulkan pada {new Date(mySubmission.submittedAt?.seconds * 1000).toLocaleString()}</p>
                                    <a href={mySubmission.link} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-sm font-medium">
                                        Lihat Link Pengumpulan
                                    </a>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4 border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition">
                                    <div className="text-center">
                                        <Upload size={48} className="text-gray-400 mb-2 mx-auto" />
                                        <h3 className="font-bold text-gray-700">Kumpulkan Tugas</h3>
                                        <p className="text-gray-500 text-sm">Lampirkan link tugas Anda (Google Drive, GitHub, dll)</p>
                                    </div>

                                    <input
                                        type="url"
                                        required
                                        placeholder="https://..."
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={submissionLink}
                                        onChange={e => setSubmissionLink(e.target.value)}
                                    />

                                    <button
                                        onClick={handleTurnIn}
                                        disabled={loading || !submissionLink}
                                        className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? "Mengirim..." : "Kirim Tugas"}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Teacher View */}
                    {userRole === 'guru' && (
                        <div className="mt-6">
                            <h3 className="font-bold text-gray-800 mb-4">Pengumpulan Siswa ({submissions.length})</h3>
                            <div className="space-y-3">
                                {submissions.map(sub => (
                                    <div key={sub.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                                                {sub.studentName?.[0]?.toUpperCase() || <User size={16} />}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-800">{sub.studentName}</div>
                                                <div className="text-xs text-gray-500">
                                                    Submitted: {new Date(sub.submittedAt?.seconds * 1000).toLocaleDateString()}
                                                </div>
                                                {sub.link && (
                                                    <a href={sub.link} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline block mt-1 font-medium">
                                                        🔗 Buka Link Tugas
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-gray-600">Nilai:</span>
                                                <input
                                                    type="number"
                                                    className="w-16 px-2 py-1 border rounded text-center font-bold text-gray-800"
                                                    defaultValue={sub.grade}
                                                    onBlur={(e) => handleGrade(sub.id, e.target.value)}
                                                />
                                                <span className="text-gray-400 text-sm">/100</span>
                                            </div>
                                            {sub.feedback && <span className="text-[10px] text-green-600 italic">Feedback Sent</span>}
                                        </div>
                                    </div>
                                ))}
                                {submissions.length === 0 && <p className="text-gray-500 italic">Belum ada siswa yang mengumpulkan.</p>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // View: List
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Tugas Kelas</h3>
                {userRole === 'guru' && (
                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                    >
                        <Plus size={16} /> Buat Tugas
                    </button>
                )}
            </div>

            {isCreateOpen && (
                <form onSubmit={handleCreate} className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
                    <div className="grid gap-4">
                        <input required placeholder="Judul Tugas" className="px-4 py-2 border rounded-lg block w-full" value={title} onChange={e => setTitle(e.target.value)} />
                        <input required type="date" className="px-4 py-2 border rounded-lg block w-full" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-gray-600">Batal</button>
                            <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Simpan</button>
                        </div>
                    </div>
                </form>
            )}

            <div className="space-y-3">
                {assignments.map(item => (
                    <div
                        key={item.id}
                        onClick={() => { setSelectedAssignment(item); fetchSubmissions(item.id); }}
                        className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition cursor-pointer"
                    >
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                            <CheckSquare size={24} />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-semibold text-gray-800">{item.title}</h4>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                                <Clock size={12} /> Deadline: {item.dueDate || "Tidak ada"}
                            </p>
                        </div>
                        <div className="text-sm text-indigo-600 font-medium">Buka</div>
                    </div>
                ))}
                {assignments.length === 0 && <p className="text-center text-gray-500 py-8">Belum ada tugas.</p>}
            </div>
        </div>
    );
}
