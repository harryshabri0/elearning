import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function PeopleTab({ classData }) {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchStudents() {
            if (!classData.students || classData.students.length === 0) return;
            setLoading(true);
            try {
                // Fetch each student's data. 
                // Note: For large classes, 'in' query is better, but this works for MVP guarantees order.
                const studentPromises = classData.students.map(uid => getDoc(doc(db, "users", uid)));
                const studentSnapshots = await Promise.all(studentPromises);

                const studentList = studentSnapshots.map(snap => {
                    if (snap.exists()) {
                        return { id: snap.id, ...snap.data() };
                    }
                    return { id: snap.id, name: "Unknown User" };
                });
                setStudents(studentList);
            } catch (err) {
                console.error("Error fetching students:", err);
            }
            setLoading(false);
        }

        fetchStudents();
    }, [classData.students]);

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-800">Guru</h3>
            <div className="flex items-center gap-3 p-3 border-b border-gray-100">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                    {classData.teacherName?.[0] || "G"}
                </div>
                <span className="font-medium text-gray-700">{classData.teacherName || "Guru"}</span>
            </div>

            <h3 className="text-lg font-bold text-gray-800 mt-8">Siswa ({classData.students?.length || 0})</h3>
            <div className="space-y-2">
                {loading ? (
                    <p className="text-gray-400 text-sm">Memuat data siswa...</p>
                ) : (
                    <>
                        {students.map((student) => (
                            <div key={student.id} className="flex items-center gap-3 p-3 border-b border-gray-50 bg-white hover:bg-gray-50 transition rounded-lg">
                                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                                    {student.name?.[0] || "S"}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-gray-800 font-medium">{student.name}</span>
                                    <span className="text-xs text-gray-400">{student.email}</span>
                                </div>
                            </div>
                        ))}
                        {(!classData.students || classData.students.length === 0) && (
                            <p className="text-gray-400 text-sm italic">Belum ada siswa bergabung.</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
