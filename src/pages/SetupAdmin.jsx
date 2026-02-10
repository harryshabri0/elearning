import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function SetupAdmin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            setError('');
            setLoading(true);
            await signup(email, password, 'admin', name);
            alert("Admin Account Created! Redirecting to login...");
            navigate('/login');
        } catch (err) {
            setError('Failed to create admin: ' + err.message);
        }
        setLoading(false);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-red-50">
            <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-2 border-red-100">
                <h2 className="text-2xl font-bold mb-6 text-center text-red-600">⚡ Setup Initial Admin</h2>
                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text" required placeholder="Display Name"
                        className="w-full px-4 py-2 border rounded"
                        value={name} onChange={e => setName(e.target.value)}
                    />
                    <input
                        type="email" required placeholder="Admin Email"
                        className="w-full px-4 py-2 border rounded"
                        value={email} onChange={e => setEmail(e.target.value)}
                    />
                    <input
                        type="password" required placeholder="Password"
                        className="w-full px-4 py-2 border rounded"
                        value={password} onChange={e => setPassword(e.target.value)}
                    />
                    <button disabled={loading} className="w-full py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700">
                        Create Admin Root User
                    </button>
                </form>
                <div className="mt-4 text-xs text-gray-400 text-center">
                    Warning: Delete this route after use.
                </div>
            </div>
        </div>
    );
}
