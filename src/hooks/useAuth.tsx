import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import {
  getStoredToken,
  registerAuthHandlers,
  resetUnauthorizedGuard,
  setStoredToken,
} from '../services/httpClient';
import type { LoginRequest, User } from '../types/auth';
import type { ActiveSession } from '../types/booking';
import {
  clearServerTimeOffset,
  getTokenRemainingMs,
  syncServerTime,
} from '../utils/serverTime';
import { useToast } from './useToast';

const USER_STORAGE_KEY = 'nhip_auth_user';
const REDIRECT_STORAGE_KEY = 'nhip_post_login_redirect';
const MAX_TIMEOUT_MS = 2_147_483_647;

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  activeSession: ActiveSession | null;
  isLoadingSession: boolean;
  login: (payload: LoginRequest) => Promise<User>;
  logout: (options?: { reason?: string; preserveRedirect?: boolean }) => void;
  updateUserLocal: (user: User) => void;
  refreshActiveSession: () => Promise<ActiveSession | null>;
  setActiveSessionLocal: (session: ActiveSession | null) => void;
  consumePostLoginRedirect: () => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(() =>
    Boolean(getStoredToken())
  );
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const logoutTimerRef = useRef<number | null>(null);

  const clearLogoutTimer = useCallback(() => {
    if (logoutTimerRef.current !== null) {
      window.clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  }, []);

  const logout = useCallback(
    (options?: { reason?: string; preserveRedirect?: boolean }) => {
      clearLogoutTimer();
      setStoredToken(null);
      writeStoredUser(null);
      clearServerTimeOffset();
      setToken(null);
      setUser(null);
      setActiveSession(null);

      if (options?.preserveRedirect) {
        const currentPath = `${window.location.pathname}${window.location.search}`;
        if (
          currentPath &&
          !['/login', '/register', '/verify-otp'].includes(window.location.pathname)
        ) {
          try {
            sessionStorage.setItem(REDIRECT_STORAGE_KEY, currentPath);
          } catch {
            // Ignore
          }
        }
      }

      if (options?.reason) {
        showToast(options.reason, 'warning');
      }
      navigate('/login', { replace: true });
    },
    [clearLogoutTimer, navigate, showToast]
  );

  const scheduleAutoLogout = useCallback(
    (jwt: string) => {
      clearLogoutTimer();
      const remainingMs = getTokenRemainingMs(jwt);
      if (remainingMs === null) return;

      if (remainingMs <= 0) {
        logout({
          reason: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
          preserveRedirect: true,
        });
        return;
      }

      // Trigger auto-logout cleanly just as the token reaches expiration.
      const delay = Math.min(Math.max(0, remainingMs - 1000), MAX_TIMEOUT_MS);
      logoutTimerRef.current = window.setTimeout(() => {
        logout({
          reason: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
          preserveRedirect: true,
        });
      }, delay);
    },
    [clearLogoutTimer, logout]
  );

  const refreshActiveSession = useCallback(async (): Promise<ActiveSession | null> => {
    const currentToken = getStoredToken();
    if (!currentToken) {
      setActiveSession(null);
      return null;
    }
    setIsLoadingSession(true);
    try {
      const session = await bookingService.getMyActiveSession();
      setActiveSession(session);
      return session;
    } catch {
      return null;
    } finally {
      setIsLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    registerAuthHandlers({
      onUnauthorized: (code) => {
        const msg =
          code === 'TOKEN_EXPIRED'
            ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
            : 'Vui lòng đăng nhập để tiếp tục.';
        logout({ reason: msg, preserveRedirect: true });
      },
      onForbidden: (message) => {
        showToast(
          message || 'Bạn không có quyền thực hiện thao tác này.',
          'error'
        );
      },
    });
  }, [logout, showToast]);

  useEffect(() => {
    let active = true;
    const storedToken = getStoredToken();
    if (!storedToken) {
      setIsBootstrapping(false);
      return;
    }

    const remaining = getTokenRemainingMs(storedToken);
    if (remaining !== null && remaining <= 0) {
      logout({
        reason: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        preserveRedirect: true,
      });
      setIsBootstrapping(false);
      return;
    }

    scheduleAutoLogout(storedToken);

    (async () => {
      try {
        const me = await authService.getMe();
        if (!active) return;
        setUser(me);
        writeStoredUser(me);
        if (me.role === 'CUSTOMER') {
          await refreshActiveSession();
        }
      } catch {
        // 401 handled globally by httpClient
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-check token expiration on route change if needed
  useEffect(() => {
    if (!token) return;
    const remaining = getTokenRemainingMs(token);
    if (remaining !== null && remaining <= 0) {
      logout({
        reason: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        preserveRedirect: true,
      });
    }
  }, [location.pathname, token, logout]);

  const login = useCallback(
    async (payload: LoginRequest): Promise<User> => {
      const res = await authService.login(payload);
      syncServerTime(res.serverTime);
      resetUnauthorizedGuard();
      setStoredToken(res.token);
      writeStoredUser(res.user);
      setToken(res.token);
      setUser(res.user);
      scheduleAutoLogout(res.token);

      if (res.user.role === 'CUSTOMER') {
        void refreshActiveSession();
      } else {
        setActiveSession(null);
      }

      return res.user;
    },
    [refreshActiveSession, scheduleAutoLogout]
  );

  const updateUserLocal = useCallback((nextUser: User) => {
    setUser(nextUser);
    writeStoredUser(nextUser);
  }, []);

  const consumePostLoginRedirect = useCallback((): string => {
    try {
      const saved = sessionStorage.getItem(REDIRECT_STORAGE_KEY);
      if (saved) {
        sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
        return saved;
      }
    } catch {
      // Ignore
    }
    return '/events';
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isBootstrapping,
        activeSession,
        isLoadingSession,
        login,
        logout,
        updateUserLocal,
        refreshActiveSession,
        setActiveSessionLocal: setActiveSession,
        consumePostLoginRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
