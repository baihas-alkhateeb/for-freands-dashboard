import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import QuestionsManager from '../components/questions/QuestionsManager';
import { subjectService } from '../services/api';

interface QuestionsViewProps {
    adminId: string;
    role?: string;
    assignedSubjectIds?: string[];
}

const QuestionsView: React.FC<QuestionsViewProps> = ({ adminId, role, assignedSubjectIds = [] }) => {
    const { subjectId, chapterId } = useParams<{ subjectId: string; chapterId: string }>();
    const navigate = useNavigate();
    const [chapterTitle, setChapterTitle] = useState('');
    const [loading, setLoading] = useState(true);

    const readOnly = role === 'Assistant' && !(assignedSubjectIds || []).includes(subjectId || '');

    useEffect(() => {
        const fetchChapterInfo = async () => {
            if (!subjectId || !chapterId) return;
            try {
                const subject = await subjectService.getById(subjectId);
                const chapter = subject.chapters.find((c: any) => c.id === chapterId);
                if (chapter) {
                    setChapterTitle(chapter.title);
                } else {
                    console.error('Chapter not found');
                    navigate(`/subjects/${subjectId}`);
                }
            } catch (error) {
                console.error('Failed to fetch subject details', error);
                navigate('/subjects');
            } finally {
                setLoading(false);
            }
        };

        fetchChapterInfo();
    }, [subjectId, chapterId, navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (!subjectId || !chapterId) return null;

    return (
        <QuestionsManager
            chapterId={chapterId}
            chapterTitle={chapterTitle}
            subjectId={subjectId}
            adminId={adminId}
            onClose={() => navigate(`/subjects/${subjectId}`)}
            isStandalone={true}
            readOnly={readOnly}
        />
    );
};

export default QuestionsView;
