import api from './api';

export const getMembers = (page = 0, size = 10) => 
    api.get(`/members?page=${page}&size=${size}`);

export const getMemberById = (id) => api.get(`/members/${id}`);
export const getMemberByUserId = (userId) => api.get(`/members/user/${userId}`);
export const updateMember = (id, data) => api.put(`/members/${id}`, data);
export const deleteMember = (id) => api.delete(`/members/${id}`);
export const addFavorite = (id, bookId) => api.post(`/members/${id}/favorites/${bookId}`);
export const removeFavorite = (id, bookId) => api.delete(`/members/${id}/favorites/${bookId}`);
