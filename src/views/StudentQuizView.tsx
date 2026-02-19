import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Clock, AlertCircle, ArrowLeft, ArrowRight, Play, Trophy, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { subjectService, quizService } from '../services/api';

interface StudentQuizViewProps {
    studentId: string;
}

const StudentQuizView: React.FC<StudentQuizViewProps> = ({ studentId }) => {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'selection' | 'quiz' | 'result'>('selection');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Selection State
    const [subjects, setSubjects] = useState<any[]>([]);
    const [chapters, setChapters] = useState<any[]>([]);
    const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
    const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
    const [quizMode, setQuizMode] = useState<'subject' | 'chapter'>('subject'); // 'subject' or 'chapter'

    // Quiz State
    const [questions, setQuestions] = useState<any[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, any>>({}); // questionId -> { selectedOptionId, index }
    const [startTime, setStartTime] = useState<Date | null>(null);

    // Result State
    const [result, setResult] = useState<any | null>(null);

    useEffect(() => {
        fetchSubjects();
    }, []);

    useEffect(() => {
        if (selectedSubjectId) {
            fetchChapters(selectedSubjectId);
        } else {
            setChapters([]);
        }
    }, [selectedSubjectId]);

    const fetchSubjects = async () => {
        try {
            const data = await subjectService.getAll(studentId);
            setSubjects(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchChapters = async (subId: string) => {
        setLoading(true);
        try {
            const sub = await subjectService.getById(subId);
            setChapters(sub.chapters || []);
        } catch (err) {
            console.error(err);
            setChapters([]);
        } finally {
            setLoading(false);
        }
    };

    const startQuiz = async () => {
        if (!selectedSubjectId) return;
        if (quizMode === 'chapter' && !selectedChapterId) return;

        setLoading(true);
        setError('');
        try {
            // Pass 0 as count to let backend decide based on Subject configuration
            const qs = await quizService.startQuiz(selectedSubjectId, quizMode === 'chapter' ? selectedChapterId : null, 0);

            if (qs.length === 0) {
                setError('لا توجد أسئلة متاحة لهذا الاختبار حالياً.');
                setLoading(false);
                return;
            }
            // Fallback: Ensure all options have unique IDs
            const patchedQs = qs.map((q: any) => ({
                ...q,
                options: q.options.map((o: any, idx: number) => ({
                    ...o,
                    id: o.id || `temp-opt-${q.id}-${idx}`
                }))
            }));
            setQuestions(patchedQs);
            setStartTime(new Date());
            setMode('quiz');
            setCurrentQuestionIndex(0);
            setAnswers({});
        } catch (err) {
            console.error(err);
            setError('حدث خطأ أثناء بدء الاختبار.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId: string, optionId: string, index?: number) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: { selectedOptionId: optionId, selectedOptionIndex: index }
        }));
    };

    const submitQuiz = async () => {
        if (!window.confirm('هل أنت متأكد من تسليم الإجابات؟')) return;

        setLoading(true);
        try {
            const submission = {
                contextId: (quizMode === 'chapter' && selectedChapterId) ? selectedChapterId : selectedSubjectId,
                isSubjectExam: quizMode === 'subject',
                startTime: startTime,
                answers: Object.keys(answers).map(qId => ({
                    questionId: qId,
                    selectedOptionId: answers[qId].selectedOptionId,
                    selectedOptionIndex: answers[qId].selectedOptionIndex
                }))
            };

            const res = await quizService.submitQuiz(studentId, submission);
            setResult(res);
            setMode('result');
        } catch (err) {
            console.error(err);
            setError('فشل تسليم الاختبار.');
        } finally {
            setLoading(false);
        }
    };

    if (mode === 'selection') {
        return (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                <button onClick={() => navigate('/')} className="flex items-center text-gray-400 hover:text-white mb-6">
                    <ArrowRight className="w-5 h-5 ml-2" />
                    عودة للرئيسية
                </button>

                <div className="glass-panel p-8">
                    <h1 className="text-2xl font-bold mb-6">بدء اختبار جديد</h1>

                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6">{error}</div>}

                    <div className="space-y-8">
                        {/* 1. Subject Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-3">1. اختر المادة</label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {subjects.map(sub => (
                                    <div
                                        key={sub.id}
                                        onClick={() => {
                                            setSelectedSubjectId(sub.id);
                                            setSelectedChapterId(null);
                                            setQuizMode('subject');
                                        }}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedSubjectId === sub.id ? 'bg-primary/20 border-primary shadow-lg shadow-primary/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <h3 className="font-bold">{sub.name}</h3>
                                        <p className="text-xs text-gray-400 mt-1">{sub.stageName}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {selectedSubjectId && (
                            <div className="animate-in fade-in slide-in-from-top-2">
                                <label className="block text-sm font-medium text-gray-400 mb-3">2. نوع الاختبار</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div
                                        onClick={() => setQuizMode('subject')}
                                        className={`p-5 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${quizMode === 'subject' ? 'bg-purple-500/20 border-purple-500 shadow-lg shadow-purple-500/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <div className={`p-2 rounded-lg ${quizMode === 'subject' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'}`}>
                                            <BookOpen className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold">اختبار شامل للمادة</h3>
                                            <p className="text-xs text-gray-400 mt-1">أسئلة عشوائية من جميع الفصول</p>
                                        </div>
                                    </div>

                                    <div
                                        onClick={() => setQuizMode('chapter')}
                                        className={`p-5 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${quizMode === 'chapter' ? 'bg-blue-500/20 border-blue-500 shadow-lg shadow-blue-500/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <div className={`p-2 rounded-lg ${quizMode === 'chapter' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}>
                                            <Layers className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold">اختبار فصل محدد</h3>
                                            <p className="text-xs text-gray-400 mt-1">التركيز على موضوع معين</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedSubjectId && quizMode === 'chapter' && (
                            <div className="animate-in fade-in slide-in-from-top-2">
                                <label className="block text-sm font-medium text-gray-400 mb-3">3. اختر الفصل</label>
                                {loading && chapters.length === 0 ? (
                                    <div className="text-gray-500 text-sm">جاري تحميل الفصول...</div>
                                ) : chapters.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {chapters.map(ch => (
                                            <div
                                                key={ch.id}
                                                onClick={() => setSelectedChapterId(ch.id)}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedChapterId === ch.id ? 'bg-blue-500/20 border-blue-500 text-white' : 'bg-white/5 border-white/5 text-gray-300 hover:bg-white/10'}`}
                                            >
                                                <span className="font-medium text-sm">{ch.title}</span>
                                                {selectedChapterId === ch.id && <CheckCircle className="w-4 h-4 text-blue-400" />}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-yellow-500 text-sm bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                                        يجب إضافة فصول لهذه المادة أولاً.
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={startQuiz}
                            disabled={!selectedSubjectId || (quizMode === 'chapter' && !selectedChapterId) || loading}
                            className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 mt-8 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-[0.99]"
                        >
                            {loading ? 'جاري التحضير...' : (
                                <>
                                    <Play className="w-5 h-5" />
                                    بدء الاختبار
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (mode === 'quiz' && questions.length > 0) {
        const currentQ = questions[currentQuestionIndex];
        const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
        const isLastQuestion = currentQuestionIndex === questions.length - 1;

        return (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-between items-center mb-6">
                    <span className="text-gray-400">السؤال {currentQuestionIndex + 1} من {questions.length}</span>
                    <div className="flex items-center gap-2 text-yellow-400">
                        <Clock className="w-5 h-5" />
                        <span>--:--</span>
                    </div>
                </div>

                <div className="w-full bg-white/10 h-2 rounded-full mb-8 overflow-hidden">
                    <div className="bg-primary h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>

                <div className="glass-panel p-8 mb-8">


                    <h2 className="text-xl font-bold mb-6 leading-relaxed" dir="auto">{currentQ.text}</h2>

                    <div className="space-y-3">
                        {currentQ.options.map((opt: any) => {
                            const isSelected = answers[currentQ.id]?.selectedOptionId === opt.id;
                            return (
                                <div
                                    key={opt.id}
                                    onClick={() => handleAnswer(currentQ.id, opt.id)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${isSelected ? 'bg-primary/20 border-primary' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                >
                                    <span dir="auto">{opt.text}</span>
                                    {isSelected && <CheckCircle className="w-5 h-5 text-primary" />}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex justify-between">
                    <button
                        onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                        disabled={currentQuestionIndex === 0}
                        className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                        السابق
                    </button>

                    {isLastQuestion ? (
                        <button
                            onClick={submitQuiz}
                            disabled={loading}
                            className="px-8 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold shadow-lg shadow-green-500/20 transition-all flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    جاري التسليم...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-5 h-5" />
                                    تسليم الإجابات
                                </>
                            )}
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                            className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/20 transition-all font-bold flex items-center gap-2"
                        >
                            التالي
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (mode === 'quiz' && questions.length === 0 && !loading) {
        return (
            <div className="max-w-4xl mx-auto text-center p-10">
                <div className="glass-panel p-10">
                    <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">لا توجد أسئلة</h2>
                    <p className="text-gray-400 mb-6">لم يتم العثور على أسئلة لهذا الاختبار.</p>
                    <button onClick={() => setMode('selection')} className="text-primary hover:underline">عودة للاختيار</button>
                </div>
            </div>
        );
    }

    if (mode === 'result' && result) {
        return (
            <div className="max-w-2xl mx-auto animate-in zoom-in duration-500 text-center pt-10">
                <div className="glass-panel p-10 border-green-500/30 shadow-green-500/10 mb-8 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-green-500/10 to-transparent pointer-events-none" />

                    <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 relative z-10">
                        <Trophy className="w-12 h-12 text-green-400" />
                    </div>

                    <h1 className="text-3xl font-bold mb-2 relative z-10">تم إنهاء الاختبار!</h1>
                    <p className="text-gray-400 mb-8 relative z-10">شكراً لك، إليك نتيجتك:</p>

                    <div className="text-6xl font-black text-white mb-4 relative z-10">
                        {result.score} <span className="text-2xl text-gray-500 font-normal">/ {result.totalQuestions}</span>
                    </div>

                    <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold mb-8 relative z-10 ${result.percentage >= 50 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        النسبة المئوية: {result.percentage.toFixed(1)}%
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                            <div className="text-gray-400 text-sm mb-1">الإجابات الصحيحة</div>
                            <div className="text-2xl font-bold text-green-400">{result.score}</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                            <div className="text-gray-400 text-sm mb-1">الإجابات الخاطئة</div>
                            <div className="text-2xl font-bold text-red-400">{result.totalQuestions - result.score}</div>
                        </div>
                    </div>

                    <button
                        onClick={() => { setMode('selection'); setResult(null); setSelectedSubjectId(null); setSelectedChapterId(null); setQuizMode('subject'); }}
                        className="w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl transition-all relative z-10 font-bold"
                    >
                        إجراء اختبار آخر
                    </button>

                    <button
                        onClick={() => navigate('/')}
                        className="w-full text-gray-500 hover:text-white py-3 mt-2 text-sm transition-all relative z-10"
                    >
                        العودة للوحة الصدارة
                    </button>
                </div>
            </div>
        );
    }

    // Fallback/Loading
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-gray-400 animate-pulse font-medium">جاري التحميل...</p>
        </div>
    );
};

export default StudentQuizView;
