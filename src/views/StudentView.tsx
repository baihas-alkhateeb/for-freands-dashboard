import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Settings, Trophy } from 'lucide-react';
import LeaderboardView from './LeaderboardView';
import PremiumButton from '../components/common/PremiumButton';

interface StudentViewProps {
    studentId: string;
}

const StudentView: React.FC<StudentViewProps> = ({ studentId }) => {
    const navigate = useNavigate();

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8">
            {/* Header / Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/5 p-6 rounded-2xl border border-white/10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <Trophy className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">لوحة الصدارة</h1>
                        <p className="text-gray-400 text-sm">نافس زملاءك وكن في المقدمة!</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <PremiumButton
                        onClick={() => navigate('/student/quiz')}
                        label="إجراء اختبار"
                        icon={ClipboardList}
                        variant="primary"
                    />
                    <button
                        onClick={() => navigate('/settings')}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10 hover:border-white/20"
                    >
                        <Settings className="w-5 h-5" />
                        <span>الإعدادات</span>
                    </button>
                </div>
            </div>

            {/* Leaderboard Section */}
            <div className="glass-panel p-0 overflow-hidden bg-transparent border-none">
                {/* Reusing LeaderboardView but we might need to adjust it to not render its own header if we want a cleaner look, 
                     or just let it render. LeaderboardView has its own header. 
                     Let's wrap it or just render it. 
                     The user wants "Student View IS the Leaderboard". 
                     So embedding it is the right move. 
                     LeaderboardView takes `adminId`. For student we pass studentId.
                  */}
                <LeaderboardView adminId={studentId} hideTitle={true} />
            </div>
        </div>
    );
};

export default StudentView;
