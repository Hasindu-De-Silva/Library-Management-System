/* eslint-disable react-refresh/only-export-components */
import { createContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as loginApi, register as registerApi } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        const role = localStorage.getItem('role');
        const userId = localStorage.getItem('userId');
        const memberId = localStorage.getItem('memberId');
        if (token && username && role) {
            return { token, username, role, userId, memberId };
        }
        return null;
    });
    const [loading] = useState(false);
    const navigate = useNavigate();


    const login = async (credentials) => {
        try {
            const response = await loginApi(credentials);
            if (response.data.success) {
                const { token, username, role, userId, memberId } = response.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('username', username);
                localStorage.setItem('role', role);
                localStorage.setItem('userId', userId || '');
                localStorage.setItem('memberId', memberId || '');
                setUser({ token, username, role, userId, memberId });
                navigate('/dashboard');
                return { success: true };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (userData) => {
        try {
            const response = await registerApi(userData);
            if (response.data.success) {
                return { success: true };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
        localStorage.removeItem('memberId');
        setUser(null);
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
