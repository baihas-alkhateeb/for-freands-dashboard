import React, { useEffect, useState } from 'react';
import {
    Trophy,
    User,
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    Search,
    Filter,
    GraduationCap,
    Book
} from 'lucide-react';
import { quizService, subjectService } from '../services/api';
import CustomSelect from '../components/common/CustomSelect';

interface Subject {
    id: string;
    name: string;
}

interface LeaderboardEntry {
    id: string;
    score: number;
    totalQuestions: number;
    takenAt: string;
    userId: string;
    username: string;
    subjectId: string;
    subjectName: string;
    chapterId: string | null;
    chapterName: string | null;
    testType: string;
}

interface LeaderboardViewProps {
    adminId: string;
    hideTitle?: boolean;
}

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ adminId, hideTitle = false }) => {
    const [results, setResults] = useState<LeaderboardEntry[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSubject, setSelectedSubject] = useState<string>('all');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leaderboardData, subjectsData] = await Promise.all([
                    quizService.getLeaderboard(adminId),
                    subjectService.getAll(adminId)
                ]);
                setResults(leaderboardData);
                setSubjects(subjectsData);
            } catch (error) {
                console.error('Failed to fetch leaderboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [adminId]);

    const filteredResults = results.filter(r => {
        const matchesSearch = r.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.subjectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (r.chapterName && r.chapterName.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesSubject = selectedSubject === 'all' || r.subjectId === selectedSubject;

        return matchesSearch && matchesSubject;
    });

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <p className="text-gray-400 animate-pulse font-medium">جاري تحميل لوحة الصدارة...</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                {!hideTitle && (
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
                            <Trophy className="w-8 h-8 text-yellow-500" />
                            لوحة الصدارة
                        </h1>
                        <p className="text-gray-400 font-medium">نتائج وتفوق الطلاب في الاختبارات</p>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 max-w-2xl w-full">
                    <div className="relative group flex-1">
                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="الباحث عن طالب أو مادة..."
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pr-12 pl-4 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-white placeholder:text-gray-600"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="w-full sm:w-64">
                        <CustomSelect
                            options={[
                                { value: 'all', label: 'كل المواد' },
                                ...subjects.map(s => ({ value: s.id, label: s.name }))
                            ]}
                            value={selectedSubject}
                            onChange={setSelectedSubject}
                            icon={<Filter className="w-4 h-4" />}
                        />
                    </div>
                </div>
            </header>

            <div className="glass-panel overflow-hidden border-white/5">
                <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="px-6 py-4 font-bold text-gray-400 text-sm uppercase tracking-wider">الطالب</th>
                                <th className="px-6 py-4 font-bold text-gray-400 text-sm uppercase tracking-wider">المادة</th>
                                <th className="px-6 py-4 font-bold text-gray-400 text-sm uppercase tracking-wider">نوع الاختبار</th>
                                <th className="px-6 py-4 font-bold text-gray-400 text-sm uppercase tracking-wider text-center">النتيجة</th>
                                <th className="px-6 py-4 font-bold text-gray-400 text-sm uppercase tracking-wider">التاريخ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredResults.length > 0 ? (
                                filteredResults.map((result) => (
                                    <tr key={result.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                    <User className="w-5 h-5" />
                                                </div>
                                                <span className="font-semibold text-white">{result.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2 text-white font-medium">
                                                    <BookOpen className="w-4 h-4 text-blue-400" />
                                                    {result.subjectName}
                                                </div>
                                                {result.chapterName && (
                                                    <span className="text-xs text-gray-500 mr-6">{result.chapterName}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${result.testType === 'مادة كاملة'
                                                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                }`}>
                                                {result.testType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="flex items-center gap-1.5 font-bold text-lg">
                                                    <span className={result.score >= result.totalQuestions / 2 ? 'text-green-400' : 'text-red-400'}>
                                                        {result.score}
                                                    </span>
                                                    <span className="text-gray-600">/</span>
                                                    <span className="text-gray-400">{result.totalQuestions}</span>
                                                </div>
                                                <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all duration-1000 ${result.score >= result.totalQuestions / 2 ? 'bg-green-500' : 'bg-red-500'
                                                            }`}
                                                        style={{ width: `${(result.score / result.totalQuestions) * 100}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex flex-col text-sm">
                                                <div className="flex items-center gap-2 text-gray-300">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {formatDate(result.takenAt).split(' في ')[0]}
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-500 text-xs">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {formatDate(result.takenAt).split(' في ')[1]}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="p-4 rounded-full bg-white/5 text-gray-600">
                                                <Filter className="w-8 h-8" />
                                            </div>
                                            <p className="text-gray-500 font-medium">لم يتم العثور على نتائج تطابق بحثك.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LeaderboardView;
