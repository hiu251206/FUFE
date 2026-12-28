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
  const [demoUsers, setDemoUsers] = useState([
    {
      _id: 'demo-user',
      name: 'Admin Demo',
      email: 'admin@fufe.edu.vn',
      role: 'admin',
      status: 'active',
    },
    {
      _id: 'demo-student',
      name: 'Nguyễn Văn A',
      email: 'student@fufe.edu.vn',
      role: 'user',
      status: 'active',
    },
  ]);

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

  const createUser = useCallback(async ({ name, email, role }) => {
    const trimmedEmail = email.trim().toLowerCase();
    setDemoUsers((prev) => {
      if (prev.some((u) => u.email.toLowerCase() === trimmedEmail)) {
        throw new Error('Email này đã tồn tại trong hệ thống.');
      }
      return [
        ...prev,
        {
          _id: `demo-${Date.now()}`,
          name: name.trim(),
          email: trimmedEmail,
          role,
          status: 'active',
        },
      ];
    });
  }, []);

  const updateUser = useCallback(async ({ userId, role }) => {
    setDemoUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, role } : u))
    );
  }, []);

  const toggleUserStatus = useCallback(async (userId) => {
    setDemoUsers((prev) =>
      prev.map((u) =>
        u._id === userId
          ? { ...u, status: u.status === 'disabled' ? 'active' : 'disabled' }
          : u
      )
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isDisabled: user?.status === 'disabled',
        authLoading: false,
        isConvexAuth: false,
        signInWithPassword,
        signUpWithPassword,
        verifyOtp,
        signInWithGoogle,
        signOut,
        updateProfile,
        usersList: demoUsers,
        createUser,
        updateUser,
        toggleUserStatus,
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
  const isAdmin = currentUser?.role === 'admin';
  const usersList = useQuery(anyApi.users.list, isAdmin ? {} : 'skip');

  const generateUploadUrlMut = useMutation(anyApi.users.generateAvatarUploadUrl);
  const updateProfileMut = useMutation(anyApi.users.updateProfile);
  const createUserMut = useMutation(anyApi.users.createUser);
  const updateUserMut = useMutation(anyApi.users.updateUser);
  const toggleUserStatusMut = useMutation(anyApi.users.toggleStatus);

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

  const createUser = useCallback(
    async ({ name, email, role }) => {
      return await createUserMut({ name, email, role });
    },
    [createUserMut]
  );

  const updateUser = useCallback(
    async ({ userId, role }) => {
      return await updateUserMut({ userId, role });
    },
    [updateUserMut]
  );

  const toggleUserStatus = useCallback(
    async (userId) => {
      return await toggleUserStatusMut({ userId });
    },
    [toggleUserStatusMut]
  );

  return (
    <AuthContext.Provider
      value={{
        user: currentUser || null,
        isAuthenticated,
        isAdmin,
        isDisabled: currentUser?.status === 'disabled',
        authLoading: isLoading || (isAuthenticated && currentUser === undefined),
        isConvexAuth: true,
        signInWithPassword,
        signUpWithPassword,
        verifyOtp,
        signInWithGoogle,
        signOut,
        updateProfile,
        usersList: usersList || [],
        createUser,
        updateUser,
        toggleUserStatus,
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
