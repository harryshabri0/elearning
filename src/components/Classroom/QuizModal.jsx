import { useState, useEffect } from "react";
import { useAntiCheat } from "../../hooks/useAntiCheat";
import { AlertTriangle, Plus, Trash2, CheckCircle, XCircle } from "lucide-react";
import { collection, addDoc, getDocs, query, where, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../context/AuthContext";

export default function QuizModal({ isOpen, onClose, classId }) {
    const { userRole, auth } = useAuth();
    const { violationCount, resetViolations } = useAntiCheat();

    // Modes: 'list', 'create', 'taking', 'result'
    const [mode, setMode] = useState('list');
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(false);

    // Create Quiz State
    const [newQuizTitle, setNewQuizTitle] = useState("");
    const [newQuestions, setNewQuestions] = useState([
        { id: 1, text: "", options: ["", "", "", ""], correct: "" }
    ]);

    // Taking Quiz State
    const [currentQuiz, setCurrentQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    useEffect(() => {
        if (isOpen) {
            fetchQuizzes();
            setMode(userRole === 'guru' ? 'list' : 'list');
            resetViolations();
        }
    }, [isOpen, classId]);

    async function fetchQuizzes() {
        setLoading(true);
        try {
            const q = query(collection(db, "quizzes"), where("classId", "==", classId));
            const snap = await getDocs(q);
            setQuizzes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (err) {
            console.error("Error fetching quizzes:", err);
        }
        setLoading(false);
    }

    // --- TEACHER: CREATE QUIZ ---

    function handleAddQuestion() {
        // Initialize with exactly 4 empty options
        setNewQuestions([...newQuestions, { id: Date.now(), text: "", options: ["", "", "", ""], correct: "" }]);
    }

    function handleRemoveQuestion(id) {
        setNewQuestions(newQuestions.filter(q => q.id !== id));
    }

    function handleQuestionChange(id, field, value) {
        setNewQuestions(newQuestions.map(q => q.id === id ? { ...q, [field]: value } : q));
    }

    function handleOptionChange(qId, optIdx, value) {
        setNewQuestions(newQuestions.map(q => {
            if (q.id !== qId) return q;
            const newOpts = [...q.options];
            newOpts[optIdx] = value;
            // If this option was the correct answer, update the correct answer text too? 
            // Better: 'correct' stores the text value. If text changes, we must ensure correct value matches? 
            // Simpler: Store the index of valid answer? 
            // For now: We store the text value in 'correct'. User must select correct AFTER typing options.
            // If they change text of correct option, they might need to re-select it. 
            // IMPROVEMENT: Let's auto-update 'correct' if the index matches.
            let newCorrect = q.correct;
            if (q.correct === q.options[optIdx]) {
                newCorrect = value;
            }

            return { ...q, options: newOpts, correct: newCorrect };
        }));
    }

    // Helper to set correct answer by Index
    function setCorrectAnswer(qId, optionValue) {
        setNewQuestions(newQuestions.map(q => q.id === qId ? { ...q, correct: optionValue } : q));
    }

    async function handleSaveQuiz() {
        if (!newQuizTitle || newQuestions.length === 0) return alert("Please fill title and questions");

        // Validate
        for (let q of newQuestions) {
            if (!q.text) return alert("All questions must have text");
            if (q.options.some(o => !o)) return alert("All 4 options must be filled for every question");
            if (!q.correct) return alert("Every question must have a correct answer selected");
        }

        try {
            await addDoc(collection(db, "quizzes"), {
                classId,
                title: newQuizTitle,
                questions: newQuestions,
                createdAt: serverTimestamp(),
                createdBy: auth.currentUser.uid
            });
            alert("Quiz Created!");
            setMode('list');
            fetchQuizzes();
            setNewQuizTitle("");
            setNewQuestions([{ id: 1, text: "", options: ["", "", "", ""], correct: "" }]);
        } catch (err) {
            alert("Error creating quiz: " + err.message);
        }
    }

    // --- STUDENT: TAKE QUIZ ---

    function startQuiz(quiz) {
        setCurrentQuiz(quiz);
        setAnswers({});
        setSubmitted(false);
        setScore(0);
        resetViolations();
        setMode('taking');
    }

    async function handleSubmitQuiz() {
        setSubmitted(true);
        let correctCount = 0;
        currentQuiz.questions.forEach(q => {
            if (answers[q.id] === q.correct) correctCount++;
        });
        setScore(correctCount);

        // Save Result
        try {
            await addDoc(collection(db, "quiz_results"), {
                quizId: currentQuiz.id,
                studentId: auth.currentUser.uid,
                score: correctCount,
                totalQuestions: currentQuiz.questions.length,
                violations: violationCount,
                submittedAt: serverTimestamp()
            });
        } catch (err) {
            console.error("Error saving result", err);
        }
    }


    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl animate-in fade-in zoom-in max-h-[90vh] overflow-y-auto">

                {mode === 'list' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Available Quizzes</h3>
                            {userRole === 'guru' && (
                                <button onClick={() => setMode('create')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                    <Plus size={16} /> Create Quiz
                                </button>
                            )}
                        </div>
                        {loading && <p>Loading...</p>}
                        <div className="space-y-3">
                            {quizzes.length === 0 && !loading && <p className="text-gray-500">No quizzes available.</p>}
                            {quizzes.map(q => (
                                <div key={q.id} className="border p-4 rounded-lg flex justify-between items-center hover:bg-gray-50">
                                    <div>
                                        <h4 className="font-bold">{q.title}</h4>
                                        <p className="text-sm text-gray-500">{q.questions?.length} Questions</p>
                                    </div>
                                    <button onClick={() => startQuiz(q)} className="text-indigo-600 font-bold hover:underline">
                                        {userRole === 'guru' ? 'Preview' : 'Start'}
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={onClose} className="mt-6 text-gray-500 hover:text-gray-800">Close</button>
                    </div>
                )}

                {mode === 'create' && (
                    <div className="space-y-6">
                        <div className="flex justify-between">
                            <h3 className="text-xl font-bold">Create New Quiz</h3>
                            <button onClick={() => setMode('list')} className="text-gray-500">Cancel</button>
                        </div>
                        <input
                            className="w-full border p-2 rounded text-lg font-bold"
                            placeholder="Quiz Title"
                            value={newQuizTitle}
                            onChange={e => setNewQuizTitle(e.target.value)}
                        />

                        <div className="space-y-6">
                            {newQuestions.map((q, qIdx) => (
                                <div key={q.id} className="p-4 border rounded-lg bg-gray-50 relative">
                                    <button onClick={() => handleRemoveQuestion(q.id)} className="absolute top-2 right-2 text-red-500"><Trash2 size={16} /></button>
                                    <div className="mb-4">
                                        <label className="block text-sm font-bold mb-1">Question {qIdx + 1}</label>
                                        <input className="w-full border p-2 rounded" value={q.text} onChange={e => handleQuestionChange(q.id, 'text', e.target.value)} placeholder="Enter question..." />
                                    </div>
                                    <div className="space-y-2 pl-4">
                                        <p className="text-xs font-bold text-gray-500 mb-1">Options (Select the correct answer):</p>
                                        {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className="flex gap-2 items-center">
                                                <input
                                                    type="radio"
                                                    checked={q.correct === opt && opt !== ""}
                                                    onChange={() => setCorrectAnswer(q.id, opt)}
                                                    name={`correct-${q.id}`}
                                                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                                                    title="Mark as correct answer"
                                                />
                                                <span className="font-mono text-gray-500 w-6">{String.fromCharCode(65 + optIdx)}.</span>
                                                <input
                                                    className={`flex-1 border p-1 rounded text-sm ${q.correct === opt && opt !== "" ? 'border-green-500 bg-green-50 font-medium' : ''}`}
                                                    value={opt}
                                                    onChange={e => handleOptionChange(q.id, optIdx, e.target.value)}
                                                    placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button onClick={handleAddQuestion} className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-500 hover:border-indigo-500 hover:text-indigo-500 font-bold">
                            + Add Question
                        </button>

                        <button onClick={handleSaveQuiz} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-indigo-700">
                            Save Quiz
                        </button>
                    </div>
                )}

                {mode === 'taking' && currentQuiz && (
                    <div>
                        {/* Anti-Cheat Header */}
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6 flex items-center gap-3">
                            <AlertTriangle className="text-red-600" size={24} />
                            <div className="flex-1">
                                <h4 className="font-bold text-red-800">Anti-Cheat Active</h4>
                                <p className="text-sm text-red-600">
                                    Tab Switches Detected: <span className="font-bold text-xl">{violationCount}</span>
                                </p>
                            </div>
                        </div>

                        <h3 className="text-2xl font-bold mb-6">{currentQuiz.title}</h3>

                        <div className="space-y-8">
                            {currentQuiz.questions.map((q, idx) => (
                                <div key={q.id}>
                                    <p className="font-bold text-lg mb-2">{idx + 1}. {q.text}</p>
                                    <div className="space-y-2">
                                        {q.options.map(opt => (
                                            <label key={opt} className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer hover:bg-gray-50
                                                ${submitted && opt === q.correct ? 'bg-green-100 border-green-300' : ''}
                                                ${submitted && opt !== q.correct && answers[q.id] === opt ? 'bg-red-100 border-red-300' : ''}
                                            `}>
                                                <input
                                                    type="radio"
                                                    name={`q-${q.id}`}
                                                    value={opt}
                                                    disabled={submitted}
                                                    onChange={() => setAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                                />
                                                <span>{opt}</span>
                                                {submitted && opt === q.correct && <CheckCircle size={16} className="text-green-600 ml-auto" />}
                                                {submitted && opt !== q.correct && answers[q.id] === opt && <XCircle size={16} className="text-red-600 ml-auto" />}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 flex justify-end gap-4">
                            {!submitted ? (
                                <button onClick={handleSubmitQuiz} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg">
                                    Submit Quiz
                                </button>
                            ) : (
                                <div className="flex items-center gap-4 w-full justify-between bg-gray-100 p-4 rounded-xl">
                                    <div className="text-xl font-bold">Score: {score} / {currentQuiz.questions.length}</div>
                                    <button onClick={() => setMode('list')} className="text-gray-600 font-bold hover:underline">Back to List</button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
