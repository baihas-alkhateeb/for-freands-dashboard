import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PremiumButtonProps {
    onClick: () => void;
    label: string;
    icon: LucideIcon;
    variant?: 'primary' | 'glass';
    fullWidth?: boolean;
    className?: string;
}

const PremiumButton: React.FC<PremiumButtonProps> = ({
    onClick,
    label,
    icon: Icon,
    variant = 'primary',
    fullWidth = false,
    className = ''
}) => {
    const baseStyles = "group relative px-6 py-3 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-3 active:scale-95 overflow-hidden shadow-lg";

    const variants = {
        primary: "bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-700 text-white shadow-primary/20 hover:shadow-primary/40",
        glass: "bg-white/10 hover:bg-white/15 border border-white/10 text-white hover:border-primary/50"
    };

    return (
        <button
            onClick={onClick}
            className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : 'w-fit'} ${className}`}
        >
            <div className="absolute inset-0 bg-white/10 translate-y-12 group-hover:translate-y-0 transition-transform duration-300" />
            <Icon className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
            <span className="relative z-10">{label}</span>
        </button>
    );
};

export default PremiumButton;
