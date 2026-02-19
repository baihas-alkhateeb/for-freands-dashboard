import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, X, Save, Check, FileQuestion, Upload, Sparkles, FileText, ChevronDown, CheckCircle } from 'lucide-react';
import { questionService } from '../../services/api';

interface Question {
    id: string;
    text: string;
    type: number; // 0: MultipleChoice, 1: TrueFalse
    options: Option[];
    difficulty: number;
    chapterId: string;
    subjectId: string;
    isApproved?: boolean;
    isAiGenerated?: boolean;
}

interface Option {
    text: string;
    isCorrect: boolean;
}

interface QuestionsManagerProps {
    chapterId: string;
    chapterTitle: string;
    subjectId: string;
    adminId: string;
    onClose: () => void;
    isStandalone?: boolean;
    readOnly?: boolean;
}

const QuestionsManager: React.FC<QuestionsManagerProps> = ({ chapterId, chapterTitle, subjectId, adminId, onClose, isStandalone, readOnly }) => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'manual' | 'ai' | 'template'>('manual');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

    // Manual Entry State
    const [newQuestionText, setNewQuestionText] = useState('');
    const [questionType, setQuestionType] = useState(1); // 1: MCQ, 2: T/F
    const [options, setOptions] = useState<Option[]>([
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
    ]);
    const [correctOptionIndex, setCorrectOptionIndex] = useState(0);

    // AI & Template State
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [questionCount, setQuestionCount] = useState(5);
    const [aiDifficulty, setAiDifficulty] = useState(1); // 1: Easy, 2: Medium, 3: Hard
    const [aiQuestionType, setAiQuestionType] = useState(0); // 0: Mixed, 1: MCQ, 2: T/F
    const [aiLanguage, setAiLanguage] = useState('ar'); // 'ar' or 'en'

    const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showReview, setShowReview] = useState(false);

    useEffect(() => {
        fetchQuestions();
    }, [chapterId]);

    const fetchQuestions = async () => {
        setLoading(true);
        try {
            const data = await questionService.getByChapterId(chapterId);
            setQuestions(data);
        } catch (error) {
            console.error('Failed to fetch questions', error);
        } finally {
            setTimeout(() => setLoading(false), 500); // Small delay for smoothness
        }
    };

    const handleAddManualQuestion = async (e: React.FormEvent) => {
        e.preventDefault();

        const finalOptions = questionType === 2
            ? [
                { text: 'صح', isCorrect: correctOptionIndex === 0 },
                { text: 'خطأ', isCorrect: correctOptionIndex === 1 }
            ]
            : options.map((opt, idx) => ({ ...opt, isCorrect: idx === correctOptionIndex }));

        const questionData: any = {
            text: newQuestionText,
            type: questionType,
            difficulty: 1,
            chapterId,
            subjectId,
            options: finalOptions,
            isApproved: true
        };

        if (editingQuestion) {
            questionData.id = editingQuestion.id;
        }

        try {
            if (editingQuestion) {
                await questionService.update(adminId, editingQuestion.id, questionData);
                alert('تم تحديث السؤال بنجاح');
            } else {
                await questionService.create(adminId, questionData);
                alert('تم إضافة السؤال بنجاح');
            }

            resetForm();
            setShowAddForm(false);
            fetchQuestions();
        } catch (error) {
            console.error('Failed to save question', error);
            alert('فشل حفظ السؤال');
        }
    };

    const resetForm = () => {
        setEditingQuestion(null);
        setNewQuestionText('');
        setQuestionType(0);
        setOptions([
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false }
        ]);
        setCorrectOptionIndex(0);
    };

    const handleEditClick = (q: Question) => {
        setEditingQuestion(q);
        setNewQuestionText(q.text);
        setQuestionType(q.type);

        if (q.type === 2) {
            // True/False
            const correctIdx = q.options.findIndex(o => o.isCorrect);
            setCorrectOptionIndex(correctIdx !== -1 ? correctIdx : 0);
        } else {
            // MCQ (1)
            const newOpts = q.options.map(o => ({ text: o.text, isCorrect: o.isCorrect }));
            // Pad to 4 if needed or just use current
            setOptions(newOpts.length >= 4 ? newOpts : [...newOpts, ...Array(4 - newOpts.length).fill({ text: '', isCorrect: false })]);
            const correctIdx = q.options.findIndex(o => o.isCorrect);
            setCorrectOptionIndex(correctIdx !== -1 ? correctIdx : 0);
        }

        setShowAddForm(true);
        setActiveTab('manual');
    };

    const handleGenerateAi = async () => {
        if (!selectedFile) return;
        setIsGenerating(true);
        try {
            const data = await questionService.generateFromPdf(
                selectedFile,
                chapterId,
                questionCount,
                aiDifficulty,
                aiQuestionType,
                aiLanguage
            );
            // Inject subjectId securely
            const questionsWithSubject = data.map((q: any) => ({ ...q, subjectId }));
            setGeneratedQuestions(questionsWithSubject);
            setShowReview(true);
        } catch (error) {
            console.error('AI Generation failed', error);
            alert('فشل توليد الأسئلة بالذكاء الاصطناعي');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleExtractTemplate = async () => {
        if (!selectedFile) return;
        setIsGenerating(true);
        try {
            const data = await questionService.extractFromTemplate(selectedFile, chapterId);
            const questionsWithSubject = data.map((q: any) => ({ ...q, subjectId }));
            setGeneratedQuestions(questionsWithSubject);
            setShowReview(true);
        } catch (error) {
            console.error('Template extraction failed', error);
            alert('فشل استخراج الأسئلة من القالب');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveGenerated = async () => {
        try {
            await questionService.approveMultiple(adminId, generatedQuestions);
            setShowReview(false);
            setGeneratedQuestions([]);
            setSelectedFile(null);
            fetchQuestions();
            alert('تم حفظ الأسئلة المستخرجة بنجاح');
        } catch (error) {
            console.error('Failed to save generated questions', error);
            alert('فشل حفظ الأسئلة');
        }
    };

    const handleDeleteQuestion = async (id: string) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
        try {
            await questionService.delete(adminId, id);
            setQuestions(questions.filter(q => q.id !== id));
        } catch (error) {
            console.error('Failed to delete question', error);
            alert('فشل حذف السؤال');
        }
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index].text = value;
        setOptions(newOptions);
    };

    const removeGeneratedQuestion = (index: number) => {
        setGeneratedQuestions(prev => prev.filter((_, i) => i !== index));
    };

    // Render Review Mode
    if (showReview) {
        // ... (unchanged)
        return (
            <div className={`${isStandalone ? 'min-h-[600px]' : 'fixed inset-0 bg-black/90 z-[60]'} flex flex-col p-6 animate-in fade-in`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold">مراجعة الأسئلة المستخرجة</h2>
                        <p className="text-gray-400 font-medium">عدد الأسئلة: {generatedQuestions.length}</p>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                        <button onClick={() => setShowReview(false)} className="btn flex-1 md:flex-none bg-white/5 hover:bg-white/10 text-gray-300">إلغاء</button>
                        <button
                            onClick={handleSaveGenerated}
                            disabled={generatedQuestions.length === 0}
                            className="btn btn-primary flex-1 md:flex-none"
                        >
                            حفظ الأسئلة ({generatedQuestions.length})
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    {/* ... (unchanged list) ... */}
                    {generatedQuestions.length === 0 ? (
                        <div className="text-center py-20 text-gray-400">
                            لا توجد أسئلة للمراجعة. حاول توليد المزيد أو استيرادها.
                        </div>
                    ) : (
                        generatedQuestions.map((q, idx) => (
                            <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 relative group">
                                <div className="flex justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-primary font-bold">سؤال {idx + 1}</span>
                                        <span className="text-xs px-2 py-1 bg-white/10 rounded">
                                            {q.type === 1 ? 'اختيارات' : 'صح/خطأ'}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => removeGeneratedQuestion(idx)}
                                        className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                        title="حذف هذا السؤال"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                <p className="text-lg font-medium mt-2">{q.text}</p>
                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {q.options.map((opt, i) => (
                                        <div key={i} className={`p-2 rounded border ${opt.isCorrect ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-white/5 bg-black/20 text-gray-400'}`}>
                                            {opt.text}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={isStandalone ? "animate-in fade-in slide-in-from-bottom-4 duration-700" : "fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"}>
            <div className={isStandalone ? "glass-panel w-full flex flex-col overflow-hidden" : "glass-panel w-full max-w-5xl h-[90vh] flex flex-col animate-in zoom-in duration-300"}>
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 md:p-6 border-b border-white/10 gap-4">
                    <div className="flex-1 w-full">
                        <div className="flex justify-between items-start md:block">
                            <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                                <FileQuestion className="text-primary w-5 h-5 md:w-6 md:h-6 shrink-0" />
                                <span className="truncate">إدارة الأسئلة: {chapterTitle}</span>
                            </h2>
                            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors md:hidden">
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>
                        <p className="text-gray-400 text-sm mt-1">عدد الأسئلة الحالي: {questions.length}</p>
                    </div>
                    <button onClick={onClose} className="hidden md:block p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Tabs - Hidden in ReadOnly */}
                {!readOnly && (
                    <div className="flex border-b border-white/10 px-4 md:px-6 overflow-x-auto no-scrollbar whitespace-nowrap">
                        <button
                            onClick={() => setActiveTab('manual')}
                            className={`py-4 px-4 md:px-6 flex items-center gap-2 border-b-2 transition-colors shrink-0 ${activeTab === 'manual' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-white'}`}
                        >
                            <Edit className="w-4 h-4" />
                            إدخال يدوي
                        </button>
                        <button
                            onClick={() => setActiveTab('ai')}
                            className={`py-4 px-4 md:px-6 flex items-center gap-2 border-b-2 transition-colors shrink-0 ${activeTab === 'ai' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-white'}`}
                        >
                            <Sparkles className="w-4 h-4" />
                            توليد بالذكاء الاصطناعي
                        </button>
                        <button
                            onClick={() => setActiveTab('template')}
                            className={`py-4 px-4 md:px-6 flex items-center gap-2 border-b-2 transition-colors shrink-0 ${activeTab === 'template' ? 'border-purple-500 text-purple-400' : 'border-transparent text-gray-400 hover:text-white'}`}
                        >
                            <FileText className="w-4 h-4" />
                            استيراد من قالب
                        </button>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-6 bg-black/20">

                    {/* Manual Mode */}
                    {activeTab === 'manual' && (
                        <div className="space-y-6">
                            {!readOnly && !showAddForm && (
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="w-full py-6 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-white hover:border-primary/50 hover:bg-white/5 transition-all group"
                                >
                                    <div className="p-3 rounded-full bg-white/5 group-hover:bg-primary/20 transition-colors">
                                        <Plus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className="font-medium">إضافة سؤال جديد يدوياً</span>
                                </button>
                            )}

                            {!readOnly && showAddForm && (
                                <div className="glass-panel p-6 animate-in slide-in-from-top-4">
                                    <div className="flex justify-between items-start mb-6">
                                        <h3 className="font-bold text-lg text-primary">
                                            {editingQuestion ? 'تعديل السؤال' : 'سؤال جديد'}
                                        </h3>
                                        <button onClick={resetForm} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
                                    </div>
                                    <form onSubmit={handleAddManualQuestion} className="space-y-4">
                                        {/* Same Manual Form as before */}
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">نوع السؤال</label>
                                            <div className="flex gap-4">
                                                <button type="button" onClick={() => setQuestionType(1)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${questionType === 1 ? 'bg-primary text-white' : 'bg-white/5 text-gray-400'}`}>اختيارات متعددة</button>
                                                <button type="button" onClick={() => { setQuestionType(2); setCorrectOptionIndex(0); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${questionType === 2 ? 'bg-primary text-white' : 'bg-white/5 text-gray-400'}`}>صح / خطأ</button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">نص السؤال</label>
                                            <textarea required value={newQuestionText} onChange={(e) => setNewQuestionText(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-white min-h-[80px]" placeholder="أدخل نص السؤال هنا..." />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">الإجابات (حدد الإجابة الصحيحة)</label>
                                            <div className="space-y-2">
                                                {questionType === 1 ? (
                                                    options.map((opt, idx) => (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <button type="button" onClick={() => setCorrectOptionIndex(idx)} className={`p-2 rounded-lg border transition-colors ${correctOptionIndex === idx ? 'bg-green-500/20 border-green-500 text-green-400' : 'border-white/10 text-gray-500 hover:border-white/30'}`}><Check className="w-4 h-4" /></button>
                                                            <input type="text" required value={opt.text} onChange={(e) => handleOptionChange(idx, e.target.value)} className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-primary/50 text-white" placeholder={`الخيار ${idx + 1}`} />
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="flex gap-4">
                                                        <button type="button" onClick={() => setCorrectOptionIndex(0)} className={`flex-1 py-3 rounded-xl border transition-all ${correctOptionIndex === 0 ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-black/20 border-white/10 text-gray-400'}`}>صح</button>
                                                        <button type="button" onClick={() => setCorrectOptionIndex(1)} className={`flex-1 py-3 rounded-xl border transition-all ${correctOptionIndex === 1 ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-black/20 border-white/10 text-gray-400'}`}>خطأ</button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            type="submit"
                                            className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-6"
                                        >
                                            <Save className="w-5 h-5" />
                                            {editingQuestion ? 'تحديث السؤال' : 'حفظ السؤال'}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Questions List */}
                            <div className="space-y-4">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                                        <p className="text-gray-400 animate-pulse">جاري تحميل الأسئلة...</p>
                                    </div>
                                ) : (
                                    <>
                                        {questions.map((q, idx) => (
                                            <div key={q.id} className="bg-white/5 rounded-xl p-4 pt-12 md:pt-4 pr-4 md:pr-12 relative group hover:bg-white/[0.07] transition-colors flex flex-col md:flex-row justify-between items-start gap-4">
                                                <div className="absolute top-4 right-4 md:top-4 md:right-4 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs ring-1 ring-primary/20">
                                                    {idx + 1}
                                                </div>
                                                <div className="flex-1 w-full text-right">
                                                    <h4 className="font-medium text-lg mb-4 md:mb-2 leading-relaxed">{q.text}</h4>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {q.options.map((opt, i) => (
                                                            <div key={i} className={`px-3 py-2 rounded-xl border text-sm flex items-center gap-2 ${opt.isCorrect ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-black/20 border-white/5 text-gray-500'}`}>
                                                                <div className={`w-1.5 h-1.5 rounded-full ${opt.isCorrect ? 'bg-green-400' : 'bg-gray-600'}`} />
                                                                {opt.text}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                {!readOnly && (
                                                    <div className="flex gap-2 transition-opacity shrink-0 w-full md:w-auto justify-end pt-2 border-t border-white/5 md:border-0">
                                                        <button onClick={() => handleEditClick(q)} className="p-2.5 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl text-blue-400 transition-colors" title="تعديل"><Edit className="w-4 h-4" /></button>
                                                        <button onClick={() => handleDeleteQuestion(q.id)} className="p-2.5 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-red-400 transition-colors" title="حذف"><Trash2 className="w-4 h-4" /></button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {questions.length === 0 && <div className="text-center py-20 text-gray-500 glass-panel border-dashed">لا توجد أسئلة حتى الآن.</div>}
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* AI Mode */}
                    {activeTab === 'ai' && (
                        <div className="max-w-xl mx-auto py-10 space-y-6">
                            <div className="text-center">
                                <Sparkles className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">توليد الأسئلة بالذكاء الاصطناعي</h3>
                                <p className="text-gray-400">ارفع ملف PDF وسيقوم الذكاء الاصطناعي بقراءته واقتراح أسئلة منه.</p>
                            </div>

                            <div className="glass-panel p-8 border border-dashed border-blue-500/30">
                                <div className="space-y-4">
                                    <div className="p-4 border-2 border-dashed border-white/10 rounded-xl hover:border-primary/50 transition-colors cursor-pointer text-center relative">
                                        <input
                                            type="file"
                                            accept=".pdf,.txt,.doc,.docx"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                        <div className="text-gray-400">
                                            {selectedFile ? selectedFile.name : 'اسحب ملف PDF أو Word أو نصي هنا، أو اضغط للاختيار'}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">عدد الأسئلة</label>
                                            <input
                                                type="number"
                                                min="1" max="20"
                                                value={questionCount}
                                                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">اللغة</label>
                                            <select
                                                value={aiLanguage}
                                                onChange={(e) => setAiLanguage(e.target.value)}
                                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 text-white appearance-none"
                                            >
                                                <option value="ar">العربية</option>
                                                <option value="en">English</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">نوع الأسئلة</label>
                                            <select
                                                value={aiQuestionType}
                                                onChange={(e) => setAiQuestionType(parseInt(e.target.value))}
                                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 text-white appearance-none"
                                            >
                                                <option value="0">متنوع (اختيارات وصح/خطأ)</option>
                                                <option value="1">اختيارات متعددة فقط</option>
                                                <option value="2">صح / خطأ فقط</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-2">درجة الصعوبة</label>
                                            <select
                                                value={aiDifficulty}
                                                onChange={(e) => setAiDifficulty(parseInt(e.target.value))}
                                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500/50 text-white appearance-none"
                                            >
                                                <option value="1">سهل</option>
                                                <option value="2">متوسط</option>
                                                <option value="3">صعب</option>
                                            </select>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerateAi}
                                        disabled={!selectedFile || isGenerating}
                                        className="w-full btn bg-blue-600 hover:bg-blue-700 text-white py-3 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                                    >
                                        {isGenerating ? 'جاري التحليل...' : (
                                            <>
                                                <Sparkles className="w-4 h-4" />
                                                توليد الأسئلة بالذكاء الاصطناعي
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Template Mode */}
                    {activeTab === 'template' && (
                        <div className="max-w-xl mx-auto py-10 space-y-6">
                            <div className="text-center">
                                <FileText className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold mb-2">استيراد من ملف منسق</h3>
                                <p className="text-gray-400">ارفع ملف نصي (TXT/PDF) بالتنسيق المحدد وسيتم استخراج الأسئلة مباشرة.</p>
                            </div>

                            <div className="glass-panel p-6 mb-6 text-sm text-gray-400">
                                <h4 className="font-bold text-white mb-2">التنسيق المطلوب:</h4>
                                <pre className="bg-black/30 p-3 rounded-lg overflow-x-auto text-xs font-mono" dir="ltr">
                                    {`Qt: نص السؤال هنا؟
OP1: الخيار الأول
OP2: الخيار الثاني
OP3: الخيار الثالث
OP4: الخيار الرابع
TOP: الخيار الصحيح
###`}
                                </pre>
                            </div>

                            <div className="glass-panel p-8 border border-dashed border-purple-500/30">
                                <div className="space-y-4">
                                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 hover:bg-white/5 transition-colors cursor-pointer relative">
                                        <input
                                            type="file"
                                            accept=".pdf,.txt"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                        <span className="text-sm text-gray-300">
                                            {selectedFile ? selectedFile.name : 'اضغط لاختيار ملف (PDF/TXT)'}
                                        </span>
                                    </div>

                                    <button
                                        onClick={handleExtractTemplate}
                                        disabled={!selectedFile || isGenerating}
                                        className="w-full btn bg-purple-600 hover:bg-purple-700 text-white py-3 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                                    >
                                        {isGenerating ? 'جاري الاستخراج...' : (
                                            <>
                                                <FileText className="w-4 h-4" />
                                                استخراج الأسئلة
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default QuestionsManager;
