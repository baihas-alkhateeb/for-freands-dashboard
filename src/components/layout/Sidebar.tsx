import React from 'react';
import {
    Users,
    BookOpen,
    Settings,
    LogOut,
    LayoutDashboard,
    ShieldAlert,
    GraduationCap,
    Trophy
} from 'lucide-react';

import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
    currentRole: string;
    onLogout: () => void;
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentRole, onLogout, isOpen = false, onClose }) => {
    const location = useLocation();
    const menuItems = [
        { path: '/', icon: LayoutDashboard, label: 'لوحة التحكم', allowedRoles: ['SuperAdmin', 'Assistant'] },
        { path: '/users', icon: Users, label: 'إدارة المستخدمين', allowedRoles: ['SuperAdmin'] },
        { path: '/subjects', icon: BookOpen, label: 'المواد الدراسية', allowedRoles: ['SuperAdmin', 'Assistant'] },
        { path: '/leaderboard', icon: Trophy, label: 'لوحة الصدارة', allowedRoles: ['SuperAdmin', 'Assistant'] },
        { path: '/settings', icon: Settings, label: 'الإعدادات', allowedRoles: ['SuperAdmin', 'Assistant'] },
    ];

    const isActive = (path: string) => {
        if (path === '/' && location.pathname === '/') return true;
        if (path !== '/' && location.pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                    onClick={onClose}
                />
            )}

            <aside className={`
                w-72 h-screen glass-panel fixed right-0 top-0 border-l border-white/10 flex flex-col p-6 z-50 transition-transform duration-300
                ${isOpen ? 'translate-x-0' : 'translate-x-full'} md:translate-x-0
            `}>
                <div className="flex items-center justify-between mb-10 px-2">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary rounded-xl">
                            <GraduationCap className="text-white w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">SmartSchool</span>
                    </div>
                    {/* Mobile Close Button */}
                    <button
                        onClick={onClose}
                        className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                    >
                        <LogOut className="w-5 h-5 rotate-180" />
                    </button>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item, index) => (
                        item.allowedRoles.includes(currentRole) && (
                            <Link
                                key={index}
                                to={item.path}
                                onClick={onClose}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${isActive(item.path)
                                    ? 'bg-primary/20 text-primary border border-primary/20'
                                    : 'hover:bg-white/5 text-gray-400 hover:text-white'
                                    }`}
                            >
                                <item.icon className="w-5 h-5 group-hover:rotate-6 transition-transform" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        )
                    ))}
                </nav>

                <div className="pt-6 border-t border-white/10">
                    <div className="bg-white/5 rounded-2xl p-4 mb-4">
                        <p className="text-xs text-gray-500 mb-1">المستخدم الحالي</p>
                        <p className="font-semibold text-sm truncate">{currentRole === 'SuperAdmin' ? 'المدير العام' : 'مساعد'}</p>
                    </div>
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-medium"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>تسجيل الخروج</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
