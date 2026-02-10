import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useClass, ClassProvider } from "../../context/ClassContext";
import { useNotification } from "../../context/NotificationContext"; // Import Context
import { LogOut, Plus, Search, Bell } from 'lucide-react'; // Import Bell
import { useNavigate } from "react-router-dom";
import ClassCard from "../../components/Dashboard/ClassCard";
import CreateClassModal from "../../components/Dashboard/CreateClassModal";
import JoinClassModal from "../../components/Dashboard/JoinClassModal";
import ActivityLog from "../../components/Dashboard/ActivityLog";
import GamificationBar from "../../components/Dashboard/GamificationBar";

function DashboardContent() {
    const { currentUser, userRole, logout } = useAuth();
    const { classes, fetchClasses } = useClass();
    const { notifications, unreadCount, markAsRead } = useNotification(); // Use Context
    const navigate = useNavigate();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

    useEffect(() => {
        if (userRole === 'admin') {
            navigate('/admin', { replace: true });
        } else {
            fetchClasses(userRole);
        }
    }, [userRole, navigate]);

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch {
            console.error("Failed to log out");
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar simplified */}
            <aside className="w-64 bg-white border-r border-gray-200 p-4 hidden md:block">
                <div className="text-2xl font-bold text-indigo-600 mb-8 flex items-center gap-2">
                    <span>⚡ E-Learn</span>
                </div>
                <div className="mb-6 px-2">
                    <GamificationBar />
                </div>
                <nav className="space-y-2">
                    <div className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg font-medium">Overview</div>
                    <div className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">Kelas Saya</div>
                    <div className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">Tugas</div>
                    {userRole === 'guru' && (
                        <div className="mt-8">
                            <div className="text-xs font-semibold text-gray-400 uppercase mb-2">Guru Menu</div>
                            <div onClick={() => setIsCreateModalOpen(true)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer flex items-center gap-2">
                                <Plus size={16} /> Buat Kelas
                            </div>
                            <div className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">Rekap Nilai</div>
                        </div>
                    )}
                </nav>

                <div className="absolute bottom-4 w-56">
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full transition">
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Dashboard {userRole === 'guru' ? 'Guru' : 'Siswa'}
                        </h1>
                        <p className="text-gray-500">Selamat datang kembali, {currentUser?.email}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Notification Bell */}
                        <div className="relative group">
                            <button className="relative p-2 rounded-full hover:bg-gray-100 transition">
                                <Bell size={24} className="text-gray-600" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>

                            {/* Dropdown */}
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 hidden group-hover:block z-50">
                                <div className="p-4 border-b border-gray-100 font-bold text-gray-700 flex justify-between">
                                    <span>Notifications</span>
                                    <span className="text-xs font-normal text-gray-500">{notifications.length} recent</span>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-4 text-center text-gray-400 text-sm">No notifications</div>
                                    ) : (
                                        notifications.map(n => (
                                            <div key={n.id}
                                                onClick={() => markAsRead(n.id)}
                                                className={`p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 ${!n.read ? 'bg-indigo-50' : ''}`}>
                                                <p className="text-sm font-semibold text-gray-800">{n.title}</p>
                                                <p className="text-xs text-gray-500 mt-1">{n.message}</p>
                                                <p className="text-[10px] text-gray-400 mt-2 text-right">{new Date(n.createdAt?.seconds * 1000).toLocaleTimeString()}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {userRole === 'siswa' && (
                            <button
                                onClick={() => setIsJoinModalOpen(true)}
                                className="bg-white border-2 border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-indigo-50 transition"
                            >
                                Join Kelas
                            </button>
                        )}
                        {userRole === 'guru' && (
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2 shadow-lg shadow-indigo-200"
                            >
                                <Plus size={20} /> Buat Kelas Baru
                            </button>
                        )}
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold border border-indigo-200">
                            {currentUser?.email?.[0].toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-gray-500 mb-2 font-medium">Total Kelas</div>
                        <div className="text-3xl font-bold text-gray-800">{classes.length}</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-gray-500 mb-2 font-medium">Tugas Pending</div>
                        <div className="text-3xl font-bold text-gray-800">0</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-gray-500 mb-2 font-medium">Kehadiran</div>
                        <div className="text-3xl font-bold text-green-600">- %</div>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Col: Classes */}
                    <div className="lg:col-span-2">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Kelas Saya</h2>
                        {classes.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                                <p className="text-gray-500 mb-4">Belum ada kelas yang diikuti/dibuat.</p>
                                {userRole === 'guru' ? (
                                    <button onClick={() => setIsCreateModalOpen(true)} className="text-indigo-600 font-medium hover:underline">
                                        Buat kelas pertama Anda
                                    </button>
                                ) : (
                                    <button onClick={() => setIsJoinModalOpen(true)} className="text-indigo-600 font-medium hover:underline">
                                        Gabung ke kelas sekarang
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {classes.map(cls => (
                                    <ClassCard key={cls.id} classData={cls} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Col: Activity Log */}
                    <div className="lg:col-span-1">
                        <ActivityLog />
                    </div>
                </div>

                <CreateClassModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onClassCreated={() => fetchClasses(userRole)}
                />

                <JoinClassModal
                    isOpen={isJoinModalOpen}
                    onClose={() => setIsJoinModalOpen(false)}
                    onClassJoined={() => fetchClasses(userRole)}
                />
            </main>
        </div>
    );
}

export default function Dashboard() {
    return (
        <ClassProvider>
            <DashboardContent />
        </ClassProvider>
    );
}
