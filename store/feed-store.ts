import { create } from 'zustand';
import { Post, feedPosts, Comment, dummyComments } from '@/lib/dummy-data';

export type FilterType = "All" | "Publications" | "Discussions";

interface FeedState {
  posts: Post[];
  addPost: (post: Post) => void;
  activeFilter: FilterType;
  setFilter: (filter: FilterType) => void;
  viewingPost: Post | null;
  openPostViewer: (post: Post) => void;
  closePostViewer: () => void;
  // State for comments
  comments: Comment[];
  addComment: (comment: Comment) => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  posts: feedPosts,
  addPost: (newPost) => set((state) => ({ posts: [newPost, ...state.posts] })),
  activeFilter: "All",
  setFilter: (filter) => set({ activeFilter: filter }),
  viewingPost: null,
  openPostViewer: (post) => set({ viewingPost: post }),
  closePostViewer: () => set({ viewingPost: null }),
  // Initialize and manage comments
  comments: dummyComments,
  addComment: (newComment) =>
    set((state) => ({
      comments: [...state.comments, newComment],
    })),
}));
