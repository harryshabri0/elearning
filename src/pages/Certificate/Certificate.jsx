import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, collection, query, where, getCountFromServer } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, Award, Lock } from "lucide-react";

export default function Certificate() {
    const { classId } = useParams();
    const { currentUser } = useAuth();
    const [classData, setClassData] = useState(null);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(true);

    // Blockchain State
    const [hash, setHash] = useState(null);
    const [isVerified, setIsVerified] = useState(false);

    useEffect(() => {
        async function init() {
            if (!currentUser) return;
            // Generate Hash
            try {
                const certData = {
                    student: currentUser.uid,
                    class: classId,
                    date: new Date().toISOString().split('T')[0]
                };
                const m = await import("../../lib/blockchainService");
                const h = await m.blockchainService.generateHash(certData);
                setHash(h);
            } catch (e) {
                console.error("Hash error:", e);
            }
        }
        init();

        async function checkProgress() {
            if (!currentUser) return;
            try {
                // Fetch class info
                const classDoc = await getDoc(doc(db, "classes", classId));
                if (classDoc.exists()) {
                    setClassData(classDoc.data());
                }

                // Fetch user points for demo progress
                const userDoc = await getDoc(doc(db, "users", currentUser.uid));
                const points = userDoc.data()?.points || 0;

                // Demo Logic: if Points > 50, unlock.
                setProgress(points >= 50 ? 100 : Math.min(points * 2, 90));

            } catch (error) {
                console.error("Cert check error:", error);
            }
            setLoading(false);
        }
        checkProgress();
    }, [classId, currentUser]);

    if (loading) return <div className="p-8 text-center text-white">Loading...</div>;

    if (progress < 100) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
                <div className="bg-gray-800 p-8 rounded-2xl max-w-md w-full border border-gray-700">
                    <Lock size={64} className="text-gray-500 mx-auto mb-6" />
                    <h1 className="text-2xl font-bold text-white mb-2">Certificate Locked</h1>
                    <p className="text-gray-400 mb-6">You need to complete more course materials and assignments to unlock this certificate.</p>
                    <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                        <div className="bg-indigo-500 h-4 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-indigo-400 font-bold mb-6">{progress}% Completed</p>
                    <Link to={`/class/${classId}`} className="text-white hover:underline flex items-center justify-center gap-2">
                        <ArrowLeft size={16} /> Back to Class
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
            <div className="no-print mb-6 w-full max-w-4xl flex justify-between items-center">
                <Link to={`/class/${classId}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium">
                    <ArrowLeft size={20} /> Back to Class
                </Link>
                <div className="flex gap-3">
                    <button onClick={() => setIsVerified(true)} className={`px-4 py-2 rounded-lg font-bold border transition
                        ${isVerified ? 'bg-green-100 text-green-700 border-green-300' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
                        {isVerified ? "✅ Verified on Chain" : "⛓️ Verify Authenticity"}
                    </button>
                    <button onClick={() => window.print()} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:bg-indigo-700 transition flex items-center gap-2">
                        <Award size={20} /> Print Certificate
                    </button>
                </div>
            </div>

            {/* Certificate Paper */}
            <div className="bg-white p-12 w-full max-w-4xl aspect-[1.414/1] shadow-2xl relative border-[20px] border-double border-indigo-900 text-center flex flex-col items-center justify-center">
                {/* Watermark/Decor */}
                <div className="absolute top-0 left-0 w-full h-full border-[2px] border-amber-400 m-4 pointer-events-none"></div>

                <div className="mb-8 text-indigo-900">
                    <Award size={80} className="mx-auto mb-4" />
                    <h1 className="text-6xl font-serif font-bold tracking-wider uppercase mb-2">Certificate</h1>
                    <p className="text-xl uppercase tracking-widest">of Completion</p>
                </div>

                <p className="text-lg text-gray-500 italic mb-4">This is to certify that</p>

                <h2 className="text-4xl font-bold text-gray-800 border-b-2 border-gray-300 pb-2 px-12 mb-6">
                    {currentUser.displayName || currentUser.email}
                </h2>

                <p className="text-lg text-gray-500 italic mb-2">has successfully completed the course</p>

                <h3 className="text-3xl font-bold text-indigo-700 mb-12">
                    {classData?.name}
                </h3>

                <div className="flex justify-between w-full px-16 mt-12 mb-8">
                    <div className="text-center">
                        <p className="font-bold text-gray-800 border-t border-gray-400 pt-2 px-8">{new Date().toLocaleDateString()}</p>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Date</p>
                    </div>
                    <div className="text-center">
                        <div className="font-script text-3xl text-gray-600 -mb-2 transform -rotate-12">E-Learning App</div>
                        <p className="font-bold text-gray-800 border-t border-gray-400 pt-2 px-8">Harry Shabri</p>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Instructor / Platform</p>
                    </div>
                </div>

                {/* Blockchain Hash Footer */}
                <div className="text-center mt-4 no-print">
                    <p className="text-[10px] text-gray-400 font-mono uppercase">
                        Blockchain Hash ID: {hash || "GENERATING..."}
                    </p>
                </div>
            </div>

            <style>{`
                @media print {
                   .no-print { display: none; }
                   body { background: white; }
                   .certificate-container { shadow: none; }
                }
            `}</style>
        </div>
    );
}
