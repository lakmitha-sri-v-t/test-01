import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext();
const LOCAL_USER_KEY = '@fixitfast_local_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        setUser(fbUser);
        if (fbUser) {
          try {
            const snap = await getDoc(doc(db, 'users', fbUser.uid));
            if (snap.exists()) {
              setProfile(snap.data());
            } else {
              const baseProfile = {
                uid: fbUser.uid,
                name: fbUser.displayName || 'FixItFast Customer',
                email: fbUser.email,
                phone: '',
                address: '',
                photoURL: fbUser.photoURL || '',
                role: 'customer',
                createdAt: new Date().toISOString(),
              };
              await setDoc(doc(db, 'users', fbUser.uid), baseProfile);
              setProfile(baseProfile);
            }
          } catch (err) {
            console.warn('Profile fetch error:', err.message);
          }
        } else {
          setProfile(null);
        }
        setInitializing(false);
      });
      return unsubscribe;
    } else {
      (async () => {
        try {
          const saved = await AsyncStorage.getItem(LOCAL_USER_KEY);
          if (saved) {
            const parsed = JSON.parse(saved);
            setUser({ uid: parsed.uid, email: parsed.email, displayName: parsed.name });
            setProfile(parsed);
          }
        } catch (err) {
          console.warn('Local user load error:', err.message);
        } finally {
          setInitializing(false);
        }
      })();
    }
  }, []);

  const register = async ({ name, email, phone, password, role = 'customer' }) => {
    if (isFirebaseConfigured) {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });
      const newProfile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: '',
        photoURL: '',
        role,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      setProfile(newProfile);
      return cred.user;
    }
    const localProfile = {
      uid: `local-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: '',
      photoURL: '',
      role,
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(LOCAL_USER_KEY, JSON.stringify(localProfile));
    setUser({ uid: localProfile.uid, email: localProfile.email, displayName: localProfile.name });
    setProfile(localProfile);
    return localProfile;
  };

  const login = async (email, password) => {
    if (isFirebaseConfigured) {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return cred.user;
    }
    const lowerEmail = email.trim().toLowerCase();
    const saved = await AsyncStorage.getItem(LOCAL_USER_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.email === lowerEmail) {
        setUser({ uid: parsed.uid, email: parsed.email, displayName: parsed.name });
        setProfile(parsed);
        return parsed;
      }
    }
    const role = lowerEmail.includes('admin') ? 'admin' : 'customer';
    const localProfile = {
      uid: `local-${Date.now()}`,
      name: lowerEmail.split('@')[0],
      email: lowerEmail,
      phone: '+91 90000 00000',
      address: '123 Green Park, Bengaluru',
      photoURL: '',
      role,
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(LOCAL_USER_KEY, JSON.stringify(localProfile));
    setUser({ uid: localProfile.uid, email: localProfile.email, displayName: localProfile.name });
    setProfile(localProfile);
    return localProfile;
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await signOut(auth);
    } else {
      await AsyncStorage.removeItem(LOCAL_USER_KEY);
      setUser(null);
      setProfile(null);
    }
  };

  const resetPassword = async (email) => {
    if (isFirebaseConfigured) {
      await sendPasswordResetEmail(auth, email.trim());
    }
    return true;
  };

  const updateUserProfile = async (updates) => {
    const updated = { ...profile, ...updates, updatedAt: new Date().toISOString() };
    if (isFirebaseConfigured && user?.uid) {
      await updateDoc(doc(db, 'users', user.uid), updates);
      if (updates.name) {
        await updateProfile(auth.currentUser, { displayName: updates.name });
      }
    } else {
      await AsyncStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));
    }
    setProfile(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        initializing,
        isAdmin: profile?.role === 'admin',
        isFirebaseConfigured,
        register,
        login,
        logout,
        resetPassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
