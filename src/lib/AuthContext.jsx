import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { getCurrentUser, signOut, redirectToLogin } from '@/lib/auth';

const AuthContext = createContext();

const AUTH_TIMEOUT_MS = 5000; // 5 second max wait

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    checkUserAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      console.log('[Auth] State change:', event);
      // Don't re-check on TOKEN_REFRESHED or INITIAL_SESSION
      if (event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') return;
      await checkUserAuth();
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);

      // ── RACE: auth check vs 5-second timeout ──
      const authPromise = getCurrentUser();
      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => resolve('TIMEOUT'), AUTH_TIMEOUT_MS);
      });

      const result = await Promise.race([authPromise, timeoutPromise]);

      if (result === 'TIMEOUT') {
        console.warn('[Auth] Auth check timed out — proceeding without user');
        setUser(null);
        setIsAuthenticated(false);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        return;
      }

      setUser(result);
      setIsAuthenticated(!!result);
    } catch (error) {
      console.error('[Auth] Check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoadingAuth(false);
      setAuthChecked(true);
    }
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    signOut(shouldRedirect ? '/' : null);
  };

  const navigateToLogin = () => {
    redirectToLogin('/dashboard');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
    }}>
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