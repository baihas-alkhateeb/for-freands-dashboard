import React, { useEffect, useState } from 'react';
import {
    Users,
    BookOpen,
    CheckCircle,
    PlusCircle,
    Search
} from 'lucide-react';
import StatsCard from '../components/common/StatsCard';
import { userService, reportsService, subjectService } from '../services/api';

interface DashboardViewProps {
    adminId: string;
}

const DashboardView: React.FC<DashboardViewProps> = ({ adminId }) => {
    const [usersCount, setUsersCount] = useState(0);
    const [questionsCount, setQuestionsCount] = useState(0);
    const [subjectsCount, setSubjectsCount] = useState(0);
    const [activities, setActivities] = useState<any[]>([]);
    const [subjectsMap, setSubjectsMap] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            // Fetch Statistics
            reportsService.getStudentCount(adminId).then(setUsersCount).catch(console.error);
            reportsService.getQuestionCount(adminId).then(setQuestionsCount).catch(console.error);
            reportsService.getSubjectCount(adminId).then(setSubjectsCount).catch(console.error);

            // Fetch Subjects for Name Mapping
            try {
                const subjects = await subjectService.getAll(adminId);
                const map: Record<string, string> = {};
                subjects.forEach((s: any) => {
                    map[s.id] = s.name;
                });
                setSubjectsMap(map);
            } catch (err) {
                console.error('Failed to fetch subjects for mapping', err);
            }

            // Fetch Recent Activities
            reportsService.getRecentActivities(adminId)
                .then(setActivities)
                .catch(err => console.error('Failed to fetch recent activities', err))
                .finally(() => setLoading(false));
        };
        fetchData();
    }, [adminId]);

    const resolveActivityDetails = (details: string) => {
        // Check if details contains "Subject ID: <GUID>" and replace it
        if (details.includes('Subject ID:')) {
            const idMatch = details.match(/Subject ID: ([a-zA-Z0-9-]+)/);
            if (idMatch && idMatch[1] && subjectsMap[idMatch[1]]) {
                return details.replace(`Subject ID: ${idMatch[1]}`, `المادة: ${subjectsMap[idMatch[1]]}`);
            }
        }
        // Also handle "Subject: <Name>" (Backend fix) -> Translate "Subject"
        if (details.startsWith('Subject:')) {
            return details.replace('Subject:', 'المادة:');
        }
        return details;
    };

    const timeAgo = (dateFunc: string) => {
        const date = new Date(dateFunc);
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " سنة";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " شهر";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " يوم";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " ساعة";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " دقيقة";
        return Math.floor(seconds) + " ثانية";
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">نظرة عامة</h1>
                    <p className="text-gray-400">مرحباً بك مجدداً في نظام المدرسة الذكية.</p>
                </div>
                <div className="flex gap-4">
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                <StatsCard label="إجمالي الطلاب" value={usersCount} icon={Users} color="blue-500" />
                <StatsCard label="الأسئلة المُنشأة" value={questionsCount} icon={PlusCircle} color="green-500" />
                <StatsCard label="المواد النشطة" value={subjectsCount} icon={BookOpen} color="yellow-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3 glass-panel p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xl font-bold">آخر النشاطات</h2>
                        <button className="text-primary text-sm hover:underline">عرض الكل</button>
                    </div>

                    <div className="space-y-6">
                        {loading ? (
                            <div className="text-center text-gray-400">جاري التحميل...</div>
                        ) : activities.length === 0 ? (
                            <p className="text-gray-500 text-center">لا توجد نشاطات حديثة.</p>
                        ) : (
                            activities.map((activity, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors border border-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                            {activity.username ? activity.username.charAt(0).toUpperCase() : '?'}
                                        </div>
                                        <div>
                                            <p className="font-medium">{activity.action} - {resolveActivityDetails(activity.details)}</p>
                                            <p className="text-xs text-gray-500">
                                                قبل {timeAgo(activity.timestamp)} بواسطة {activity.username}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-400">عرض التفاصيل</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
