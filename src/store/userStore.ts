import { create } from 'zustand';
import { User } from 'firebase/auth';

interface UserState {
  user: User | null;
  role: 'driver' | 'admin' | null;
  loading: boolean;
  setUser: (user: User | null, role?: 'driver' | 'admin' | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  role: null,
  loading: true,
  setUser: (user, role = null) => set({ user, role }),
  setLoading: (loading) => set({ loading }),
}));
