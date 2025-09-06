import { create } from 'zustand';
import { Post, feedPosts } from '@/lib/dummy-data';

export type FilterType = "All" | "Publications" | "Discussions";

interface FeedState {
  posts: Post[];
  addPost: (post: Post) => void;
  activeFilter: FilterType;
  setFilter: (filter: FilterType) => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  posts: feedPosts,
  addPost: (newPost) =>
    set((state) => ({
      posts: [newPost, ...state.posts],
    })),
  activeFilter: "All",
  setFilter: (filter) => set({ activeFilter: filter }),
}));