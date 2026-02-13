import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // We need a way to validate the token and get user details.
      // Since I missed the /me endpoint, I'll rely on decoding the token for now or assume valid if present.
      // Better: try to fetch user details. I'll add the /me endpoint.
      // For now, let's decode the token locally or just set "authenticated" state.
      // Ideally, we fetch the user.
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
        // Need to implement /auth/me in backend
        const response = await api.get('/auth/me'); 
        setUser(response.data);
        return response.data;
    } catch (error) {
        console.error("Failed to fetch user", error);
        logout();
        throw error;
    } finally {
        setLoading(false);
    }
  };

  const login = async (email, password) => {
    const formData = new FormData();
    formData.append('username', email); // OAuth2 expects 'username'
    formData.append('password', password);
    
    const response = await authService.login(formData);
    const { access_token } = response.data;
    localStorage.setItem('token', access_token);
    const user = await fetchUser();
    return user;
  };

  const signup = async (userData) => {
    const response = await authService.signup(userData);
    // Auto login after signup? Or require login. 
    // Let's require login for simplicity or just auto-login.
    // Spec doesn't say. Let's redirect to login.
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
