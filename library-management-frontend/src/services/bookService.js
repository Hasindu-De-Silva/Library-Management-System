import api from './api';

export const getBooks = (page = 0, size = 10, search = '', category = '', mediaType = '', branchLocation = '') => 
    api.get('/books', {
        params: {
            page,
            size,
            search: search || undefined,
            category: category || undefined,
            mediaType: mediaType || undefined,
            branchLocation: branchLocation || undefined
        }
    });

export const getBookById = (id) => api.get(`/books/${id}`);
export const addBook = (data) => api.post('/books', data);
export const updateBook = (id, data) => api.put(`/books/${id}`, data);
export const deleteBook = (id) => api.delete(`/books/${id}`);
