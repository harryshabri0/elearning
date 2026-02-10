import { useState } from 'react';
import { useClass } from '../../context/ClassContext';
import { X, Plus } from 'lucide-react';

export default function CreateClassModal({ isOpen, onClose, onClassCreated }) {
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const { createClass } = useClass();

    if (!isOpen) return null;

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        try {
            await createClass(name, subject, desc);
            onClassCreated();
            onClose();
            // Reset form
            setName('');
            setSubject('');
            setDesc('');
        } catch (error) {
            alert("Failed to create class: " + error.message);
        }
        setLoading(false);
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Buat Kelas Baru</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nama Kelas</label>
                        <input
                            required
                            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="Contoh: XII IPA 1"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mata Pelajaran</label>
                        <input
                            required
                            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="Contoh: Fisika"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Deskripsi (Opsional)</label>
                        <textarea
                            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            rows={3}
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                        />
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
                            {loading ? 'Creating...' : <><Plus size={18} /> Buat Kelas</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
