'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '@/types';
import { LMSStore } from '@/lib/store/lms-store';
import { INITIAL_PROFILES } from '@/lib/store/mock-data';

interface AuthContextType {
  user: UserProfile;
  role: UserRole;
  allProfiles: UserProfile[];
  switchUser: (profile: UserProfile) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  logout: () => void;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(INITIAL_PROFILES[0]);
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const currentUser = LMSStore.getCurrentUser();
    const profiles = LMSStore.getProfiles();
    setUser(currentUser);
    setAllProfiles(profiles);
  }, []);

  const switchUser = (newProfile: UserProfile) => {
    LMSStore.setCurrentUser(newProfile);
    setUser(newProfile);
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    LMSStore.updateProfileRole(userId, newRole);
    setAllProfiles(LMSStore.getProfiles());
    if (user.id === userId) {
      setUser((prev) => ({ ...prev, role: newRole }));
    }
  };

  const logout = () => {
    LMSStore.logout();
    // Default to student or first profile
    const fallback = INITIAL_PROFILES[2]; // Siti Rahma
    setUser(fallback);
  };

  const resetDemoData = () => {
    LMSStore.resetToDemoData();
    setUser(INITIAL_PROFILES[0]);
    setAllProfiles(INITIAL_PROFILES);
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user.role,
        allProfiles,
        switchUser,
        updateUserRole,
        logout,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
