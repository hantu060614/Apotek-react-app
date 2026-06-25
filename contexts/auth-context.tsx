import AsyncStorage from '@react-native-async-storage/async-storage';
import { Href, router } from 'expo-router';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import CryptoJS from 'crypto-js';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';

import { db } from '@/config/firebase';

export type UserRole = 'admin' | 'kasir';

export type UserSession = {
  id: string;
  username: string;
  namaLengkap: string;
  role: UserRole;
};

type LoginResult =
  | { success: true; role: UserRole }
  | { success: false; message: string };

type AuthContextValue = {
  user: UserSession | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
};

const SESSION_KEY = '@apotek_session';

const defaultUsers = [
  {
    username: 'admin',
    password: '123',
    role: 'admin' as const,
    namaLengkap: 'Administrator',
  },
  {
    username: 'kasir',
    password: '123',
    role: 'kasir' as const,
    namaLengkap: 'Kasir Apotek',
  },
];

const AuthContext = createContext<AuthContextValue | null>(null);

function hashPassword(password: string) {
  return CryptoJS.SHA256(password).toString();
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'kasir';
}

function mapUserSession(id: string, data: Record<string, unknown>): UserSession | null {
  if (!isUserRole(data.role)) {
    return null;
  }

  return {
    id,
    username: typeof data.username === 'string' ? data.username : '',
    namaLengkap: typeof data.namaLengkap === 'string' ? data.namaLengkap : '',
    role: data.role,
  };
}

export async function initDefaultUsers() {
  await Promise.all(
    defaultUsers.map(async (user) => {
      const usersQuery = query(collection(db, 'tbusers'), where('username', '==', user.username));
      const snapshot = await getDocs(usersQuery);

      if (!snapshot.empty) {
        return;
      }

      await setDoc(doc(db, 'tbusers', user.username), {
        username: user.username,
        password: hashPassword(user.password),
        role: user.role,
        namaLengkap: user.namaLengkap,
        createdAt: serverTimestamp(),
      });
    })
  );
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function bootstrapAuth() {
      try {
        await initDefaultUsers();

        const savedSession = await AsyncStorage.getItem(SESSION_KEY);
        if (savedSession) {
          const parsed = JSON.parse(savedSession) as UserSession;
          if (parsed.id && parsed.username && isUserRole(parsed.role)) {
            setUser(parsed);
          }
        }
      } catch (error) {
        console.log('Gagal menyiapkan autentikasi:', error);
      } finally {
        setIsLoading(false);
      }
    }

    bootstrapAuth();
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<LoginResult> => {
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanUsername || !password) {
      return { success: false, message: 'Username dan password wajib diisi.' };
    }

    try {
      const usersQuery = query(collection(db, 'tbusers'), where('username', '==', cleanUsername));
      const snapshot = await getDocs(usersQuery);

      if (snapshot.empty) {
        return { success: false, message: 'Username atau password salah.' };
      }

      const userDoc = snapshot.docs[0];
      const data = userDoc.data();
      if (data.password !== hashPassword(password)) {
        return { success: false, message: 'Username atau password salah.' };
      }
      const session = mapUserSession(userDoc.id, data);

      if (!session) {
        return { success: false, message: 'Data user tidak valid.' };
      }

      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);

      return { success: true, role: session.role };
    } catch (error) {
      console.log('Gagal login:', error);
      return { success: false, message: 'Login gagal. Cek koneksi dan Firestore rules.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
    router.replace('/login' as Href);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isLoading,
      login,
      logout,
    }),
    [isLoading, login, logout, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
