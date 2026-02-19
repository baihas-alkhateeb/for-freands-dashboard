import React from 'react';
import { GraduationCap } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    return (
        <div className="flex items-center justify-center min-h-screen p-6 bg-bgDark">
            <div className="glass-panel w-full max-w-md p-10 text-center animate-in fade-in zoom-in duration-500">
                <div className="mb-8">
                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                        <GraduationCap className="w-9 h-9 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">SmartSchool</h1>
                    <p className="text-gray-400 mt-2">مرحباً بك في لوحة التحكم</p>
                </div>
                {children}
            </div>
        </div>
    );
};

export default AuthLayout;
