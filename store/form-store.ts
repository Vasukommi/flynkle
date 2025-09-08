import { create } from 'zustand';

type FormState = {
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
};

export const useFormStore = create<FormState>((set) => ({
    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),
}));