import React, { createContext, useState, useEffect } from 'react';
import { productAPI } from '../services/api';

// context used by any component that needs the list of product categories and subcategories
export const CategoryContext = createContext({
  categories: [],
  loading: false,
  refreshCategories: () => {}
});

export const CategoryProvider = ({ children }) => {
  const [categories, setCategories] = useState(() => {
    // hydrate from localStorage so the list survives a reload
    try {
      const saved = localStorage.getItem('categories');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('[CategoryProvider] error parsing saved categories', e.message);
    }
    return [];
  });
  const [loading, setLoading] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      // fetch all categories from backend, including subcategories
      const resp = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5001/api'}/categories`);
      if (!resp.ok) {
        console.warn('[CategoryProvider] failed to fetch categories, status', resp.status);
        return;
      }
      const data = await resp.json();
      let list = [];
      if (data.success && Array.isArray(data.categories)) {
        // filter to only active categories, keep full objects
        list = data.categories.filter(cat => cat.status === 'active');
      } else if (Array.isArray(data)) {
        list = data.filter(cat => cat.status === 'active');
      }

      if (list.length > 0) {
        setCategories(list);
        try {
          localStorage.setItem('categories', JSON.stringify(list));
        } catch {}
      } else {
        console.log('[CategoryProvider] no active categories found');
      }
    } catch (err) {
      console.warn('[CategoryProvider] failed to fetch categories', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // initial load
    fetchCategories();

    // poll periodically so admin changes appear automatically
    // use shorter interval for snappier updates
    const intervalId = setInterval(fetchCategories, 15000); // 15s

    // also refresh when the page becomes visible again (user may have switched tabs)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchCategories();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <CategoryContext.Provider value={{ categories, loading, refreshCategories: fetchCategories }}>
      {children}
    </CategoryContext.Provider>
  );
};
