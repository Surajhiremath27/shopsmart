import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shopsmart_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('shopsmart_token')));
  const [wishlistIds, setWishlistIds] = useState([]);

  const loadWishlistIds = useCallback(async () => {
    const token = localStorage.getItem('shopsmart_token');
    if (!token) {
      setWishlistIds([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlistIds(data.productIds || []);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('shopsmart_token');
    if (!token) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data } = await api.get('/auth/profile');
        setUser(data.user);
        localStorage.setItem('shopsmart_user', JSON.stringify(data.user));
        await loadWishlistIds();
      } catch {
        localStorage.removeItem('shopsmart_token');
        localStorage.removeItem('shopsmart_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadWishlistIds]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('shopsmart_token', data.token);
    localStorage.setItem('shopsmart_user', JSON.stringify(data.user));
    setUser(data.user);
    await loadWishlistIds();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('shopsmart_token', data.token);
    localStorage.setItem('shopsmart_user', JSON.stringify(data.user));
    setUser(data.user);
    await loadWishlistIds();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('shopsmart_token');
    localStorage.removeItem('shopsmart_user');
    setUser(null);
    setWishlistIds([]);
  };

  const updateUserState = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('shopsmart_user', JSON.stringify(nextUser));
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      return { requiresAuth: true };
    }
    const { data } = await api.post(`/wishlist/${productId}`);
    setWishlistIds(data.productIds || []);
    return { added: data.added };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlistIds,
        login,
        register,
        logout,
        updateUserState,
        toggleWishlist,
        loadWishlistIds,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
