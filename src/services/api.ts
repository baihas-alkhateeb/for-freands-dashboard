import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5234/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface Subject {
    id: string;
    name: string;
    description: string;
    stageId: string;
    level: string;
    examQuestionCount?: number;
}

export interface LoginResponse {
    id: string;
    username: string;
    role: 'SuperAdmin' | 'Assistant' | 'Student'; // Match App.tsx
    assignedSubjectIds: string[];
    token: string;
}

export const authService = {
    login: async (username: string, password: string): Promise<LoginResponse> => {
        const response = await api.post<LoginResponse>('/auth/login', { username, password });
        return response.data;
    },
    register: async (username: string, password: string): Promise<LoginResponse> => {
        const response = await api.post<LoginResponse>('/auth/register', { username, password });
        return response.data;
    },
};

export const userService = {
    getUsers: async (adminId: string, role?: string) => {
        const response = await api.get('/users', {
            params: { role },
            headers: { adminId },
        });
        return response.data;
    },
    updatePermissions: async (adminId: string, userId: string, role: string, assignedSubjectIds: string[]) => {
        const response = await api.put(`/users/${userId}/permissions`,
            { role, assignedSubjectIds },
            { headers: { superAdminId: adminId } }
        );
        return response.data;
    },
    addAssistant: async (adminId: string, assistantData: any) => {
        const response = await api.post('/users/assistant', assistantData, {
            headers: { superAdminId: adminId }
        });
        return response.data;
    },
    deleteUser: async (adminId: string, userId: string) => {
        const response = await api.delete(`/users/${userId}`, {
            headers: { superAdminId: adminId }
        });
        return response.data;
    },
    updateProfile: async (userId: string, profileData: { username: string, password?: string, currentPassword: string }) => {
        const response = await api.put(`/users/${userId}/profile`, profileData);
        return response.data;
    }
};

export const subjectService = {
    getAll: async (adminId?: string) => {
        const config = adminId ? { headers: { 'X-User-Id': adminId } } : {};
        const response = await api.get('/Subjects', config);
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/Subjects/${id}`);
        return response.data;
    },
    create: async (adminId: string, subject: any) => {
        const response = await api.post('/Subjects', subject, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    update: async (adminId: string, id: string, subject: any) => {
        const response = await api.put(`/Subjects/${id}`, subject, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    delete: async (adminId: string, id: string) => {
        const response = await api.delete(`/Subjects/${id}`, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    }
};


export const stageService = {
    getAll: async () => {
        const response = await api.get('/Stages');
        return response.data;
    },
    create: async (adminId: string, stage: any) => {
        const response = await api.post('/Stages', stage, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    update: async (adminId: string, id: string, stage: any) => {
        const response = await api.put(`/Stages/${id}`, stage, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    delete: async (adminId: string, id: string, confirmation: string = "") => {
        const response = await api.delete(`/Stages/${id}`, {
            headers: { 'X-User-Id': adminId },
            params: { confirmation }
        });
        return response.data;
    }
};

export const questionService = {
    getByChapterId: async (chapterId: string) => {
        // Since we don't have a direct endpoint for filtered questions, we might need to filter client side or backend 
        // Backend GetQuestionsAsync allows chapterId filtering
        const response = await api.get(`/Questions?chapterId=${chapterId}`);
        return response.data;
    },
    create: async (adminId: string, question: any) => {
        const response = await api.post('/Questions', question, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    update: async (adminId: string, id: string, question: any) => {
        const response = await api.put(`/Questions/${id}`, question, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    delete: async (adminId: string, id: string) => {
        const response = await api.delete(`/Questions/${id}`, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    generateFromPdf: async (file: File, chapterId: string, count: number, difficulty: number, questionType: number, language: string) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post(`/Questions/GenerateFromPdf?chapterId=${chapterId}&count=${count}&difficulty=${difficulty}&questionType=${questionType}&language=${language}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    extractFromTemplate: async (file: File, chapterId: string) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post(`/Questions/ExtractFromTemplate?chapterId=${chapterId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    approveMultiple: async (adminId: string, questions: any[]) => {
        const response = await api.post('/Questions/ApproveMultiple', questions, {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    }
};

export const quizService = {
    getLeaderboard: async (adminId: string) => {
        const response = await api.get('/QuizResults/Leaderboard', {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    startQuiz: async (subjectId: string | null, chapterId: string | null, count: number = 10) => {
        const params = new URLSearchParams();
        if (subjectId) params.append('subjectId', subjectId);
        if (chapterId) params.append('chapterId', chapterId);
        params.append('count', count.toString());

        const response = await api.get(`/student/quiz/start?${params.toString()}`);
        return response.data;
    },
    submitQuiz: async (studentId: string, submission: any) => {
        const response = await api.post('/student/quiz/submit', submission, {
            headers: { 'X-User-Id': studentId }
        });
        return response.data;
    }
};

export const reportsService = {
    getStudentCount: async (adminId: string) => {
        const response = await api.get('/reports/student-count', {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    getQuestionCount: async (adminId: string) => {
        const response = await api.get('/reports/question-count', {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    getSubjectCount: async (adminId: string) => {
        const response = await api.get('/reports/subject-count', {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    },
    getRecentActivities: async (adminId: string) => {
        const response = await api.get('/activitylogs', {
            headers: { 'X-User-Id': adminId }
        });
        return response.data;
    }
};

export default api;
