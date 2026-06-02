import api from './api';

export const getAllFines = (page = 0, size = 10) => 
    api.get(`/fines?page=${page}&size=${size}`);

export const getMemberFines = (memberId, page = 0, size = 10) => 
    api.get(`/fines/member/${memberId}?page=${page}&size=${size}`);

export const payFine = (fineId) => 
    api.post(`/fines/${fineId}/pay`);

export const waiveFine = (fineId) => 
    api.post(`/fines/${fineId}/waive`);
