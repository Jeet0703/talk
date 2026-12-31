import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, userApi } from '../api/endpoints';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

const USER_KEY = 'metralens_user';
const TOKEN_KEY = 'metralens_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const data = await authApi.login(credentials);
      const nextToken = data.token || data.accessToken;
      const nextUser = data.user || {
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        department: data.department,
        badgeNumber: data.badgeNumber,
      };
      setToken(nextToken);
      setUser({ ...nextUser, isPreview: false });
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      return await authApi.register(payload);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!token || user?.isPreview) return user;
    const profile = await userApi.getProfile();
    setUser((prev) => ({ ...prev, ...profile, isPreview: false }));
    return profile;
  };

  const enterPreviewSession = (role) => {
    const validRole = Object.values(ROLES).includes(role) ? role : ROLES.INSPECTOR;
    setToken(null);
    setUser({
      id: `preview-${validRole.toLowerCase()}`,
      fullName:
        validRole === ROLES.ADMIN
          ? 'Preview Administrator'
          : validRole === ROLES.INSPECTOR
          ? 'Preview LM Inspector'
          : 'Preview Consumer',
      email: `${validRole.toLowerCase()}@metralens.preview`,
      role: validRole,
      department: validRole === ROLES.CONSUMER ? 'Public Portal' : 'Department of Legal Metrology',
      badgeNumber: validRole === ROLES.INSPECTOR ? 'LM-PREVIEW-01' : undefined,
      isPreview: true,
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isPreview: Boolean(user?.isPreview),
        login,
        register,
        logout,
        refreshProfile,
        enterPreviewSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
