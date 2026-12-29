import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { API_BASE_URL, ApiRequestError, api, getToken, setPreviewUser, setToken } from '../lib/api';
import { demoEngine } from '../lib/demoEngine';
import type { User } from '../types';

export interface OtpRequestResponse {
  sent: boolean;
  channel: 'sms';
  delivery: 'sms';
  provider: string;
  maskedPhone: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
  notice: string;
}

export interface AuthConfig {
  loginMethod: 'email+password';
  otpRequired: false;
  otpLength: number;
  otpTtlSeconds: number;
  smsConfigured: boolean;
  verifyConfigured: boolean;
  delivery: 'twilio_verify' | 'sms' | 'unavailable';
  notice: string;
}

export interface RecoveryConfig {
  emailConfigured: boolean;
  notice: string;
}

interface AuthValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, phone?: string) => Promise<User>;
  register: (name: string, email: string, password: string, phone?: string, city?: string) => Promise<User>;
  requestOtp: (email: string, phone: string) => Promise<OtpRequestResponse>;
  verifyOtp: (email: string, phone: string, otp: string) => Promise<User>;
  getAuthConfig: () => Promise<AuthConfig>;
  getRecoveryConfig: () => Promise<RecoveryConfig>;
  requestPasswordReset: (email: string) => Promise<{ sent: boolean; message: string }>;
  validateResetToken: (token: string) => Promise<{ valid: boolean }>;
  resetPassword: (token: string, password: string) => Promise<{ reset: boolean; message: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<User>;
  logout: () => void;
  updateProfile: (fields: Partial<Pick<User, 'name' | 'phone' | 'city' | 'avatar'>>) => Promise<User>;
}

interface AuthResponse { token: string; user: User }

const AuthContext = createContext<AuthValue | null>(null);

// Stateless capability lookups are stable across renders so pages can fetch once safely.
const getAuthConfig = () => api.get<AuthConfig>('auth/otp/config');
const getRecoveryConfig = () => api.get<RecoveryConfig>('auth/recovery/config');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!getToken()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await api.get<{ user: User }>('auth/me');
        if (active) {
          setUser(res.user);
          setPreviewUser(res.user);
        }
      } catch (err) {
        // Only an invalid/expired session should clear the token; a transient
        // 503 database outage must not silently sign out an authenticated user.
        if (err instanceof ApiRequestError && (err.status === 401 || err.code === 'UNAUTHORIZED')) {
          setToken(null);
          setPreviewUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = (res: AuthResponse) => {
    setToken(res.token);
    setPreviewUser(res.user);
    setUser(res.user);
    return res.user;
  };

  const login = async (email: string, password: string, phone?: string) => {
    const res = await api.post<AuthResponse>('auth/login', {
      email,
      password,
      ...(phone?.trim() ? { phone } : {}),
    });
    return persistSession(res);
  };

  const register = async (name: string, email: string, password: string, phone?: string, city?: string) => {
    const res = await api.post<AuthResponse>('auth/register', {
      name,
      email,
      password,
      phone: phone?.trim() || '',
      city: city?.trim() || '',
    });
    // Registration creates a persistent MongoDB account and issues a real JWT session.
    return persistSession(res);
  };

  const requestOtp = (email: string, phone: string) =>
    api.post<OtpRequestResponse>('auth/otp/request', { email, phone });

  const verifyOtp = async (email: string, phone: string, otp: string) => {
    const res = await api.post<AuthResponse>('auth/otp/verify', { email, phone, otp });
    return persistSession(res);
  };

  const requestPasswordReset = (email: string) =>
    api.post<{ sent: boolean; message: string }>('auth/password/forgot', { email });
  const validateResetToken = (token: string) =>
    api.post<{ valid: boolean }>('auth/password/validate-token', { token });
  const resetPassword = (token: string, password: string) =>
    api.post<{ reset: boolean; message: string }>('auth/password/reset', { token, password });

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const res = await api.post<AuthResponse>('auth/password/change', { currentPassword, newPassword });
    return persistSession(res);
  };

  const logout = () => {
    const token = getToken();
    if (token) {
      // Best-effort server acknowledgement; JWT is stateless and local cleanup is immediate.
      void fetch(`${API_BASE_URL.replace(/\/+$/, '')}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
    setPreviewUser(null);
    demoEngine.clearSession();
    setUser(null);
  };

  const updateProfile = async (fields: Partial<Pick<User, 'name' | 'phone' | 'city' | 'avatar'>>) => {
    const res = await api.put<{ user: User }>('auth/profile', fields);
    setUser(res.user);
    setPreviewUser(res.user);
    return res.user;
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, requestOtp, verifyOtp,
      getAuthConfig, getRecoveryConfig, requestPasswordReset, validateResetToken,
      resetPassword, changePassword, logout, updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
