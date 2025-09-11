import { create } from "zustand"

export type Audience = "Anyone" | "Connections"
export type PostType = "Discussion" | "Publication" | "Collaboration" | "Hypothesis"

export type AttachmentKind = "image" | "video" | "file"

export interface Attachment {
  url: string
  kind: AttachmentKind
  name?: string
  mime?: string
}

export interface Post {
  id: string
  authorId: string | null
  authorFirstName: string | null
  authorLastName: string | null
  content: string
  type: PostType
  audience: Audience
  attachments?: Attachment[]
  createdAt: number
  comments?: Comment[]
}

export interface Comment {
  id: string
  postId: string
  authorId: string | null
  authorFirstName: string | null
  authorLastName: string | null
  content: string
  createdAt: number
  parentId?: string
}

interface PostsState {
  posts: Post[]
  createPost: (input: Omit<Post, "id" | "createdAt">) => Post
  addComment: (
    postId: string,
    input: Omit<Comment, "id" | "postId" | "createdAt">,
  ) => Comment | undefined
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: [],
  createPost: (input) => {
    const post: Post = {
      ...input,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
      comments: [],
    }
    set({ posts: [post, ...get().posts] })
    return post
  },
  addComment: (postId, input) => {
    const newComment: Comment = {
      ...input,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      postId,
      createdAt: Date.now(),
    }
    const next = get().posts.map((p) =>
      p.id === postId
        ? { ...p, comments: [...(p.comments ?? []), newComment] }
        : p
    )
    set({ posts: next })
    return newComment
  },
}))
