import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Plus, Edit, Trash2, Save, X, ChevronRight, FileQuestion, CheckCircle } from 'lucide-react';
import { subjectService } from '../services/api';
import { useParams, useNavigate } from 'react-router-dom';
import QuestionsManager from '../components/questions/QuestionsManager';
import PremiumButton from '../components/common/PremiumButton';

interface Chapter {
    id?: string;
    title: string;
    subjectId?: string;
    topics?: string[]; // Simplified for now
}

interface Subject {
    id: string;
    name: string;
    description: string;
    level: string;
    chapters: Chapter[];
}

interface SubjectDetailsViewProps {
    adminId: string;
    role: string;
    assignedSubjectIds?: string[];
}

const SubjectDetailsView: React.FC<SubjectDetailsViewProps> = ({ adminId, role, assignedSubjectIds = [] }) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const subjectId = id || '';

    const [subject, setSubject] = useState<Subject | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAddChapter, setShowAddChapter] = useState(false);
    const [newChapterTitle, setNewChapterTitle] = useState('');
    const [editingChapterIndex, setEditingChapterIndex] = useState<number | null>(null);
    const [editingChapterTitle, setEditingChapterTitle] = useState('');
    const [isEditingSubject, setIsEditingSubject] = useState(false);
    const [editingSubjectData, setEditingSubjectData] = useState({ name: '', description: '' });

    const canEdit = role === 'SuperAdmin' || (role === 'Assistant' && (assignedSubjectIds || []).includes(subjectId));

    useEffect(() => {
        if (subjectId) fetchSubject();
    }, [subjectId]);

    const fetchSubject = async () => {
        try {
            const data = await subjectService.getById(subjectId);
            setSubject(data);
        } catch (error) {
            console.error('Failed to fetch subject details', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddChapter = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject || !canEdit) return;

        const updatedSubject = {
            ...subject,
            chapters: [...(subject.chapters || []), {
                id: Date.now().toString(),
                title: newChapterTitle,
                subjectId: subject.id,
                topics: []
            }]
        };

        try {
            await subjectService.update(adminId, subject.id, updatedSubject);
            setSubject(updatedSubject);
            setShowAddChapter(false);
            setNewChapterTitle('');
        } catch (error) {
            console.error('Failed to add chapter', error);
            alert('فشل إضافة المحاضرة');
        }
    };

    const handleDeleteChapter = async (index: number) => {
        if (!subject || !canEdit) return;
        if (!window.confirm('هل أنت متأكد من حذف هذه المحاضرة؟')) return;

        const updatedChapters = [...(subject.chapters || [])];
        updatedChapters.splice(index, 1);

        const updatedSubject = { ...subject, chapters: updatedChapters };

        try {
            await subjectService.update(adminId, subject.id, updatedSubject);
            setSubject(updatedSubject);
        } catch (error) {
            console.error('Failed to delete chapter', error);
            alert('فشل حذف المحاضرة');
        }
    };

    const handleRenameChapter = async (e: React.FormEvent, index: number) => {
        e.preventDefault();
        if (!subject || !canEdit || !editingChapterTitle.trim()) return;

        const updatedChapters = [...(subject.chapters || [])];
        if (updatedChapters[index].title === editingChapterTitle) {
            setEditingChapterIndex(null);
            return;
        }

        updatedChapters[index] = { ...updatedChapters[index], title: editingChapterTitle };
        const updatedSubject = { ...subject, chapters: updatedChapters };

        try {
            await subjectService.update(adminId, subject.id, updatedSubject);
            setSubject(updatedSubject);
            setEditingChapterIndex(null);
        } catch (error) {
            console.error('Failed to rename chapter', error);
            alert('فشل تعديل اسم المحاضرة');
        }
    };

    const startEditing = (index: number, currentTitle: string) => {
        setEditingChapterIndex(index);
        setEditingChapterTitle(currentTitle);
    };

    const handleUpdateSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject || !canEdit || !editingSubjectData.name.trim()) return;

        const updatedSubject = {
            ...subject,
            name: editingSubjectData.name,
            description: editingSubjectData.description
        };

        try {
            await subjectService.update(adminId, subject.id, updatedSubject);
            setSubject(updatedSubject);
            setIsEditingSubject(false);
        } catch (error) {
            console.error('Failed to update subject', error);
            alert('فشل تحديث بيانات المادة');
        }
    };

    const startEditingSubject = () => {
        if (!subject) return;
        setEditingSubjectData({ name: subject.name, description: subject.description });
        setIsEditingSubject(true);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <p className="text-gray-400 animate-pulse font-medium">جاري تحميل تفاصيل المادة...</p>
            </div>
        );
    }

    if (!subject) {
        return (
            <div className="flex flex-col items-center justify-center py-32 gap-4 glass-panel border-dashed">
                <div className="p-4 rounded-full bg-red-500/10 text-red-500">
                    <X className="w-8 h-8" />
                </div>
                <p className="text-gray-400 font-medium">لم يتم العثور على المادة.</p>
                <button
                    onClick={() => navigate('/subjects')}
                    className="mt-2 text-primary hover:underline"
                >
                    العودة لقائمة المواد
                </button>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex items-center gap-4 mb-8 pl-14 md:pl-0">
                <button
                    onClick={() => navigate('/subjects')}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex-1">
                    {isEditingSubject ? (
                        <form onSubmit={handleUpdateSubject} className="space-y-3 max-w-2xl">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={editingSubjectData.name}
                                    onChange={(e) => setEditingSubjectData({ ...editingSubjectData, name: e.target.value })}
                                    className="text-2xl font-bold bg-black/40 border border-primary/30 rounded-lg px-3 py-1 outline-none text-white w-full"
                                    autoFocus
                                />
                                <button type="submit" className="p-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg">
                                    <CheckCircle className="w-6 h-6" />
                                </button>
                                <button type="button" onClick={() => setIsEditingSubject(false)} className="p-2 hover:bg-white/10 text-gray-400 rounded-lg">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <textarea
                                value={editingSubjectData.description}
                                onChange={(e) => setEditingSubjectData({ ...editingSubjectData, description: e.target.value })}
                                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 outline-none text-gray-300 text-sm min-h-[60px]"
                                placeholder="وصف المادة..."
                            />
                        </form>
                    ) : (
                        <div className="group relative">
                            <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
                                {subject.name}
                                {canEdit && (
                                    <button
                                        onClick={startEditingSubject}
                                        className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                                        title="تعديل بيانات المادة"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                )}
                            </h1>
                            <p className="text-gray-400">{subject.description}</p>
                        </div>
                    )}
                </div>
            </header>

            {!canEdit && (
                <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-4 rounded-xl mb-6">
                    <p className="text-sm">أنت في وضع العرض فقط لهذه المادة.</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chapters List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-primary" />
                            المحاضرات
                        </h2>
                        {canEdit && (
                            <PremiumButton
                                onClick={() => setShowAddChapter(true)}
                                label="إضافة محاضرة"
                                icon={Plus}
                                variant="glass"
                                className="sm"
                            />
                        )}
                    </div>

                    {showAddChapter && (
                        <div className="glass-panel p-4 mb-4 animate-in fade-in slide-in-from-top-2">
                            <form onSubmit={handleAddChapter} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="عنوان المحاضرة الجديدة..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-primary/50 text-white"
                                    value={newChapterTitle}
                                    onChange={(e) => setNewChapterTitle(e.target.value)}
                                    required
                                    autoFocus
                                />
                                <button type="submit" className="p-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg">
                                    <Save className="w-5 h-5" />
                                </button>
                                <button type="button" onClick={() => setShowAddChapter(false)} className="p-2 hover:bg-white/10 text-gray-400 rounded-lg">
                                    <X className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    )}

                    <div className="space-y-4">
                        {subject.chapters && subject.chapters.length > 0 ? (
                            subject.chapters.map((chapter, index) => (
                                <div key={index} className="glass-panel p-4 flex justify-between items-center group hover:border-primary/30 transition-colors">
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 font-bold shrink-0">
                                            {index + 1}
                                        </div>
                                        {editingChapterIndex === index ? (
                                            <form onSubmit={(e) => handleRenameChapter(e, index)} className="flex-1 flex gap-2">
                                                <input
                                                    type="text"
                                                    value={editingChapterTitle}
                                                    onChange={(e) => setEditingChapterTitle(e.target.value)}
                                                    className="flex-1 bg-black/40 border border-primary/30 rounded px-2 py-1 outline-none text-white text-lg"
                                                    autoFocus
                                                    onBlur={(e) => {
                                                        // Using timeout to allow button clicks to process before blur
                                                        setTimeout(() => {
                                                            if (editingChapterIndex === index) setEditingChapterIndex(null);
                                                        }, 200);
                                                    }}
                                                />
                                                <button type="submit" className="text-green-400 hover:text-green-300 transition-colors">
                                                    <CheckCircle className="w-5 h-5" />
                                                </button>
                                                <button type="button" onClick={() => setEditingChapterIndex(null)} className="text-gray-400 hover:text-white transition-colors">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </form>
                                        ) : (
                                            <h3 className="font-medium text-lg truncate">{chapter.title}</h3>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {editingChapterIndex !== index && (
                                            <>
                                                <button
                                                    onClick={() => navigate(`/subjects/${subject.id}/chapters/${chapter.id}/questions`)}
                                                    className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-primary transition-colors"
                                                    title="إدارة الأسئلة"
                                                >
                                                    <FileQuestion className="w-5 h-5" />
                                                </button>
                                                {canEdit && (
                                                    <>
                                                        <button
                                                            onClick={() => startEditing(index, chapter.title)}
                                                            className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-blue-400 transition-colors"
                                                            title="تعديل الاسم"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteChapter(index)}
                                                            className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                                                            title="حذف المحاضرة"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </>
                                                )}
                                                <ChevronRight className="w-5 h-5 text-gray-500" />
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl text-gray-500">
                                لا يوجد محاضرات مضافة بعد.
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Info / Stats */}
                <div className="space-y-6">
                    <div className="glass-panel p-6">
                        <h3 className="font-bold text-lg mb-4">معلومات المادة</h3>
                        <div className="space-y-3 text-sm text-gray-400">
                            <div className="flex justify-between">
                                <span>المستوى:</span>
                                <span className="text-white">{subject.level}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>عدد المحاضرات:</span>
                                <span className="text-white">{subject.chapters?.length || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>تاريخ الإنشاء:</span>
                                <span className="text-white">--/--/----</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default SubjectDetailsView;
