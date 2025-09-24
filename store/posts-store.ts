import { create } from "zustand";
import {
  readFeed,
  listComments,
  createComment as createCommentRequest,
  setInteraction as setInteractionRequest,
  unsetInteraction as unsetInteractionRequest,
  voteOnPoll as voteOnPollRequest,
  createPost as createPostRequest,
  updatePost as updatePostRequest,
  deletePost as deletePostRequest,
  FeedItem,
  FeedAttachment,
  FeedCommentPreview,
  FeedArticleSection,
  FeedPollSection,
  FeedEnvelope,
  Comment as ApiComment,
  InteractionKind,
  InteractionResponse,
  PollVoteResponse,
  PostCreateRequest,
  PostUpdateRequest,
  PostOut,
} from "@/lib/api/feed";

export type Audience = FeedItem["audience"];
export type PostType = FeedItem["type"];
export type AttachmentKind = FeedAttachment["kind"];

export interface Attachment {
  id: string;
  url: string;
  kind: AttachmentKind;
  name?: string | null;
  mime?: string | null;
  thumbnailUrl?: string | null;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  size?: number | null;
  uploadedAt?: string | null;
}

export interface CommentAuthor {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string | null;
  isVerified?: boolean;
}

export interface CommentPreview {
  id: string;
  content: string;
  createdAt: string;
  author: CommentAuthor;
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  author: CommentAuthor;
  status?: "visible" | "under_review";
  depth?: number;
  childrenCount?: number;
  totalChildren?: number;
  childrenPreview?: CommentPreview[];
  metrics?: {
    likes?: number | null;
    replies?: number | null;
  } | null;
  viewerState?: {
    liked?: boolean;
    canDelete?: boolean;
  } | null;
}

export interface PostCounters {
  likes: number;
  comments: number;
  shares: number;
  views: number;
  pollVotes: number;
  bookmarks: number;
}

export interface PostViewerState {
  liked: boolean;
  pollVoteOptionId: string | null;
  canComment: boolean;
  canViewFull: boolean;
}

export interface PostMetrics {
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  views?: number | null;
  reach?: number | null;
  readTime?: number | null;
}

export interface ArticleContent {
  type?: string | null;
  content: string;
}

export interface ArticleSection {
  title: string | null;
  summary: string | null;
  bodyPreview: string[];
  estimatedReadSeconds?: number | null;
  readTime?: number | null;
  body?: ArticleContent | null;
  fullBody?: ArticleContent | null;
  tags?: string[];
  collaborators?: string[];
}

export interface PollOption {
  id: string;
  text: string;
  votes?: number;
  percentage?: number;
}

export interface PollSection {
  question: string | null;
  closesAt: string | null;
  options: PollOption[];
}

export interface Post {
  id: string;
  content: string;
  type: PostType;
  audience: Audience;
  createdAt: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string | null;
    headline?: string | null;
    isConnection?: boolean;
    isFollowing?: boolean;
    isVerified?: boolean;
    isOnline?: boolean;
    title?: string | null;
    institution?: string | null;
    bio?: string | null;
    followersCount?: number | null;
    publicationsCount?: number | null;
  };
  attachments: Attachment[];
  article?: ArticleSection | null;
  poll?: PollSection | null;
  counters: PostCounters;
  viewerState: PostViewerState;
  commentPreview: CommentPreview[];
  rankToken?: string | null;
  tracking?: {
    impressionId?: string | null;
    position?: number | null;
  } | null;
  comments?: Comment[];
  commentsNextCursor?: string | null;
  commentsHasMore?: boolean;
  commentsLoading?: boolean;
  location?: string | null;
  metadata?: Record<string, unknown> | null;
  metrics?: PostMetrics | null;
}

interface PostsState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  nextCursor: string | null;
  feedLoaded: boolean;
  fetchInitialFeed: (limit?: number) => Promise<void>;
  fetchNextFeed: () => Promise<void>;
  refreshFeed: () => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  setInteraction: (
    postId: string,
    kind: InteractionKind,
    payload?: { rankToken?: string | null; source?: string | null },
  ) => Promise<InteractionResponse>;
  unsetInteraction: (postId: string, kind: InteractionKind) => Promise<InteractionResponse>;
  voteOnPoll: (
    postId: string,
    optionId: string,
    payload?: { rankToken?: string | null; allowChange?: boolean },
  ) => Promise<PollVoteResponse>;
  ensureComments: (postId: string) => Promise<void>;
  loadMoreComments: (postId: string) => Promise<void>;
  addComment: (postId: string, payload: { content: string; parentId?: string | null }) => Promise<Comment>;
  replacePostFromEnvelope: (envelope: FeedEnvelope) => void;
  createPost: (payload: PostCreateRequest) => Promise<PostOut>;
  updatePost: (postId: string, payload: PostUpdateRequest) => Promise<PostOut>;
  deletePost: (postId: string) => Promise<void>;
}

function mapAttachment(attachment: FeedAttachment): Attachment {
  return {
    id: attachment.id,
    url: attachment.url,
    kind: attachment.kind,
    name: attachment.name ?? null,
    mime: attachment.mime ?? null,
    thumbnailUrl: attachment.thumbnail_url ?? null,
    width: attachment.width ?? null,
    height: attachment.height ?? null,
    durationMs: attachment.duration_ms ?? null,
    size: attachment.size_bytes ?? null,
    uploadedAt: attachment.uploaded_at ?? null,
  };
}

function mapCommentAuthor(author: FeedCommentPreview["author"]): CommentAuthor {
  return {
    id: author.id,
    firstName: author.first_name,
    lastName: author.last_name,
    profileImageUrl: author.profile_image_url ?? null,
    isVerified: author.is_verified ?? false,
  };
}

function mapCommentPreview(preview: FeedCommentPreview): CommentPreview {
  return {
    id: preview.id,
    content: preview.content,
    createdAt: preview.created_at,
    author: mapCommentAuthor(preview.author),
  };
}

function mapComment(comment: ApiComment): Comment {
  return {
    id: comment.id,
    postId: comment.post_id,
    parentId: comment.parent_id ?? null,
    content: comment.content,
    createdAt: comment.created_at,
    author: mapCommentAuthor(comment.author),
    status: comment.status,
    depth: comment.depth,
    childrenCount: comment.children_count,
    totalChildren: comment.total_children,
    childrenPreview: comment.children_preview?.map(mapCommentPreview),
    metrics: comment.metrics
      ? {
          likes: comment.metrics.likes ?? null,
          replies: comment.metrics.replies ?? null,
        }
      : null,
    viewerState: comment.viewer_state
      ? {
          liked: comment.viewer_state.liked ?? false,
          canDelete: comment.viewer_state.can_delete ?? false,
        }
      : null,
  };
}

function mapCounters(counters: FeedItem["counters"]): PostCounters {
  return {
    likes: counters.likes,
    comments: counters.comments,
    shares: counters.shares,
    views: counters.views,
    pollVotes: counters.poll_votes,
    bookmarks: counters.bookmarks ?? 0,
  };
}

function mapViewerState(viewerState: FeedItem["viewer_state"]): PostViewerState {
  return {
    liked: viewerState.liked ?? false,
    pollVoteOptionId: viewerState.poll_vote_option_id ?? null,
    canComment: viewerState.can_comment ?? true,
    canViewFull: viewerState.can_view_full ?? true,
  };
}

function mapArticle(article: FeedArticleSection | null | undefined): ArticleSection | null {
  if (!article) return null;
  const estimatedSeconds = article.estimated_read_seconds ?? null;
  const readTime =
    typeof estimatedSeconds === "number" && !Number.isNaN(estimatedSeconds)
      ? Math.max(1, Math.round(estimatedSeconds / 60))
      : null;
  return {
    title: article.title ?? null,
    summary: article.summary ?? null,
    bodyPreview: article.body_preview ?? [],
    estimatedReadSeconds: estimatedSeconds,
    readTime,
  };
}

function mapPoll(poll: FeedPollSection | null | undefined): PollSection | null {
  if (!poll) return null;
  return {
    question: poll.question ?? null,
    closesAt: poll.closes_at ?? null,
    options: poll.options.map((option) => ({
      id: option.id,
      text: option.text,
    })),
  };
}

function mapFeedItem(item: FeedItem): Post {
  return {
    id: item.id,
    content: item.content,
    type: item.type,
    audience: item.audience,
    createdAt: item.created_at,
    author: {
      id: item.author.id,
      firstName: item.author.first_name,
      lastName: item.author.last_name,
      profileImageUrl: item.author.profile_image_url ?? null,
      headline: item.author.headline ?? null,
      isConnection: item.author.is_connection,
      isFollowing: item.author.is_following,
      isVerified: item.author.is_verified,
      isOnline: item.author.is_online,
      title: item.author.title ?? null,
      institution: item.author.institution ?? null,
      bio: item.author.bio ?? null,
      followersCount: item.author.followers_count ?? null,
      publicationsCount: item.author.publications_count ?? null,
    },
    attachments: item.attachments.map(mapAttachment),
    article: mapArticle(item.article ?? null),
    poll: mapPoll(item.poll ?? null),
    counters: mapCounters(item.counters),
    viewerState: mapViewerState(item.viewer_state),
    commentPreview: item.comment_preview.map(mapCommentPreview),
    rankToken: item.rank_token ?? null,
    tracking: item.tracking
      ? {
          impressionId: item.tracking.impression_id ?? null,
          position: item.tracking.position ?? null,
        }
      : null,
    location: item.location ?? null,
    metadata: item.metadata ?? null,
    metrics: item.metrics
      ? {
          likes: item.metrics.likes ?? null,
          comments: item.metrics.comments ?? null,
          shares: item.metrics.shares ?? null,
          views: item.metrics.views ?? null,
          reach: item.metrics.reach ?? null,
          readTime: item.metrics.read_time ?? null,
        }
      : null,
    comments: undefined,
    commentsNextCursor: null,
    commentsHasMore: false,
    commentsLoading: false,
  };
}

function mergeFeed(current: Post[], next: FeedItem[]): Post[] {
  const map = new Map<string, Post>();
  for (const post of current) {
    map.set(post.id, post);
  }
  for (const item of next) {
    map.set(item.id, mapFeedItem(item));
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: [],
  isLoading: false,
  error: null,
  hasMore: false,
  nextCursor: null,
  feedLoaded: false,

  async fetchInitialFeed(limit) {
    set({ isLoading: true, error: null });
    try {
      const envelope = await readFeed({ limit });
      const posts = envelope.data.map(mapFeedItem);
      set({
        posts,
        nextCursor: envelope.next_cursor ?? null,
        hasMore: envelope.has_more ?? false,
        isLoading: false,
        feedLoaded: true,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        isLoading: false,
      });
    }
  },

  async fetchNextFeed() {
    const { nextCursor, hasMore, isLoading } = get();
    if (!hasMore || !nextCursor || isLoading) return;
    set({ isLoading: true, error: null });
    try {
      const envelope = await readFeed({ cursor: nextCursor });
      const merged = mergeFeed(get().posts, envelope.data);
      set({
        posts: merged,
        nextCursor: envelope.next_cursor ?? null,
        hasMore: envelope.has_more ?? false,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        isLoading: false,
      });
    }
  },

  async refreshFeed() {
    const currentPosts = get().posts;
    const limit = currentPosts.length > 0 ? currentPosts.length : undefined;
    set({ error: null, isLoading: true });
    try {
      const envelope = await readFeed({ limit });
      const merged = mergeFeed(currentPosts, envelope.data);
      set({
        posts: merged,
        nextCursor: envelope.next_cursor ?? null,
        hasMore: envelope.has_more ?? false,
        isLoading: false,
        feedLoaded: get().feedLoaded || envelope.data.length > 0,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        isLoading: false,
      });
    }
  },

  async toggleLike(postId) {
    const post = get().posts.find((p) => p.id === postId);
    if (!post) return;
    const currentlyLiked = post.viewerState.liked;
    try {
      let response: InteractionResponse;
      if (currentlyLiked) {
        response = await unsetInteractionRequest(postId, "like");
      } else {
        response = await setInteractionRequest(postId, {
          kind: "like",
          rank_token: post.rankToken ?? undefined,
        });
      }
      set({
        posts: get().posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                counters: {
                  ...p.counters,
                  likes: response.counters.likes,
                  comments: response.counters.comments,
                  shares: response.counters.shares,
                },
                viewerState: {
                  ...p.viewerState,
                  liked: !currentlyLiked,
                },
              }
            : p,
        ),
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },

  async setInteraction(postId, kind, payload) {
    const response = await setInteractionRequest(postId, {
      kind,
      rank_token: payload?.rankToken ?? undefined,
      source: payload?.source ?? undefined,
    });
    set({
      posts: get().posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              counters: {
                ...p.counters,
                likes: response.counters.likes,
                comments: response.counters.comments,
                shares: response.counters.shares,
              },
              viewerState: {
                ...p.viewerState,
                liked: kind === "like" ? true : p.viewerState.liked,
              },
            }
          : p,
      ),
    });
    return response;
  },

  async unsetInteraction(postId, kind) {
    const response = await unsetInteractionRequest(postId, kind);
    set({
      posts: get().posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              counters: {
                ...p.counters,
                likes: response.counters.likes,
                comments: response.counters.comments,
                shares: response.counters.shares,
              },
              viewerState: {
                ...p.viewerState,
                liked: kind === "like" ? false : p.viewerState.liked,
              },
            }
          : p,
      ),
    });
    return response;
  },

  async voteOnPoll(postId, optionId, payload) {
    const response = await voteOnPollRequest(postId, {
      option_id: optionId,
      rank_token: payload?.rankToken ?? undefined,
      allow_change: payload?.allowChange ?? undefined,
    });
    set({
      posts: get().posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              viewerState: {
                ...p.viewerState,
                pollVoteOptionId: response.viewer_state.poll_vote_option_id ?? null,
              },
              poll:
                p.poll
                  ? {
                      ...p.poll,
                      options: p.poll.options.map((option) => {
                        const updated = response.results.options.find((o) => o.id === option.id);
                        return {
                          ...option,
                          votes: updated?.votes ?? option.votes,
                          percentage: updated?.percentage ?? option.percentage,
                        };
                      }),
                    }
                  : p.poll,
              counters: {
                ...p.counters,
                pollVotes: response.results.total_votes,
              },
            }
          : p,
      ),
    });
    return response;
  },

  async ensureComments(postId) {
    const post = get().posts.find((p) => p.id === postId);
    if (!post) return;
    if (post.comments && post.comments.length > 0) return;
    set({
      posts: get().posts.map((p) => (p.id === postId ? { ...p, commentsLoading: true } : p)),
    });
    try {
      const response = await listComments(postId, { limit: 50, flat: true });
      const comments = response.data.map(mapComment);
      set({
        posts: get().posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments,
                commentsNextCursor: response.next_cursor ?? null,
                commentsHasMore: response.has_more ?? false,
                commentsLoading: false,
              }
            : p,
        ),
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        posts: get().posts.map((p) => (p.id === postId ? { ...p, commentsLoading: false } : p)),
      });
    }
  },

  async loadMoreComments(postId) {
    const post = get().posts.find((p) => p.id === postId);
    if (!post || !post.commentsHasMore || !post.commentsNextCursor || post.commentsLoading) return;
    set({
      posts: get().posts.map((p) => (p.id === postId ? { ...p, commentsLoading: true } : p)),
    });
    try {
      const response = await listComments(postId, {
        cursor: post.commentsNextCursor,
        limit: 50,
        flat: true,
      });
      const comments = [...(post.comments ?? []), ...response.data.map(mapComment)];
      set({
        posts: get().posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments,
                commentsNextCursor: response.next_cursor ?? null,
                commentsHasMore: response.has_more ?? false,
                commentsLoading: false,
              }
            : p,
        ),
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
        posts: get().posts.map((p) => (p.id === postId ? { ...p, commentsLoading: false } : p)),
      });
    }
  },

  async addComment(postId, payload) {
    const response = await createCommentRequest(postId, {
      content: payload.content,
      parent_id: payload.parentId ?? undefined,
    });
    const comment = mapComment(response.comment);
    set({
      posts: get().posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [...(p.comments ?? []), comment],
              counters: {
                ...p.counters,
                comments: response.counters.comments,
              },
            }
          : p,
      ),
    });
    return comment;
  },

  async createPost(payload) {
    set({ error: null });
    try {
      const post = await createPostRequest(payload);
      await get().refreshFeed();
      return post;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  },

  async updatePost(postId, payload) {
    set({ error: null });
    try {
      const post = await updatePostRequest(postId, payload);
      await get().refreshFeed();
      return post;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  },

  async deletePost(postId) {
    set({ error: null });
    try {
      await deletePostRequest(postId);
      set({ posts: get().posts.filter((post) => post.id !== postId) });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  },

  replacePostFromEnvelope(envelope: FeedEnvelope) {
    const updated = envelope.data.map(mapFeedItem);
    set({ posts: updated });
  },
}));
