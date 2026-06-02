import api from './api';

export const getAllVendors = () => api.get('/acquisitions/vendors');
export const createVendor = (data) => api.post('/acquisitions/vendors', data);
export const updateVendor = (id, data) => api.put(`/acquisitions/vendors/${id}`, data);
export const deleteVendor = (id) => api.delete(`/acquisitions/vendors/${id}`);

export const getAllOrders = () => api.get('/acquisitions/orders');
export const createOrder = (data) => api.post('/acquisitions/orders', data);
export const updateOrder = (id, data) => api.put(`/acquisitions/orders/${id}`, data);

export const getBudgetByDepartment = () => api.get('/acquisitions/budget/department');
export const getBudgetByCategory = () => api.get('/acquisitions/budget/category');
