import React, { useEffect, useState } from 'react';
import {
    UserPlus,
    MoreVertical,
    Search,
    CheckCircle2,
    XCircle,
    ShieldAlert,
    Trash2,
    Edit,
    X,
    Save,
    Plus
} from 'lucide-react';
import { userService, subjectService } from '../services/api';
import PremiumButton from '../components/common/PremiumButton';

interface User {
    id: string;
    username: string;
    role: string;
    assignedSubjectIds: string[];
}

interface Subject {
    id: string;
    name: string;
}

const UserManagementView: React.FC<{ adminId: string }> = ({ adminId }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [filterRole, setFilterRole] = useState<'All' | 'Assistant' | 'Student'>('All');

    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Form States
    const [newItem, setNewItem] = useState({ username: '', password: '', assignedSubjectIds: [] as string[] });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, subjectsData] = await Promise.all([
                userService.getUsers(adminId),
                subjectService.getAll(adminId)
            ]);
            setUsers(usersData);
            setSubjects(subjectsData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [adminId]);

    const handleAddAssistant = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await userService.addAssistant(adminId, newItem);
            setShowAddModal(false);
            setNewItem({ username: '', password: '', assignedSubjectIds: [] });
            fetchData();
        } catch (error) {
            console.error('Error adding assistant:', error);
            alert('حدث خطأ أثناء إضافة المساعد');
        }
    };

    const handleUpdatePermissions = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;
        try {
            await userService.updatePermissions(adminId, selectedUser.id, selectedUser.role, selectedUser.assignedSubjectIds);
            setShowEditModal(false);
            setSelectedUser(null);
            fetchData();
        } catch (error) {
            console.error('Error updating permissions:', error);
            alert('حدث خطأ أثناء تحديث الصلاحيات');
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
        try {
            await userService.deleteUser(adminId, userId);
            fetchData();
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('حدث خطأ أثناء الحذف');
        }
    };

    const toggleSubjectSelection = (subjectId: string, isForEdit = false) => {
        if (isForEdit && selectedUser) {
            const current = selectedUser.assignedSubjectIds || [];
            const updated = current.includes(subjectId)
                ? current.filter(id => id !== subjectId)
                : [...current, subjectId];
            setSelectedUser({ ...selectedUser, assignedSubjectIds: updated });
        } else {
            const current = newItem.assignedSubjectIds;
            const updated = current.includes(subjectId)
                ? current.filter(id => id !== subjectId)
                : [...current, subjectId];
            setNewItem({ ...newItem, assignedSubjectIds: updated });
        }
    };

    const filteredUsers = users.filter(user => {
        if (filterRole === 'All') return user.role !== 'SuperAdmin'; // Optionally hide SuperAdmin from list or keep it
        return user.role === filterRole;
    });

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'SuperAdmin': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">مدير عام</span>;
            case 'Assistant': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">مساعد</span>;
            case 'Student': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20">طالب</span>;
            default: return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-400">غير معروف</span>;
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-10 pl-14 md:pl-0">
                <div className="flex flex-col gap-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2">إدارة المستخدمين</h1>
                        <p className="text-gray-400">إدارة صلاحيات المساعدين والطلاب في النظام.</p>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
                            <button
                                onClick={() => setFilterRole('All')}
                                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filterRole === 'All' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                الكل
                            </button>
                            <button
                                onClick={() => setFilterRole('Assistant')}
                                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filterRole === 'Assistant' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                المساعدين
                            </button>
                            <button
                                onClick={() => setFilterRole('Student')}
                                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filterRole === 'Student' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                الطلاب
                            </button>
                        </div>

                        <PremiumButton
                            onClick={() => setShowAddModal(true)}
                            label="إضافة مساعد جديد"
                            icon={Plus}
                            variant="primary"
                        />
                    </div>
                </div>
            </header>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4 glass-panel">
                    <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <p className="text-gray-400 animate-pulse font-medium">جاري تحميل قائمة المستخدمين...</p>
                </div>
            ) : (
                <div className="glass-panel overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead>
                                <tr className="border-b border-white/5 text-gray-400 text-sm">
                                    <th className="px-8 py-4 font-medium">اسم المستخدم</th>
                                    <th className="px-8 py-4 font-medium">الرتبة</th>
                                    <th className="px-8 py-4 font-medium">الصلاحيات</th>
                                    <th className="px-8 py-4 font-medium text-left">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center font-bold text-white text-sm shadow-md">
                                                    {u.username.substring(0, 1).toUpperCase()}
                                                </div>
                                                <span className="font-medium">{u.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-4">
                                            {getRoleBadge(u.role)}
                                        </td>
                                        <td className="px-8 py-4 text-sm text-gray-400">
                                            {u.role === 'SuperAdmin' ? 'كل الصلاحيات' :
                                                u.role === 'Student' ? 'صلاحيات الطالب' :
                                                    u.assignedSubjectIds?.length > 0
                                                        ? `${u.assignedSubjectIds.length} مواد`
                                                        : 'لا توجد صلاحيات'}
                                        </td>
                                        <td className="px-8 py-4 text-left">
                                            <div className="flex items-center justify-end gap-2">
                                                {u.role !== 'SuperAdmin' && (
                                                    <>
                                                        {u.role !== 'Student' && (
                                                            <button
                                                                onClick={() => { setSelectedUser(u); setShowEditModal(true); }}
                                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-blue-400"
                                                                title="تعديل الصلاحيات"
                                                            >
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDeleteUser(u.id)}
                                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-red-400"
                                                            title="حذف المستخدم"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add Assistant Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-lg p-6 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">إضافة مساعد جديد</h2>
                            <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleAddAssistant} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">اسم المستخدم</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                    value={newItem.username}
                                    onChange={(e) => setNewItem({ ...newItem, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">كلمة المرور</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                    value={newItem.password}
                                    onChange={(e) => setNewItem({ ...newItem, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">صلاحيات المواد</label>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-white/5 rounded-xl border border-white/10">
                                    {subjects.map(sub => (
                                        <div
                                            key={sub.id}
                                            onClick={() => toggleSubjectSelection(sub.id)}
                                            className={`p-2 rounded-lg cursor-pointer text-sm transition-colors border ${newItem.assignedSubjectIds.includes(sub.id)
                                                ? 'bg-primary/20 border-primary text-primary'
                                                : 'bg-transparent border-transparent hover:bg-white/5 text-gray-400'
                                                }`}
                                        >
                                            {sub.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-4">حفظ</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Permissions Modal */}
            {showEditModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-lg p-6 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">تعديل صلاحيات: {selectedUser.username}</h2>
                            <button onClick={() => setShowEditModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleUpdatePermissions} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">صلاحيات المواد</label>
                                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 bg-white/5 rounded-xl border border-white/10">
                                    {subjects.map(sub => (
                                        <div
                                            key={sub.id}
                                            onClick={() => toggleSubjectSelection(sub.id, true)}
                                            className={`p-2 rounded-lg cursor-pointer text-sm transition-colors border ${selectedUser.assignedSubjectIds?.includes(sub.id)
                                                ? 'bg-primary/20 border-primary text-primary'
                                                : 'bg-transparent border-transparent hover:bg-white/5 text-gray-400'
                                                }`}
                                        >
                                            {sub.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-4">حفظ التغييرات</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagementView;
