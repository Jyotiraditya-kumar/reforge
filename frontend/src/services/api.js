import axios from 'axios';

const isProd = import.meta.env.MODE === 'production';
const api = axios.create({
  baseURL: isProd ? '/api' : '/api',
  headers: { "Content-Type": "application/json" },
  withCredentials: true, 
});

api.interceptors.request.use((config) => {
  const currentKey = localStorage.getItem('active_workspace_key') || 'dsa';

  config.params = {
    ...config.params,
    workspace_key: currentKey
  };

  return config;
}, (error) => {
  return Promise.reject(error);
});

export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const registerUser = (data) => api.post('/auth/register', data);
export const logoutUser = () => api.post('/auth/logout');
export const user = () => api.get('/auth/me');
export const updateProfile = (formData) => api.post('/user/profile', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' } 
});

export async function checkLogin() {
  try {
    const response = await user();
    return response.data; 
  } catch (error) {
    return null; 
  }
}



export const adminAPI = {

    searchLeetcode:       (query) => api.get(`/admin/search-leetcode?query=${query}`),
    bulkAddProblems:      (data) => api.post('/admin/problems/bulk', data),
    getSystemHealth:      () => api.get('/admin/system-health'),
    validateLinks:        () => api.get('/admin/validate-links'),
    getDirtyData:         () => api.get('/admin/dirty-data'),
    patchProblemMetadata: (problemId, metadata) => api.patch(`/admin/problems/${problemId}/metadata`, { metadata_bag: metadata }),

    getPrompts:          () => api.get('/admin/neural/prompts'),
    createPrompt:        (data) => api.post('/neural/prompts', data),   
    getTasks:            () => api.get('/admin/neural/tasks'),
    createTask:          (payload) => api.post('/admin/neural/tasks', payload),    
    getWorkspaceLists:   (workspaceId) => api.get(`/admin/workspaces/${workspaceId}/lists`),    
    commitTask:          (taskId) => api.post(`/admin/neural/tasks/${taskId}/commit`),
    purgeCache:          (pattern = null) => api.post('/admin/purge-cache', { pattern }),
};



export const workspaceAPI = {
  getDetails:            (key) => api.get(`/workspaces/${key}`),
  getAll:                () => api.get(`/workspaces/all`),
  getHierarchy:          (workspaceId) => api.get(`/workspaces/${workspaceId}/groupings`),
  getTags:               (workspaceId, groupingId = null) => api.get(`/workspaces/${workspaceId}/tags`, { params: { grouping_id: groupingId } }),
  createWorkspace:       (data) => api.post('/workspaces/create', data),
  updateConfig:          (id, config) => api.patch(`/workspaces/${id}/config`, { config }),
     
  getFlashcardLists:     (workspaceId) => api.get(`/workspaces/${workspaceId}/flashcard-lists`),
  createFlashcardList:   (workspaceId, data) => api.post(`/workspaces/${workspaceId}/flashcard-lists`, data),
};

export const flashcardsAPI = {
  getCards:              (listId) => api.get(`/flashcards/list/${listId}/cards`),
  addCard:               (listId, data) => api.post(`/flashcards/list/${listId}/cards`, data),
  updateCard:            (cardId, data) => api.put(`/flashcards/card/${cardId}`, data),
  deleteCard:            (cardId) => api.delete(`/flashcards/card/${cardId}`),
  bulkUpload:            (listId, file) => {
                             const formData = new FormData();
                             formData.append('file', file);
                             return api.post(`/flashcards/${listId}/bulk-import`, formData, {headers: { 'Content-Type': 'multipart/form-data' }});
                         },
  deleteFlashcardList:   (listId) => api.delete(`/flashcards/list/${listId}`),
  updateFlashcardList:   (listId, data) => api.put(`/flashcards/list/${listId}`, data),
  getGlobalTags:         () => api.get('/flashcards/tags/global')
  };


export const problemsAPI = {
  getList:               (params) => api.get('/problems/all', { params }),
  getOne:                (id) => api.get(`/problems/${id}`),
  update:                (id, payload) => api.put(`/problems/${id}`, payload),
  searchExternal:        (query) => api.get(`/admin/search-external`, { params: { query } }),
  ingest:                (payload) => api.post(`/admin/ingest`, payload),
  getMasteryStats:       (params) => api.get('/problems/patterns', { params }),
  createProblem:         (data) => api.post('/problems/create', data),
  previewExternal:       (tag, type) => api.post('/ingest/gate/preview', { tag, type }),
  bulkCommit:            (problems, workspaceId) => api.post('/ingest/gate/commit', { problems, workspace_id: workspaceId }),
  deleteProblem:         (id) => api.delete(`/problems/${id}`),
};

export const forgeAPI = {

  fetchDashboard:        () => api.get('/user/dashboard'),
  getDue:                (params) => api.get('/forge/due', { params }),
  submitReview:          (userProblemId, rating, note) => api.post(`/forge/review/${userProblemId}`, { rating, note }),
  updateNote:            (userProblemId, note) => api.put(`/forge/note/${userProblemId}`, { note }),
  fetchActivity:         () => api.get('/user/activity'),
};



export default api;