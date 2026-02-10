import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Calendar, UserCheck, CheckCircle } from "lucide-react";
import { collection, addDoc, query, where, getDocs, orderBy, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function AttendanceTab({ classData }) {
    const { userRole, currentUser } = useAuth();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchSessions();
    }, [classData.id]);

    async function fetchSessions() {
        try {
            const q = query(
                collection(db, "attendance_sessions"),
                where("classId", "==", classData.id),
                orderBy("createdAt", "desc")
            );
            const snapshot = await getDocs(q);
            setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
            console.error("Attendance fetch error:", err);
        }
    }

    async function createSession() {
        if (!confirm("Buka sesi absensi untuk hari ini?")) return;
        setLoading(true);
        const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Blockchain Immutability
        const hash = await import("../../lib/blockchainService").then(m => m.blockchainService.generateHash({
            classId: classData.id,
            date: today,
            timestamp: new Date().toISOString()
        }));

        await addDoc(collection(db, "attendance_sessions"), {
            classId: classData.id,
            date: today,
            isActive: true, // simplified logic
            attendees: [],
            hash: hash, // Immutable Log ID
            createdAt: new Date()
        });
        fetchSessions();
        setLoading(false);
    }

    async function markPresent(sessionId) {
        setLoading(true);
        const sessionRef = doc(db, "attendance_sessions", sessionId);
        await updateDoc(sessionRef, {
            attendees: arrayUnion(currentUser.uid)
        });
        fetchSessions();
        setLoading(false);
    }

    // Rekap Logic
    const [viewMode, setViewMode] = useState('sessions'); // sessions | rekap

    // Calculate stats
    // Note: ideally we fetch student names. For MVP we use the UID list from classData.
    const studentStats = classData.students?.map(studentId => {
        const presentCount = sessions.filter(s => s.attendees.includes(studentId)).length;
        return {
            id: studentId,
            present: presentCount,
            total: sessions.length,
            percentage: sessions.length ? Math.round((presentCount / sessions.length) * 100) : 0
        };
    }) || [];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Presensi Kelas</h3>
                <div className="flex gap-2">
                    {userRole === 'guru' && (
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode('sessions')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'sessions' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
                            >
                                Sesi
                            </button>
                            <button
                                onClick={() => setViewMode('rekap')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'rekap' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
                            >
                                Rekap
                            </button>
                        </div>
                    )}
                    {userRole === 'guru' && viewMode === 'sessions' && (
                        <button
                            onClick={createSession}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                        >
                            <Calendar size={16} /> Buka Absensi
                        </button>
                    )}
                </div>
            </div>

            {viewMode === 'rekap' ? (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-gray-700">Student ID</th>
                                <th className="px-6 py-4 font-semibold text-gray-700 text-center">Hadir</th>
                                <th className="px-6 py-4 font-semibold text-gray-700 text-center">Total Sesi</th>
                                <th className="px-6 py-4 font-semibold text-gray-700 text-center">% Kehadiran</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {studentStats.map(stat => (
                                <tr key={stat.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{stat.id}</td>
                                    <td className="px-6 py-4 text-center">{stat.present}</td>
                                    <td className="px-6 py-4 text-center">{stat.total}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold
                       ${stat.percentage >= 80 ? 'bg-green-100 text-green-700' :
                                                stat.percentage >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                            {stat.percentage}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {studentStats.length === 0 && (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">Belum ada siswa di kelas ini.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="space-y-3">
                    {sessions.map(session => {
                        const isPresent = session.attendees.includes(currentUser.uid);

                        return (
                            <div key={session.id} className="bg-white border border-gray-200 p-4 rounded-xl flex items-center justify-between">
                                <div>
                                    <h4 className="font-semibold text-gray-800">{session.date}</h4>
                                    <p className="text-sm text-gray-500">{session.attendees.length} Siswa Hadir</p>
                                </div>

                                {userRole === 'siswa' && (
                                    <button
                                        onClick={() => markPresent(session.id)}
                                        disabled={isPresent || loading}
                                        className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition
                      ${isPresent
                                                ? 'bg-green-100 text-green-700 cursor-default'
                                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                            }`}
                                    >
                                        {isPresent ? <><CheckCircle size={16} /> Hadir</> : "Konfirmasi Hadir"}
                                    </button>
                                )}
                                {userRole === 'guru' && (
                                    <div className="text-sm text-indigo-600 font-medium cursor-pointer hover:underline">
                                        Detail
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {sessions.length === 0 && <p className="text-center text-gray-500 py-8">Belum ada sesi absensi.</p>}
                </div>
            )}
        </div>
    );
}
