import React, { useState, useEffect } from 'react';
import { LogIn } from 'lucide-react';
import { Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { authService } from './services/api';
import Sidebar from './components/layout/Sidebar';
import DashboardView from './views/DashboardView';
import UserManagementView from './views/UserManagementView';
import StudentView from './views/StudentView';
import SubjectsView from './views/SubjectsView';
import SubjectDetailsView from './views/SubjectDetailsView';
import QuestionsView from './views/QuestionsView';
import StudentQuizView from './views/StudentQuizView';
import SettingsView from './views/SettingsView';
import LeaderboardView from './views/LeaderboardView';
import MainLayout from './components/layout/MainLayout';
import StudentLayout from './components/layout/StudentLayout';
import AuthLayout from './components/layout/AuthLayout';

interface UserInfo {
    id: string;
    username: string;
    role: 'SuperAdmin' | 'Assistant' | 'Student';
    assignedSubjectIds?: string[];
}

function App() {
    const [user, setUser] = useState<UserInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const storedUser = localStorage.getItem('school_user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error('Failed to parse stored user', e);
                localStorage.removeItem('school_user');
            }
        }
    }, []);

    const [isRegistering, setIsRegistering] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const form = e.target as HTMLFormElement;
        const username = (form.elements.namedItem('username') as HTMLInputElement).value;
        const password = (form.elements.namedItem('password') as HTMLInputElement).value;

        try {
            const userData = await authService.login(username, password);
            console.log('Login successful:', userData);

            const userState: UserInfo = {
                id: userData.id,
                username: userData.username,
                role: userData.role,
                assignedSubjectIds: userData.assignedSubjectIds
            };

            setUser(userState);
            localStorage.setItem('school_user', JSON.stringify(userState));
            navigate('/');
        } catch (err: any) {
            console.error('Login failed:', err);
            setError('فشل تسجيل الدخول. يرجى التحقق من اسم المستخدم وكلمة المرور.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const form = e.target as HTMLFormElement;
        const username = (form.elements.namedItem('username') as HTMLInputElement).value;
        const password = (form.elements.namedItem('password') as HTMLInputElement).value;
        const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value;

        if (password !== confirmPassword) {
            setError('كلمات المرور غير متطابقة.');
            setLoading(false);
            return;
        }

        try {
            // Note: In real app, we might auto-login or ask for login. 
            // For now, let's auto-login or just use the returned user if api returns token (which it doesn't yet).
            // AuthController.Register returns User object, not LoginResponse.
            // So we need to Login after register.

            await authService.register(username, password);

            // Auto Login
            const userData = await authService.login(username, password);
            const userState: UserInfo = {
                id: userData.id,
                username: userData.username,
                role: userData.role,
                assignedSubjectIds: userData.assignedSubjectIds
            };

            setUser(userState);
            localStorage.setItem('school_user', JSON.stringify(userState));
            navigate('/');

        } catch (err: any) {
            console.error('Registration failed:', err);
            setError('فشل إنشاء الحساب. قد يكون اسم المستخدم مستخدم بالفعل.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('school_user');
        navigate('/login');
    };

    if (!user) {
        return (
            <AuthLayout>
                <div className="mb-6 flex justify-center border-b border-white/10 pb-4">
                    <button
                        onClick={() => { setIsRegistering(false); setError(''); }}
                        className={`mx-4 pb-2 transition-colors ${!isRegistering ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        تسجيل دخول
                    </button>
                    <button
                        onClick={() => { setIsRegistering(true); setError(''); }}
                        className={`mx-4 pb-2 transition-colors ${isRegistering ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        إنشاء حساب
                    </button>
                </div>

                <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="text-right">
                        <label className="block text-sm font-medium text-gray-400 mb-2 mr-1">اسم المستخدم</label>
                        <input
                            type="text"
                            name="username"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-white placeholder-gray-600"
                            placeholder="username"
                            dir="auto"
                            required
                        />
                    </div>

                    <div className="text-right">
                        <label className="block text-sm font-medium text-gray-400 mb-2 mr-1">كلمة المرور</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-white placeholder-gray-600"
                            placeholder="••••••••"
                            dir="ltr"
                            required
                        />
                    </div>

                    {isRegistering && (
                        <div className="text-right animate-in fade-in slide-in-from-top-2">
                            <label className="block text-sm font-medium text-gray-400 mb-2 mr-1">تأكيد كلمة المرور</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-white placeholder-gray-600"
                                placeholder="••••••••"
                                dir="ltr"
                                required
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-primary/30 transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                <span>{isRegistering ? 'إنشاء حساب' : 'تسجيل الدخول'}</span>
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-sm text-gray-500">
                    {isRegistering ? 'لديك حساب بالفعل؟ ' : 'نسيت كلمة المرور؟ '}
                    {isRegistering ? (
                        <button onClick={() => setIsRegistering(false)} className="text-primary hover:underline">سجل دخولك</button>
                    ) : (
                        <a href="#" className="text-primary hover:underline">تواصل مع الإدارة</a>
                    )}
                </p>
            </AuthLayout>
        );
    }

    // Student View
    if (user.role === 'Student') {
        return (
            <StudentLayout onLogout={handleLogout}>
                <Routes>
                    <Route path="/" element={<StudentView studentId={user.id} />} />
                    <Route path="/student/quiz" element={<StudentQuizView studentId={user.id} />} />
                    <Route path="/settings" element={<SettingsView adminId={user.id} currentUsername={user.username} />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </StudentLayout>
        );
    }

    // Admin / Assistant View
    return (
        <MainLayout currentRole={user.role} onLogout={handleLogout}>
            <Routes>
                <Route path="/" element={<DashboardView adminId={user.id} />} />
                <Route path="/users" element={<UserManagementView adminId={user.id} />} />
                <Route path="/subjects" element={<SubjectsView adminId={user.id} role={user.role} assignedSubjectIds={user.assignedSubjectIds} />} />
                <Route path="/subjects/:id" element={<SubjectDetailsView adminId={user.id} role={user.role} assignedSubjectIds={user.assignedSubjectIds} />} />
                <Route path="/subjects/:subjectId/chapters/:chapterId/questions" element={<QuestionsView adminId={user.id} role={user.role} assignedSubjectIds={user.assignedSubjectIds} />} />
                <Route path="/leaderboard" element={<LeaderboardView adminId={user.id} />} />
                <Route path="/settings" element={<SettingsView adminId={user.id} currentUsername={user.username} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </MainLayout>
    );
}

export default App;
