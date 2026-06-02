import api from './api';

export const placeHold = (bookId, memberId) => 
    api.post(`/holds?bookId=${bookId}&memberId=${memberId}`);

export const cancelHold = (holdId) => 
    api.put(`/holds/${holdId}/cancel`);

export const getAllHolds = () => 
    api.get('/holds');

export const getHoldsByBook = (bookId) => 
    api.get(`/holds/book/${bookId}`);

export const getMemberHolds = (memberId) => 
    api.get(`/holds/member/${memberId}`);
