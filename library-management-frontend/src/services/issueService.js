import api from './api';

export const issueBook = (bookId, memberId) => 
    api.post(`/issues/issue?bookId=${bookId}&memberId=${memberId}`);

export const returnBook = (issueId) => 
    api.post(`/issues/return/${issueId}`);

export const getAllIssues = (page = 0, size = 10) => 
    api.get(`/issues?page=${page}&size=${size}`);

export const getMemberIssues = (memberId, page = 0, size = 10) => 
    api.get(`/issues/member/${memberId}?page=${page}&size=${size}`);
