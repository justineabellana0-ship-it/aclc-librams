import api from './axios';

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');

// Books
export const getBooks = (params = {}) => api.get('/books', { params });
export const getBook = (id) => api.get(`/books/${id}`);
export const createBook = (data) => api.post('/books', data);
export const updateBook = (id, data) => api.put(`/books/${id}`, data);
export const deleteBook = (id) => api.delete(`/books/${id}`);

// Members
export const getMembers = (params = {}) => api.get('/members', { params });
export const getMember = (id) => api.get(`/members/${id}`);
export const createMember = (data) => api.post('/members', data);
export const updateMember = (id, data) => api.put(`/members/${id}`, data);
export const deleteMember = (id) => api.delete(`/members/${id}`);

// Loans
export const getLoans = (params = {}) => api.get('/loans', { params });
export const borrowBook = (bookId) => api.post('/loans/borrow', { bookId });
export const issueLoan = (data) => api.post('/loans', data);
export const returnLoan = (id) => api.put(`/loans/${id}/return`);
export const getStats = () => api.get('/loans/stats');

// Users (admin only)
export const getUsers = (params = {}) => api.get('/users', { params });
export const getUser = (id) => api.get(`/users/${id}`);
export const updateUserRole = (id, role) => api.put(`/users/${id}/role`, { role });
export const updateUserStatus = (id, status) => api.put(`/users/${id}/status`, { status });
export const deleteUser = (id) => api.delete(`/users/${id}`);
