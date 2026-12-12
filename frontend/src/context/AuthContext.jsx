import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUserApi, loginApi, registerApi, logoutApi } from '../services/auth.service';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user status on initial load
  const fetchUser = async () => {
    try {
      setLoading(true);
      const res = await getCurrentUserApi();
      if (res.success && res.data?.user) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (credentials) => {
    try {
      const res = await loginApi(credentials);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        toast.success(res.message || 'Logged in successfully!');
        return res.data.user;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const res = await registerApi(userData);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        toast.success(res.message || 'Account created successfully!');
        return res.data.user;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please check inputs.';
      toast.error(msg);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
      setUser(null);
      toast.success('Logged out successfully');
    } catch (err) {
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isProfileCompleted: user?.isProfileCompleted || false,
        login,
        register,
        logout,
        fetchUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
