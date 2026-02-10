import { Link } from 'react-router-dom';
import { Users, MoreVertical } from 'lucide-react';

export default function ClassCard({ classData }) {
    // Generate a consistent gradient based on subject char code or similar (optional visual flair)
    const gradients = [
        "from-blue-500 to-cyan-400",
        "from-purple-500 to-pink-400",
        "from-orange-500 to-red-400",
        "from-green-500 to-emerald-400"
    ];
    const gradient = gradients[classData.name.length % gradients.length];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition group">
            <div className={`h-24 bg-gradient-to-r ${gradient} p-4 relative`}>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition">
                    <button className="text-white hover:bg-white/20 p-1 rounded">
                        <MoreVertical size={20} />
                    </button>
                </div>
                <h3 className="text-white font-bold text-xl truncate">{classData.name}</h3>
                <p className="text-white/90 text-sm truncate">{classData.subject}</p>
            </div>
            <div className="p-4">
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 min-h-[40px]">
                    {classData.description || "Tidak ada deskripsi."}
                </p>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <Users size={16} />
                        <span>{classData.students?.length || 0} Siswa</span>
                    </div>

                    <Link
                        to={`/dashboard/class/${classData.id}`}
                        className="text-indigo-600 font-medium text-sm hover:underline"
                    >
                        Buka Kelas &rarr;
                    </Link>
                </div>
            </div>
        </div>
    );
}
