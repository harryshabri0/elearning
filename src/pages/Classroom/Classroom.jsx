import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, BookOpen, MessageSquare, Users, FileText, Calendar } from "lucide-react";
import { doc, getDoc, collection, query, where, getDocs, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../context/AuthContext";

// Placeholder tabs
import StreamTab from "../../components/Classroom/StreamTab";
import MaterialsTab from "../../components/Classroom/MaterialsTab";
import AssignmentsTab from "../../components/Classroom/AssignmentsTab";
import AttendanceTab from "../../components/Classroom/AttendanceTab";
import PeopleTab from "../../components/Classroom/PeopleTab";

export default function Classroom() {
    const { classId } = useParams();
    const [activeTab, setActiveTab] = useState('stream');
    const [classData, setClassData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchClassData() {
            try {
                const docRef = doc(db, "classes", classId);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setClassData({ id: docSnap.id, ...docSnap.data() });
                }
            } catch (error) {
                console.error("Error fetching class:", error);
            }
            setLoading(false);
        }
        fetchClassData();
    }, [classId]);

    // Auto Attendance Logic
    const { currentUser, userRole } = useAuth(); // Need to destructure this from hook (was missing in original file?)
    // Note: Classroom component didn't use useAuth before, need to import it.

    useEffect(() => {
        if (!classData || userRole !== 'siswa' || !currentUser) return;

        async function checkAutoAttendance() {
            try {
                // Find ACTIVE sessions for this class
                const q = query(
                    collection(db, "attendance_sessions"),
                    where("classId", "==", classId),
                    where("isActive", "==", true)
                );
                const snapshot = await getDocs(q);

                snapshot.forEach(async (sessionDoc) => {
                    const sessionData = sessionDoc.data();
                    if (!sessionData.attendees.includes(currentUser.uid)) {
                        // Auto Mark Present
                        await updateDoc(doc(db, "attendance_sessions", sessionDoc.id), {
                            attendees: arrayUnion(currentUser.uid)
                        });
                        // Optional: Notify user via toast (Mock)
                        console.log("Auto Marked Present!");
                        alert("✅ Auto-Attendance: You have been marked present for today's session.");
                    }
                });
            } catch (e) {
                console.error("Auto attendance error", e);
            }
        }

        checkAutoAttendance();
    }, [classData, userRole, currentUser]);

    if (loading) return <div className="p-8 text-center">Loading class...</div>;
    if (!classData) return <div className="p-8 text-center">Class not found.</div>;

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="h-16 flex items-center gap-4">
                        <Link to="/dashboard" className="text-gray-500 hover:text-indigo-600 transition">
                            <ArrowLeft size={24} />
                        </Link>
                        <h1 className="text-xl font-bold text-gray-800 truncate">{classData.name} <span className="text-gray-400 font-normal">| {classData.subject}</span></h1>
                        <div className="ml-auto text-sm text-gray-500 hidden sm:block">Code: <span className="font-mono bg-gray-100 px-2 py-1 rounded select-all">{classData.code}</span></div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-8 mt-2 overflow-x-auto scroller-none">
                        <TabButton
                            icon={<MessageSquare size={18} />}
                            label="Stream"
                            isActive={activeTab === 'stream'}
                            onClick={() => setActiveTab('stream')}
                        />
                        <TabButton
                            icon={<BookOpen size={18} />}
                            label="Materi"
                            isActive={activeTab === 'materials'}
                            onClick={() => setActiveTab('materials')}
                        />
                        <TabButton
                            icon={<FileText size={18} />}
                            label="Tugas"
                            isActive={activeTab === 'assignments'}
                            onClick={() => setActiveTab('assignments')}
                        />
                        <TabButton
                            icon={<Calendar size={18} />}
                            label="Absensi"
                            isActive={activeTab === 'attendance'}
                            onClick={() => setActiveTab('attendance')}
                        />
                        <TabButton
                            icon={<Users size={18} />}
                            label="Anggota"
                            isActive={activeTab === 'people'}
                            onClick={() => setActiveTab('people')}
                        />
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="max-w-5xl mx-auto px-4 py-8">
                {activeTab === 'stream' && <StreamTab classData={classData} />}
                {activeTab === 'materials' && <MaterialsTab classData={classData} />}
                {activeTab === 'assignments' && <AssignmentsTab classData={classData} />}
                {activeTab === 'attendance' && <AttendanceTab classData={classData} />}
                {activeTab === 'people' && <PeopleTab classData={classData} />}
            </main>
        </div>
    );
}

function TabButton({ icon, label, isActive, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 pb-3 px-2 border-b-2 transition font-medium text-sm whitespace-nowrap
      ${isActive ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
            {icon} {label}
        </button>
    );
}
