import { createContext, useContext, useState, useCallback } from 'react';
import { useConvexAuth, useQuery, useMutation } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { anyApi } from 'convex/server';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const LOCAL_USER_KEY = 'fufe-demo-user';

export function AuthProviderFallback({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectTo, setAuthRedirectTo] = useState(null);

  const openAuthModal = useCallback((redirectTo = null) => {
    setAuthRedirectTo(redirectTo);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthRedirectTo(null);
  }, []);

  const saveUser = (nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(LOCAL_USER_KEY);
    }
  };

  const signInWithPassword = useCallback(async (email) => {
    const u = {
      _id: 'demo-user',
      name: email.split('@')[0],
      email,
      role: 'admin',
    };
    saveUser(u);
  }, []);

  const signUpWithPassword = useCallback(async () => {
    // Demo mode transitions directly to OTP step
    return { step: 'verify-otp' };
  }, []);

  const verifyOtp = useCallback(async ({ email, name }) => {
    const u = {
      _id: 'demo-user',
      name: name || email.split('@')[0],
      email,
      role: 'user',
    };
    saveUser(u);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const u = {
      _id: 'demo-google-user',
      name: 'Google User',
      email: 'student@gmail.com',
      role: 'user',
    };
    saveUser(u);
  }, []);

  const signOut = useCallback(async () => {
    saveUser(null);
  }, []);

  const updateProfile = useCallback(async (name, imageFile = null) => {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Tên hiển thị không được để trống.');

    let imageDataUrl = null;
    if (imageFile) {
      imageDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
        reader.readAsDataURL(imageFile);
      });
    }

    setUser((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        name: trimmed,
        ...(imageDataUrl ? { image: imageDataUrl } : {}),
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        authLoading: false,
        isConvexAuth: false,
        signInWithPassword,
        signUpWithPassword,
        verifyOtp,
        signInWithGoogle,
        signOut,
        updateProfile,
        authModalOpen,
        authRedirectTo,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProviderConvex({ children }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn, signOut: convexSignOut } = useAuthActions();
  const currentUser = useQuery(anyApi.users.currentUser, isAuthenticated ? {} : 'skip');
  const generateUploadUrlMut = useMutation(anyApi.users.generateAvatarUploadUrl);
  const updateProfileMut = useMutation(anyApi.users.updateProfile);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectTo, setAuthRedirectTo] = useState(null);

  const openAuthModal = useCallback((redirectTo = null) => {
    setAuthRedirectTo(redirectTo);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthRedirectTo(null);
  }, []);

  const signInWithPassword = useCallback(
    async (email, password) => {
      await signIn('password', {
        email: email.trim(),
        password,
        flow: 'signIn',
      });
    },
    [signIn]
  );

  const signUpWithPassword = useCallback(
    async ({ name, email, password }) => {
      const result = await signIn('password', {
        name: name.trim(),
        email: email.trim(),
        password,
        flow: 'signUp',
      });
      return result;
    },
    [signIn]
  );

  const verifyOtp = useCallback(
    async ({ email, code }) => {
      await signIn('password', {
        email: email.trim(),
        code: code.trim(),
        flow: 'email-verification',
      });
    },
    [signIn]
  );

  const signInWithGoogle = useCallback(async () => {
    await signIn('google', { redirectTo: window.location.origin });
  }, [signIn]);

  const signOut = useCallback(async () => {
    await convexSignOut();
  }, [convexSignOut]);

  const updateProfile = useCallback(
    async (name, imageFile = null) => {
      let imageStorageId;
      if (imageFile) {
        const uploadUrl = await generateUploadUrlMut({});
        const res = await fetch(uploadUrl, {
          method: 'POST',
          headers: { 'Content-Type': imageFile.type || 'application/octet-stream' },
          body: imageFile,
        });
        if (!res.ok) {
          throw new Error('Tải ảnh lên thất bại.');
        }
        const data = await res.json();
        imageStorageId = data.storageId;
      }

      return await updateProfileMut({
        name,
        ...(imageStorageId ? { imageStorageId } : {}),
      });
    },
    [generateUploadUrlMut, updateProfileMut]
  );

  return (
    <AuthContext.Provider
      value={{
        user: currentUser || null,
        isAuthenticated,
        isAdmin: currentUser?.role === 'admin',
        authLoading: isLoading || (isAuthenticated && currentUser === undefined),
        isConvexAuth: true,
        signInWithPassword,
        signUpWithPassword,
        verifyOtp,
        signInWithGoogle,
        signOut,
        updateProfile,
        authModalOpen,
        authRedirectTo,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
