import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginStudent = (data) => API.post('/students/login', data);
export const registerStudent = (data) => API.post('/students/register', data);
export const loginAdmin = (data) => API.post('/admins/login', data);

// Contacts
export const getContacts = (params) => API.get('/contacts', { params });
export const createContact = (data) => API.post('/contacts', data);
export const updateContact = (id, data) => API.put(`/contacts/${id}`, data);
export const deleteContact = (id) => API.delete(`/contacts/${id}`);

// Queries
export const submitQuery = (data) => API.post('/queries', data);
export const getAllQueries = (params) => API.get('/queries', { params });
export const updateQueryStatus = (id, data) => API.put(`/queries/${id}`, data);
export const getQueriesByEmail = (email) => API.get(`/queries/user/${email}`);

// Categories
export const getCategories = () => API.get('/categories');

export default API;