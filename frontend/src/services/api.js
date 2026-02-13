import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authService = {
  login: (credentials) => api.post('/auth/token', credentials),
  signup: (userData) => api.post('/auth/signup', userData),
  me: () => api.get('/auth/me'),
};

export const adminService = {
  // Module Management
  createModule: (roadmapId, module) => api.post(`/admin/roadmaps/${roadmapId}/modules`, module),
  getModules: (roadmapId) => api.get(`/admin/roadmaps/${roadmapId}/modules`),
  updateModule: (id, module) => api.put(`/admin/modules/${id}`, module),
  deleteModule: (id) => api.delete(`/admin/modules/${id}`),
  reorderModules: (roadmapId, items) => api.patch(`/admin/roadmaps/${roadmapId}/reorder`, { items }),

  // Topic Management (New Entity)
  createTopic: (moduleId, topic) => api.post(`/admin/modules/${moduleId}/topics`, topic),
  getTopics: (moduleId) => api.get(`/admin/modules/${moduleId}/topics`),
  updateTopic: (id, topic) => api.put(`/admin/topics/${id}`, topic),
  deleteTopic: (id) => api.delete(`/admin/topics/${id}`),
  
  // Problem Management
  createProblem: (problem) => api.post('/admin/problems', problem),
  updateProblem: (id, problem) => api.put(`/admin/problems/${id}`, problem),
  getProblems: () => api.get('/admin/problems'),
  deleteProblem: (id) => api.delete(`/admin/problems/${id}`),
  
  // Problem Management in Topic Context
  createProblemInTopic: (topicId, problem) => api.post(`/admin/topics/${topicId}/problems`, problem),
  getTopicProblems: (topicId) => api.get(`/admin/topics/${topicId}/problems`),
  reorderProblems: (topicId, items) => api.patch(`/admin/problems/${topicId}/reorder`, { items }),

  // Article Management
  createArticle: (topicId, article) => api.post(`/admin/topics/${topicId}/articles`, article),
  updateArticle: (id, article) => api.put(`/admin/articles/${id}`, article),
  deleteArticle: (id) => api.delete(`/admin/articles/${id}`),

  // Video Management
  createVideo: (topicId, video) => api.post(`/admin/topics/${topicId}/videos`, video),
  updateVideo: (id, video) => api.put(`/admin/videos/${id}`, video),
  deleteVideo: (id) => api.delete(`/admin/videos/${id}`),

  // Interview Management
  createInterviewQuestion: (topicId, question) => api.post(`/admin/topics/${topicId}/interview`, question),
  updateInterviewQuestion: (id, question) => api.put(`/admin/interview/${id}`, question),
  deleteInterviewQuestion: (id) => api.delete(`/admin/interview/${id}`),
  
  // Topic Block Management
  createTopicBlock: (block) => api.post('/admin/topic-blocks', block),
  updateTopicBlock: (id, block) => api.put(`/admin/topic-blocks/${id}`, block),
  deleteTopicBlock: (id) => api.delete(`/admin/topic-blocks/${id}`),
  reorderTopicBlocks: (items) => api.put('/admin/topic-blocks/reorder', { items }),

  // AI Generation
  generateAIContent: (data) => api.post('/admin/ai/generate', data),

  // Roadmap Management
  createRoadmap: (roadmap) => api.post('/admin/roadmaps', roadmap),
  updateRoadmap: (id, roadmap) => api.put(`/admin/roadmaps/${id}`, roadmap),
  getRoadmaps: () => api.get('/admin/roadmaps'),
  deleteRoadmap: (id) => api.delete(`/admin/roadmaps/${id}`),
};

export const userService = {
  getRoadmaps: () => api.get('/users/roadmaps'),
  getRoadmap: (slug) => api.get(`/users/roadmaps/${slug}`),
  updateProgress: (progress) => api.post('/users/progress', progress),
  getProgress: () => api.get('/users/progress'),
  enrollRoadmap: (roadmapId) => api.post('/users/enroll', null, { params: { roadmap_id: roadmapId } }),
  getEnrollments: () => api.get('/users/enrollments'),
  
  // New Hierarchy Fetchers
  getModule: (moduleId) => api.get(`/users/modules/${moduleId}`),
  getTopicContent: (topicId) => api.get(`/users/topics/${topicId}/content`),
  
  // Problem and Progress
  updateProblemStatus: (problemId, status) => api.post(`/users/problems/${problemId}/status`, null, { params: { status } }),
  getModuleProgress: (moduleId) => api.get(`/users/modules/${moduleId}/progress`),
  getRoadmapProgress: (roadmapId) => api.get(`/users/roadmaps/${roadmapId}/progress`),
  
  // Topic Progress
  updateTopicProgress: (topicId, progress) => api.post(`/users/topics/${topicId}/progress`, progress),
  getTopicProgress: (topicId) => api.get(`/users/topics/${topicId}/progress`),
};

export default api;
