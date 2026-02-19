import React, { useState } from 'react';
import { Settings, User, Lock, Save, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { userService } from '../services/api';

interface SettingsViewProps {
    adminId: string;
    currentUsername: string;
}

const SettingsView: React.FC<SettingsViewProps> = ({ adminId, currentUsername }) => {
    const [username, setUsername] = useState(currentUsername);
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!currentPassword) {
            setMessage({ text: 'يرجى إدخال كلمة المرور الحالية للتأكيد', type: 'error' });
            return;
        }

        if (password && password !== confirmPassword) {
            setMessage({ text: 'كلمات المرور الجديدة غير متطابقة', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            await userService.updateProfile(adminId, {
                username,
                currentPassword,
                ...(password ? { password } : { password: "" }) // backend requires it if present in DTO but can be empty if only username changes
            });
            setMessage({ text: 'تم تحديث البيانات بنجاح', type: 'success' });
            setCurrentPassword('');
            setPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Failed to update profile:', error);
            setMessage({ text: error.response?.data || 'فشل تحديث البيانات. تأكد من كلمة المرور الحالية.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight mb-2">الإعدادات</h1>
                <p className="text-gray-400">إدارة حسابك الشخصي والبيانات الأساسية.</p>
            </header>

            <div className="max-w-2xl">
                <div className="glass-panel p-8">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/10">
                        <div className="p-2 bg-primary/20 rounded-lg">
                            <User className="text-primary w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold">معلومات الحساب</h2>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        {message && (
                            <div className={`p-4 rounded-xl flex items-center gap-3 animate-in fade-in zoom-in duration-300 ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}>
                                {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                <p className="font-medium">{message.text}</p>
                            </div>
                        )}

                        <div className="space-y-2 pb-6 border-b border-white/5 mb-6">
                            <label className="text-sm text-gray-400 mr-1 flex items-center gap-2">
                                كلمة المرور الحالية
                                <span className="text-red-500 text-xs">(مطلوب للحفظ)</span>
                            </label>
                            <div className="relative">
                                <ShieldAlert className="absolute right-4 top-1/2 -translate-y-1/2 text-primary w-5 h-5 opacity-70" />
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full bg-primary/5 border border-primary/20 rounded-xl py-3 pr-12 pl-4 outline-none focus:border-primary/50 transition-colors shadow-inner"
                                    placeholder="أدخل كلمة المرور الحالية لتأكيد التغييرات"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 mr-1">اسم المستخدم الجديد</label>
                            <div className="relative">
                                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pr-12 pl-4 outline-none focus:border-primary/50 transition-colors"
                                    placeholder="أدخل اسم المستخدم الجديد"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 mr-1">كلمة المرور الجديدة</label>
                            <div className="relative">
                                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pr-12 pl-4 outline-none focus:border-primary/50 transition-colors"
                                    placeholder="اتركها فارغة إذا لا تريد التغيير"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 mr-1">تأكيد كلمة المرور</label>
                            <div className="relative">
                                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pr-12 pl-4 outline-none focus:border-primary/50 transition-colors"
                                    placeholder="تأكيد كلمة المرور الجديدة"
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary-hover transition-all active:scale-[0.98] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                            >
                                <Save className="w-5 h-5" />
                                {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;
