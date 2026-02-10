import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { collection, getDocs, deleteDoc, doc, updateDoc, addDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Users, BookOpen, Trash2, Plus, LogOut, ShieldAlert, Edit2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
    const { currentUser, logout, adminCreateUser, userRole } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview'); // overview | users | classes
    const [stats, setStats] = useState({ users: 0, classes: 0 });
    const [users, setUsers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- MODAL & FORM STATES ---
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null); // null = create mode (though create is separate atm), object = edit
    const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'siswa', points: 0 });

    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [classForm, setClassForm] = useState({ name: '', subject: '', code: '', teacherId: '' });


    useEffect(() => {
        if (userRole && userRole !== 'admin') {
            navigate('/dashboard'); // Kick non-admins
        }
        fetchData();
    }, [userRole]);

    async function fetchData() {
        setLoading(true);
        // Fetch Users
        const usersSnap = await getDocs(collection(db, "users"));
        const usersList = usersSnap.docs.map(d => ({ uid: d.id, ...d.data() })); // Include UID
        setUsers(usersList);

        // Fetch Classes
        const classesSnap = await getDocs(collection(db, "classes"));
        const classesList = classesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        setClasses(classesList);

        setStats({
            users: usersSnap.size,
            classes: classesSnap.size
        });
        setLoading(false);
    }

    // --- USER ACTIONS ---

    // Open User Modal (Create or Edit)
    function openEditUser(user) {
        setEditingUser(user);
        setUserForm({ name: user.name, email: user.email, role: user.role, points: user.points || 0 });
        setIsUserModalOpen(true);
    }

    async function handleUpdateUser(e) {
        e.preventDefault();
        try {
            await updateDoc(doc(db, "users", editingUser.uid), {
                name: userForm.name,
                role: userForm.role,
                points: Number(userForm.points)
            });
            alert("User updated!");
            setIsUserModalOpen(false);
            fetchData();
        } catch (err) {
            alert("Error updating user: " + err.message);
        }
    }

    async function handleDeleteUser(uid) {
        if (!confirm("Are you sure? This deletes the USER DATA only. The login account will remain (requires manual Firebase Console deletion).")) return;
        try {
            await deleteDoc(doc(db, "users", uid));
            alert("User data deleted.");
            fetchData();
        } catch (err) {
            alert("Error deleting user: " + err.message);
        }
    }

    // Existing Create User
    const [newUserState, setNewUserState] = useState({ name: '', email: '', password: '', role: 'siswa' });
    async function handleCreateUser(e) {
        e.preventDefault();
        if (!confirm(`Create new ${newUserState.role}: ${newUserState.email}?`)) return;

        try {
            await adminCreateUser(newUserState.email, newUserState.password, newUserState.role, newUserState.name);
            alert("User created successfully!");
            setNewUserState({ name: '', email: '', password: '', role: 'siswa' }); // Reset
            fetchData();
        } catch (err) {
            alert("Error: " + err.message);
        }
    }


    // --- CLASS ACTIONS ---

    function openCreateClass() {
        setEditingClass(null);
        setClassForm({ name: '', subject: '', code: '', teacherId: '' });
        setIsClassModalOpen(true);
    }

    function openEditClass(cls) {
        setEditingClass(cls);
        setClassForm({ name: cls.name, subject: cls.subject, code: cls.code, teacherId: cls.teacherId });
        setIsClassModalOpen(true);
    }

    async function handleSaveClass(e) {
        e.preventDefault();
        try {
            if (editingClass) {
                // Update
                await updateDoc(doc(db, "classes", editingClass.id), classForm);
                alert("Class updated!");
            } else {
                // Create
                await addDoc(collection(db, "classes"), {
                    ...classForm,
                    createdAt: new Date()
                });
                alert("Class created!");
            }
            setIsClassModalOpen(false);
            fetchData();
        } catch (err) {
            alert("Error saving class: " + err.message);
        }
    }

    async function handleDeleteClass(classId) {
        if (!confirm("Are you sure? This will delete the class and cannot be undone.")) return;
        try {
            await deleteDoc(doc(db, "classes", classId));
            alert("Class deleted.");
            fetchData();
        } catch (err) {
            alert("Error deleting class.");
        }
    }

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    // Filter teachers for dropdown
    const teachers = users.filter(u => u.role === 'guru' || u.role === 'admin');

    return (
        <div className="min-h-screen bg-gray-100 flex font-inter">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white p-6 hidden md:block">
                <div className="text-2xl font-bold mb-8 flex items-center gap-2">
                    <ShieldAlert className="text-red-500" /> Admin
                </div>
                <nav className="space-y-2">
                    <button onClick={() => setActiveTab('overview')} className={`w-full text-left px-4 py-2 rounded transition-colors ${activeTab === 'overview' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}>Overview</button>
                    <button onClick={() => setActiveTab('users')} className={`w-full text-left px-4 py-2 rounded transition-colors ${activeTab === 'users' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}>User Management</button>
                    <button onClick={() => setActiveTab('classes')} className={`w-full text-left px-4 py-2 rounded transition-colors ${activeTab === 'classes' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}>Class Management</button>
                </nav>
                <div className="absolute bottom-6 w-52">
                    <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 p-8 overflow-y-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-8 capitalize">{activeTab}</h1>

                {/* OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm flex items-center gap-4 border border-gray-100">
                            <div className="p-4 bg-blue-100 text-blue-600 rounded-full"><Users size={32} /></div>
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Users</p>
                                <h3 className="text-3xl font-bold text-gray-900">{stats.users}</h3>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm flex items-center gap-4 border border-gray-100">
                            <div className="p-4 bg-purple-100 text-purple-600 rounded-full"><BookOpen size={32} /></div>
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Classes</p>
                                <h3 className="text-3xl font-bold text-gray-900">{stats.classes}</h3>
                            </div>
                        </div>
                    </div>
                )}

                {/* USERS */}
                {activeTab === 'users' && (
                    <div className="space-y-8">
                        {/* Create User Section */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 text-lg"><Plus size={20} className="text-indigo-600" /> Create New User</h3>
                            <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <input required placeholder="Full Name" className="border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newUserState.name} onChange={e => setNewUserState({ ...newUserState, name: e.target.value })} />
                                <input required placeholder="Email" type="email" className="border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newUserState.email} onChange={e => setNewUserState({ ...newUserState, email: e.target.value })} />
                                <input required placeholder="Password" type="password" className="border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newUserState.password} onChange={e => setNewUserState({ ...newUserState, password: e.target.value })} />
                                <select className="border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={newUserState.role} onChange={e => setNewUserState({ ...newUserState, role: e.target.value })}>
                                    <option value="siswa">Siswa</option>
                                    <option value="guru">Guru</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <button type="submit" className="bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm">Create User</button>
                            </form>
                        </div>

                        {/* User List */}
                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                                <h3 className="font-bold text-gray-700">All Users</h3>
                            </div>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 border-b text-gray-500 uppercase tracking-wider text-xs">
                                    <tr>
                                        <th className="p-4 font-semibold">Name</th>
                                        <th className="p-4 font-semibold">Email</th>
                                        <th className="p-4 font-semibold">Role</th>
                                        <th className="p-4 font-semibold">Points</th>
                                        <th className="p-4 font-semibold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {users.map(u => (
                                        <tr key={u.uid} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">{u.name}</td>
                                            <td className="p-4 text-gray-500">{u.email}</td>
                                            <td className="p-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                                                    ${u.role === 'admin' ? 'bg-red-100 text-red-700' :
                                                        u.role === 'guru' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-600 font-mono">{u.points} XP</td>
                                            <td className="p-4 text-right flex justify-end gap-2">
                                                <button onClick={() => openEditUser(u)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDeleteUser(u.uid)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* CLASSES */}
                {activeTab === 'classes' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-gray-800">Class Management</h2>
                            <button onClick={openCreateClass} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm font-medium">
                                <Plus size={18} /> Add New Class
                            </button>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 border-b text-gray-500 uppercase tracking-wider text-xs">
                                    <tr>
                                        <th className="p-4 font-semibold">Class Name</th>
                                        <th className="p-4 font-semibold">Subject</th>
                                        <th className="p-4 font-semibold">Code</th>
                                        <th className="p-4 font-semibold">Teacher</th>
                                        <th className="p-4 font-semibold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {classes.map(c => {
                                        const teacher = users.find(u => u.uid === c.teacherId);
                                        return (
                                            <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="p-4 font-bold text-gray-900">{c.name}</td>
                                                <td className="p-4 text-gray-600">{c.subject}</td>
                                                <td className="p-4 font-mono text-indigo-600 bg-indigo-50 inline-block m-2 rounded px-2 py-0.5 text-xs">{c.code}</td>
                                                <td className="p-4 text-gray-600">
                                                    {teacher ? (
                                                        <span className="flex items-center gap-1">
                                                            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                                                {teacher.name.charAt(0)}
                                                            </div>
                                                            {teacher.name}
                                                        </span>
                                                    ) : <span className="text-red-400 italic">Unknown ({c.teacherId?.slice(0, 6)}...)</span>}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => openEditClass(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => handleDeleteClass(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            {classes.length === 0 && <div className="p-8 text-center text-gray-400">No classes found. Create one!</div>}
                        </div>
                    </div>
                )}
            </main>

            {/* --- MODALS --- */}

            {/* Edit User Modal */}
            {isUserModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">Edit User</h3>
                            <button onClick={() => setIsUserModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleUpdateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input required className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email (Read Only)</label>
                                <input disabled className="w-full border p-2.5 rounded-lg bg-gray-100 text-gray-500" value={userForm.email} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                <select className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                                    <option value="siswa">Siswa</option>
                                    <option value="guru">Guru</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Points</label>
                                <input type="number" className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={userForm.points} onChange={e => setUserForm({ ...userForm, points: e.target.value })} />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Class Modal (Create & Edit) */}
            {isClassModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">{editingClass ? 'Edit Class' : 'Create New Class'}</h3>
                            <button onClick={() => setIsClassModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSaveClass} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
                                <input required placeholder="e.g. Mathematics 101" className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                <input required placeholder="e.g. Math" className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={classForm.subject} onChange={e => setClassForm({ ...classForm, subject: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Class Code</label>
                                <input required placeholder="Unique Code (e.g. M101)" className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono" value={classForm.code} onChange={e => setClassForm({ ...classForm, code: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                                <select required className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={classForm.teacherId} onChange={e => setClassForm({ ...classForm, teacherId: e.target.value })}>
                                    <option value="">-- Select Teacher --</option>
                                    {teachers.map(t => (
                                        <option key={t.uid} value={t.uid}>{t.name} ({t.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsClassModalOpen(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg">{editingClass ? 'Update Class' : 'Create Class'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
