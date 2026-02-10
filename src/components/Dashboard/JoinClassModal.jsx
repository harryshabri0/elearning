import { useState } from 'react';
import { useClass } from '../../context/ClassContext';
import { X, LogIn } from 'lucide-react';

export default function JoinClassModal({ isOpen, onClose, onClassJoined }) {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { joinClass } = useClass();

    if (!isOpen) return null;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await joinClass(code.toUpperCase());
            onClassJoined();
            onClose();
            setCode('');
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Gabung Kelas</h2>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Kode Kelas</label>
                        <input
                            required
                            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 uppercase tracking-widest text-center text-xl font-mono"
                            placeholder="ABCD12"
                            value={code}
                            onChange={e => setCode(e.target.value)}
                            maxLength={6}
                        />
                        <p className="text-xs text-gray-500 mt-2">Minta kode kelas dari gurumu.</p>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                        >
                            {loading ? 'Joining...' : <><LogIn size={18} /> Join Kelas</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
