import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY_USERS = '@jordapp_users';
const DEFAULT_USERS = [
  { email: 'user@gmail.com', password: '123456' },
  { email: 'admin@gmail.com', password: 'admin123' },
];

export const AppContext = createContext({
  isLoggedIn: false,
  currentUser: null,
  login: () => false,
  register: () => false,
  logout: () => {},
});

const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const storedUsers = await AsyncStorage.getItem(STORAGE_KEY_USERS);
        if (!storedUsers) {
          setIsHydrated(true);
          return;
        }

        const parsedUsers = JSON.parse(storedUsers);
        if (!Array.isArray(parsedUsers)) {
          setIsHydrated(true);
          return;
        }

        const mergedUsers = [
          ...DEFAULT_USERS,
          ...parsedUsers.filter(
            stored =>
              !DEFAULT_USERS.some(
                fallback =>
                  fallback.email.toLowerCase() === stored?.email?.toLowerCase(),
              ),
          ),
        ];
        setUsers(mergedUsers);
      } catch (error) {
        console.warn('Failed to load saved users:', error);
      } finally {
        setIsHydrated(true);
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const usersToPersist = users.filter(
      user =>
        !DEFAULT_USERS.some(
          fallback =>
            fallback.email.toLowerCase() === user.email.toLowerCase(),
        ),
    );

    AsyncStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(usersToPersist)).catch(
      error => {
        console.warn('Failed to save users:', error);
      },
    );
  }, [isHydrated, users]);

  const login = useCallback((email, password) => {
    const user = users.find(
      item =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.password === password,
    );

    if (!user) return false;

    setCurrentUser({ email: user.email });
    return true;
  }, [users]);

  const register = useCallback((email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) return false;

    const userExists = users.some(
      item => item.email.toLowerCase() === normalizedEmail,
    );
    if (userExists) return false;

    setUsers(prev => [...prev, { email: normalizedEmail, password }]);
    return true;
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const value = useMemo(
    () => ({
      isLoggedIn: !!currentUser,
      currentUser,
      login,
      register,
      logout,
    }),
    [currentUser, login, register, logout],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppProvider;
