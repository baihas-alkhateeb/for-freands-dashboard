import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    color: string;
    trend?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon: Icon, color, trend }) => {
    return (
        <div className="glass-panel p-6 flex items-center gap-5 hover:scale-[1.02] transition-transform cursor-pointer">
            <div className={`p-4 rounded-2xl bg-${color}/20 text-${color}`}>
                <Icon className="w-8 h-8" />
            </div>
            <div>
                <p className="text-gray-400 text-sm mb-1">{label}</p>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold">{value}</h3>
                    {trend && <span className="text-xs text-green-400">{trend}</span>}
                </div>
            </div>
        </div>
    );
};

export default StatsCard;
