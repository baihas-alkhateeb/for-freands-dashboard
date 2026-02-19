import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';

interface MainLayoutProps {
    children: React.ReactNode;
    currentRole: string;
    onLogout: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, currentRole, onLogout }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-bgDark relative">
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden fixed top-4 left-4 z-[60] p-2.5 bg-primary/20 hover:bg-primary/30 border border-primary/20 rounded-xl text-primary transition-all active:scale-95 shadow-lg shadow-primary/10 backdrop-blur-md"
                aria-label="Open Menu"
            >
                <Menu className="w-6 h-6" />
            </button>

            {/* Sidebar with mobile props */}
            <Sidebar
                currentRole={currentRole}
                onLogout={onLogout}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="md:mr-72 p-8 transition-all min-h-screen">
                {children}
            </main>
        </div>
    );
};

export default MainLayout;
