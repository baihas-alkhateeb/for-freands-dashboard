import React from 'react';
import { LogIn, GraduationCap } from 'lucide-react';

interface StudentLayoutProps {
    children: React.ReactNode;
    onLogout: () => void;
}

const StudentLayout: React.FC<StudentLayoutProps> = ({ children, onLogout }) => {
    return (
        <div className="min-h-screen bg-bgDark p-8">
            <nav className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary rounded-xl">
                        <GraduationCap className="text-white w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white">SmartSchool - الطالب</span>
                </div>
                <button
                    onClick={onLogout}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
                >
                    <LogIn className="w-5 h-5 rotate-180" />
                    <span>تسجيل الخروج</span>
                </button>
            </nav>
            <main>
                {children}
            </main>
        </div>
    );
};

export default StudentLayout;
