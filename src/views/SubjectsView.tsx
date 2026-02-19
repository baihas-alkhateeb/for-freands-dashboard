import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Edit, Trash2, Search, Eye, X, ArrowLeft, Layers, Save } from 'lucide-react';
import { subjectService, stageService, Subject } from '../services/api';
import { useNavigate } from 'react-router-dom';
import PremiumButton from '../components/common/PremiumButton';

interface Stage {
    id: string;
    name: string;
    order: number;
}

// Subject interface is imported from api.ts

interface SubjectsViewProps {
    adminId: string;
    role: string;
    assignedSubjectIds?: string[];
}

const SubjectsView: React.FC<SubjectsViewProps> = ({ adminId, role, assignedSubjectIds = [] }) => {
    const [stages, setStages] = useState<Stage[]>([]);
    const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
    const [showAddStageModal, setShowAddStageModal] = useState(false);

    const [newSubject, setNewSubject] = useState({ name: '', description: '', examQuestionCount: 10 });
    const [newStage, setNewStage] = useState({ name: '' });
    const [editingStageId, setEditingStageId] = useState<string | null>(null);
    const [editingStageName, setEditingStageName] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [stagesData, subjectsData] = await Promise.all([
                stageService.getAll(),
                subjectService.getAll(adminId)
            ]);
            setStages(stagesData);

            // For Assistant, we now show ALL subjects but they might be read-only in details
            // The backend SubjectLogic.GetAllSubjectsAsync needs to be updated too if we want them to get the list
            // For now, let's assume the backend returns them or we filter on frontend
            // Actually, we should update Backend SubjectLogic.GetAllSubjectsAsync as well!
            setSubjects(subjectsData);;
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddStage = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await stageService.create(adminId, { ...newStage, order: stages.length + 1 });
            setShowAddStageModal(false);
            setNewStage({ name: '' });
            fetchData();
        } catch (error) {
            console.error('Failed to create stage', error);
            alert('فشل إضافة المرحلة');
        }
    };

    const handleRenameStage = async (e: React.FormEvent, stage: Stage) => {
        e.preventDefault();
        if (!editingStageName.trim() || editingStageName === stage.name) {
            setEditingStageId(null);
            return;
        }

        try {
            await stageService.update(adminId, stage.id, { ...stage, name: editingStageName });
            setEditingStageId(null);
            fetchData();
        } catch (error) {
            console.error('Failed to rename stage', error);
            alert('فشل تعديل اسم المرحلة');
        }
    };

    const startEditingStage = (e: React.MouseEvent, stage: Stage) => {
        e.stopPropagation();
        setEditingStageId(stage.id);
        setEditingStageName(stage.name);
    };

    const handleDeleteStage = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();

        // Initial soft confirm
        if (!window.confirm('هل أنت متأكد من حذف هذه المرحلة؟')) return;

        try {
            // Try deleting without confirmation first (it will fail if subjects exist)
            await stageService.delete(adminId, id);
            fetchData();
        } catch (error: any) {
            // Check if backend requires confirmation
            if (error.response && error.response.data && error.response.data.error === 'CONFIRMATION_REQUIRED') {
                const confirmation = window.prompt(error.response.data.message + "\n\nاكتب 'delete' لتأكيد الحذف النهائي:");
                if (confirmation && confirmation.toLowerCase().trim() === 'delete') {
                    try {
                        await stageService.delete(adminId, id, 'delete');
                        fetchData();
                        alert('تم حذف المرحلة وجميع البيانات المرتبطة بها بنجاح.');
                    } catch (retryError) {
                        console.error('Failed to delete stage after confirmation', retryError);
                        alert('فشل حذف المرحلة.');
                    }
                }
            } else {
                console.error('Failed to delete stage', error);
                alert('فشل حذف المرحلة');
            }
        }
    };

    const handleAddSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStage) return;

        try {
            await subjectService.create(adminId, {
                ...newSubject,
                stageId: selectedStage.id,
                level: selectedStage.name // Saving name as level for backward compatibility
            });
            setShowAddSubjectModal(false);
            setNewSubject({ name: '', description: '', examQuestionCount: 10 });
            fetchData();
        } catch (error) {
            console.error('Failed to create subject', error);
            alert('فشل إضافة المادة');
        }
    };

    const handleDeleteSubject = async (id: string) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه المادة؟')) return;
        try {
            await subjectService.delete(adminId, id);
            fetchData();
        } catch (error) {
            console.error('Failed to delete subject', error);
            alert('فشل حذف المادة');
        }
    };

    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
    const [showEditSubjectModal, setShowEditSubjectModal] = useState(false);

    const openEditModal = (subject: Subject) => {
        setEditingSubject(subject);
        setShowEditSubjectModal(true);
    };

    const handleUpdateSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSubject) return;

        try {
            await subjectService.update(adminId, editingSubject.id, editingSubject);
            setShowEditSubjectModal(false);
            setEditingSubject(null);
            fetchData();
        } catch (error) {
            console.error('Failed to update subject', error);
            alert('فشل تعديل المادة');
        }
    };

    const canEdit = (subjectId: string) => {
        if (role === 'SuperAdmin') return true;
        if (role === 'Assistant' && assignedSubjectIds.includes(subjectId)) return true;
        return false;
    };

    const filteredSubjects = selectedStage ? subjects.filter(s => s.stageId === selectedStage.id) : [];

    // Stage Selection View
    if (!selectedStage) {
        return (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <header className="mb-10 pl-14 md:pl-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight mb-2">المراحل الدراسية</h1>
                            <p className="text-gray-400">اختر المرحلة الدراسية لعرض المواد أو أضف مرحلة جديدة.</p>
                        </div>
                        {role === 'SuperAdmin' && (
                            <PremiumButton
                                onClick={() => setShowAddStageModal(true)}
                                label="إضافة مرحلة جديدة"
                                icon={Plus}
                                variant="primary"
                            />
                        )}
                    </div>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                        <p className="text-gray-400 animate-pulse font-medium">جاري تحميل البيانات...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {stages.map((stage) => (
                            <div
                                key={stage.id}
                                onClick={() => setSelectedStage(stage)}
                                className="glass-panel p-8 flex flex-col items-center justify-center gap-4 group transition-all duration-300 border border-white/5 hover:border-primary/30 hover:-translate-y-1 cursor-pointer relative"
                            >
                                {role === 'SuperAdmin' && (
                                    <button
                                        onClick={(e) => handleDeleteStage(e, stage.id)}
                                        className="absolute top-4 left-4 p-2 text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-all shadow-sm"
                                        title="حذف المرحلة"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}

                                <div className="p-4 rounded-2xl bg-primary/10 text-primary mb-2 group-hover:scale-110 transition-transform duration-300">
                                    <Layers className="w-10 h-10" />
                                </div>
                                {editingStageId === stage.id ? (
                                    <form onSubmit={(e) => handleRenameStage(e, stage)} className="flex items-center gap-2 w-full px-4" onClick={e => e.stopPropagation()}>
                                        <input
                                            type="text"
                                            value={editingStageName}
                                            onChange={(e) => setEditingStageName(e.target.value)}
                                            className="flex-1 bg-black/40 border border-primary/30 rounded px-2 py-1 outline-none text-white text-center font-bold"
                                            autoFocus
                                            onBlur={() => {
                                                setTimeout(() => setEditingStageId(null), 200);
                                            }}
                                        />
                                        <button type="submit" className="text-green-400 hover:text-green-300 transition-colors">
                                            <Save className="w-5 h-5" />
                                        </button>
                                    </form>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-xl font-bold">{stage.name}</h3>
                                        {role === 'SuperAdmin' && (
                                            <button
                                                onClick={(e) => startEditingStage(e, stage)}
                                                className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                                                title="تعديل الاسم"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                )}
                                <span className="text-sm text-gray-400">
                                    {subjects.filter(s => s.stageId === stage.id).length} مواد
                                </span>
                            </div>
                        ))}

                        {stages.length === 0 && (
                            <div className="col-span-full text-center py-20 text-gray-500 glass-panel border-dashed">
                                لا توجد مراحل مضافة حالياً. ابدأ بإضافة مرحلة جديدة.
                            </div>
                        )}
                    </div>
                )}

                {/* Add Stage Modal */}
                {showAddStageModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                        <div className="glass-panel w-full max-w-md p-6 animate-in zoom-in duration-300 relative">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">إضافة مرحلة جديدة</h2>
                                <button onClick={() => setShowAddStageModal(false)} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleAddStage} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">اسم المرحلة</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                        value={newStage.name}
                                        onChange={(e) => setNewStage({ ...newStage, name: e.target.value })}
                                        placeholder="مثال: السنة الأولى ابتدائي"
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary w-full mt-4">
                                    حفظ المرحلة
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Subject List View
    return (
        <>
            <div className="animate-in fade-in slide-in-from-right duration-500">
                <header className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setSelectedStage(null)}
                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                            >
                                <ArrowLeft className="w-6 h-6" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">{selectedStage.name}</h1>
                                <p className="text-gray-400 text-sm">إدارة مواد {selectedStage.name}</p>
                            </div>
                        </div>

                        {role === 'SuperAdmin' && (
                            <PremiumButton
                                onClick={() => setShowAddSubjectModal(true)}
                                label="إضافة مادة جديدة"
                                icon={Plus}
                                variant="primary"
                            />
                        )}
                    </div>
                </header>

                <div className="glass-panel overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead className="bg-white/5 text-gray-400 text-sm">
                                <tr>
                                    <th className="py-4 px-6 font-medium">اسم المادة</th>
                                    <th className="py-4 px-6 font-medium">الوصف</th>
                                    <th className="py-4 px-6 font-medium">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredSubjects.length > 0 ? (
                                    filteredSubjects.map((subject) => (
                                        <tr key={subject.id} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 px-6 font-medium">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                                                        <BookOpen className="w-5 h-5" />
                                                    </div>
                                                    {subject.name}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-gray-400 text-sm max-w-xs truncate">
                                                {subject.description || '-'}
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => navigate(`/subjects/${subject.id}`)}
                                                        className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-400 transition-colors flex items-center gap-2 text-sm"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        عرض
                                                    </button>
                                                    {canEdit(subject.id) && (
                                                        <>
                                                            {role === 'SuperAdmin' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => openEditModal(subject)}
                                                                        className="p-2 hover:bg-green-500/10 rounded-lg text-green-400 transition-colors"
                                                                        title="تعديل"
                                                                    >
                                                                        <Edit className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeleteSubject(subject.id)}
                                                                        className="p-2 hover:bg-red-500/10 rounded-lg text-red-400 transition-colors"
                                                                        title="حذف"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="py-8 text-center text-gray-500">
                                            لا توجد مواد مضافة في هذه المرحلة.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add Subject Modal */}
            {showAddSubjectModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-lg p-6 animate-in zoom-in duration-300 relative">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">إضافة مادة جديدة - {selectedStage.name}</h2>
                            <button onClick={() => setShowAddSubjectModal(false)} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubject} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">اسم المادة</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                    value={newSubject.name}
                                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                    placeholder="مثال: الرياضيات"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">الوصف</label>
                                <textarea
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white min-h-[100px]"
                                    value={newSubject.description}
                                    onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
                                    placeholder="وصف مختصر للمادة..."
                                />
                            </div>
                            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-300 text-sm">
                                سيتم إضافة المادة تلقائياً إلى: <strong>{selectedStage.name}</strong>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-4">
                                حفظ المادة
                            </button>
                        </form>
                    </div>
                </div>
            )}
            {/* Edit Subject Modal */}
            {showEditSubjectModal && editingSubject && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-lg p-6 animate-in zoom-in duration-300 relative">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">تعديل المادة - {editingSubject.name}</h2>
                            <button onClick={() => { setShowEditSubjectModal(false); setEditingSubject(null); }} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateSubject} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">اسم المادة</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                    value={editingSubject.name}
                                    onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">الوصف</label>
                                <textarea
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white min-h-[100px]"
                                    value={editingSubject.description}
                                    onChange={(e) => setEditingSubject({ ...editingSubject, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">عدد أسئلة الاختبار</label>
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white"
                                    value={editingSubject.examQuestionCount || 10}
                                    onChange={(e) => setEditingSubject({ ...editingSubject, examQuestionCount: parseInt(e.target.value) })}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    مثال: إذا كان بنك الأسئلة يحتوي على 100 سؤال، وتحديد هذا الرقم بـ 25، سيظهر للطالب 25 سؤالاً عشوائياً فقط.
                                </p>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-4">
                                حفظ التغييرات
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};
export default SubjectsView;
