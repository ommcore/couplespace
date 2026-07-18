import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { dbService } from '../services/db';
import { isFirebaseAvailable, auth as firebaseAuth } from '../services/firebase';
import { signInWithEmailAndPassword, signOut as fbSignOut, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

interface AuthContextType {
  user: UserProfile | null;
  partner: UserProfile | null;
  loading: boolean;
  isFirebase: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, displayName: string) => Promise<void>;
  connectSpace: (inviteCode: string) => Promise<boolean>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  switchActiveUser: (uid: 'user-a' | 'user-b') => void;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [partner, setPartner] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync state from dbService
  const refreshProfiles = () => {
    if (!isFirebaseAvailable) {
      const activeUser = dbService.getActiveUser();
      const storedLogin = localStorage.getItem('couple_space_logged_in');
      
      if (storedLogin === 'true' && activeUser) {
        setUser(activeUser);
        if (activeUser.partnerUid) {
          const partnerProfile = dbService.getPartnerUser();
          setPartner(partnerProfile);
        } else {
          setPartner(null);
        }
      } else {
        setUser(null);
        setPartner(null);
      }
    }
  };

  useEffect(() => {
    // Initial load
    refreshProfiles();
    setLoading(false);

    const unsubscribe = dbService.subscribe((type) => {
      if (
        type === 'USER_UPDATED' || 
        type === 'USER_CONTEXT_SWITCHED' || 
        type === 'DAILY_QUESTION_UPDATED'
      ) {
        refreshProfiles();
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, _password: string) => {
    setLoading(true);
    try {
      if (isFirebaseAvailable && firebaseAuth) {
        // Real Firebase Auth
        await signInWithEmailAndPassword(firebaseAuth, email, _password);
      } else {
        // Mock Auth
        localStorage.setItem('couple_space_logged_in', 'true');
        // If email matches taylor, switch to user-b, else user-a
        if (email.toLowerCase().includes('taylor')) {
          dbService.switchUser('user-b');
        } else {
          dbService.switchUser('user-a');
        }
        refreshProfiles();
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseAvailable && firebaseAuth) {
        await fbSignOut(firebaseAuth);
      } else {
        localStorage.removeItem('couple_space_logged_in');
        setUser(null);
        setPartner(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, displayName: string) => {
    setLoading(true);
    try {
      if (isFirebaseAvailable && firebaseAuth) {
        // In real Firebase we would create account and create Firestore document
        await createUserWithEmailAndPassword(firebaseAuth, email, 'password123');
      } else {
        // Mock Register: Create new User A style
        const newUser: UserProfile = {
          uid: 'user-' + Math.random().toString(36).substring(2, 7),
          email,
          displayName,
          inviteCode: displayName.toUpperCase().substring(0, 4) + Math.floor(100 + Math.random() * 900),
          streak: 1,
          lastActive: Date.now()
        };
        // Save in local db
        localStorage.setItem(`couple_space_user_${newUser.uid}`, JSON.stringify(newUser));
        localStorage.setItem('couple_space_logged_in', 'true');
        
        // Update mockDb active uid
        dbService.updateUserProfile(newUser.uid, newUser);
        // Switch to this new user
        // Note: For mock simplicity, we will just simulate connecting to a default mock partner
        setUser(newUser);
        setPartner(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const connectSpace = async (inviteCode: string): Promise<boolean> => {
    if (!user) return false;

    // Check if code matches standard partners
    let partnerProfile: UserProfile | null = null;
    
    if (inviteCode === 'TAYL456') {
      partnerProfile = dbService.getUserProfile('user-b');
    } else if (inviteCode === 'ALEX123') {
      partnerProfile = dbService.getUserProfile('user-a');
    }

    if (partnerProfile) {
      // Connect them
      const spaceId = 'space-' + Math.random().toString(36).substring(2, 7);
      
      const updatedUser = dbService.updateUserProfile(user.uid, {
        partnerUid: partnerProfile.uid,
        partnerName: partnerProfile.displayName,
        partnerPhotoURL: partnerProfile.photoURL,
        spaceId
      });

      dbService.updateUserProfile(partnerProfile.uid, {
        partnerUid: user.uid,
        partnerName: user.displayName,
        partnerPhotoURL: user.photoURL,
        spaceId
      });

      setUser(updatedUser);
      setPartner(partnerProfile);
      return true;
    }

    // Custom invite code simulation
    if (inviteCode.length > 3) {
      const mockPartner: UserProfile = {
        uid: 'user-' + Math.random().toString(36).substring(2, 7),
        email: 'partner@couplespace.app',
        displayName: 'My Love',
        photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
        bio: 'So happy to be connected! ❤️',
        location: 'Somewhere close',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        inviteCode: 'LOVE789',
        partnerUid: user.uid,
        partnerName: user.displayName,
        spaceId: 'space-custom'
      };

      dbService.updateUserProfile(mockPartner.uid, mockPartner);
      const updatedUser = dbService.updateUserProfile(user.uid, {
        partnerUid: mockPartner.uid,
        partnerName: mockPartner.displayName,
        partnerPhotoURL: mockPartner.photoURL,
        spaceId: 'space-custom'
      });

      setUser(updatedUser);
      setPartner(mockPartner);
      return true;
    }

    return false;
  };

  const updateProfile = async (profile: Partial<UserProfile>) => {
    if (!user) return;
    const updated = dbService.updateUserProfile(user.uid, profile);
    setUser(updated);
  };

  const switchActiveUser = (uid: 'user-a' | 'user-b') => {
    if (isFirebaseAvailable) return;
    dbService.switchUser(uid);
    // Explicitly update logged in context
    localStorage.setItem('couple_space_logged_in', 'true');
    refreshProfiles();
  };

  const resetPassword = async (email: string) => {
    // Simulated or Real reset
    console.log(`Sending password reset link to: ${email}`);
  };

  return (
    <AuthContext.Provider value={{
      user,
      partner,
      loading,
      isFirebase: isFirebaseAvailable,
      login,
      logout,
      register,
      connectSpace,
      updateProfile,
      switchActiveUser,
      resetPassword
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
