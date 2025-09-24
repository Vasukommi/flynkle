import { z } from "zod";
import { API_BASE_URL } from "@/lib/config";

const postTypeSchema = z.enum(["QuickPost", "ShortVideo", "Article", "Poll", "ResearchUpdate"]);
const postAudienceSchema = z.enum(["Anyone", "Connections"]);
const attachmentKindSchema = z.enum(["image", "video", "file"]);

const feedAuthorSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  profile_image_url: z.string().nullable().optional(),
  headline: z.string().nullable().optional(),
  is_connection: z.boolean().optional(),
  is_following: z.boolean().optional(),
  is_verified: z.boolean().optional(),
  is_online: z.boolean().optional(),
  title: z.string().nullable().optional(),
  institution: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  followers_count: z.number().optional(),
  publications_count: z.number().optional(),
});

const feedAttachmentSchema = z.object({
  id: z.string(),
  url: z.string(),
  kind: attachmentKindSchema,
  name: z.string().nullable().optional(),
  mime: z.string().nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  duration_ms: z.number().nullable().optional(),
  size_bytes: z.number().nullable().optional(),
  uploaded_at: z.string().nullable().optional(),
});

const feedCountersSchema = z.object({
  likes: z.number(),
  comments: z.number(),
  shares: z.number(),
  views: z.number(),
  poll_votes: z.number(),
  bookmarks: z.number().optional(),
});

const feedViewerStateSchema = z.object({
  liked: z.boolean().optional(),
  poll_vote_option_id: z.string().nullable().optional(),
  can_comment: z.boolean().optional(),
  can_view_full: z.boolean().optional(),
});

const feedMetricsSchema = z
  .object({
    likes: z.number().optional(),
    comments: z.number().optional(),
    shares: z.number().optional(),
    views: z.number().optional(),
    reach: z.number().optional(),
    read_time: z.number().optional(),
  })
  .optional();

const feedCommentAuthorSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  profile_image_url: z.string().nullable().optional(),
  is_verified: z.boolean().optional(),
});

const feedCommentPreviewSchema = z.object({
  id: z.string(),
  content: z.string(),
  created_at: z.string(),
  author: feedCommentAuthorSchema,
});

const feedArticleSectionSchema = z.object({
  title: z.string().nullable().optional(),
  summary: z.string().nullable().optional(),
  body_preview: z.array(z.string()).default([]),
  estimated_read_seconds: z.number().nullable().optional(),
});

const articleBodySchema = z.object({
  type: z.string().nullable().optional(),
  content: z.string(),
});

const articleDetailSchema = feedArticleSectionSchema.extend({
  body: articleBodySchema.nullable().optional(),
  tags: z.array(z.string()).default([]).optional(),
  collaborators: z.array(z.string()).default([]).optional(),
});

const feedPollOptionSchema = z.object({
  id: z.string(),
  text: z.string(),
});

const feedPollSectionSchema = z.object({
  question: z.string().nullable().optional(),
  closes_at: z.string().nullable().optional(),
  options: z.array(feedPollOptionSchema).default([]),
});

const feedTrackingSchema = z.object({
  impression_id: z.string().nullable().optional(),
  position: z.number().nullable().optional(),
});

const feedItemSchema = z.object({
  id: z.string(),
  type: postTypeSchema,
  audience: postAudienceSchema,
  content: z.string().default(""),
  created_at: z.string(),
  author: feedAuthorSchema,
  attachments: z.array(feedAttachmentSchema).default([]),
  article: feedArticleSectionSchema.nullable().optional(),
  poll: feedPollSectionSchema.nullable().optional(),
  counters: feedCountersSchema,
  viewer_state: feedViewerStateSchema,
  comment_preview: z.array(feedCommentPreviewSchema).default([]),
  rank_token: z.string().nullable().optional(),
  tracking: feedTrackingSchema.nullable().optional(),
  location: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
  metrics: feedMetricsSchema,
});

const postDetailSchema = feedItemSchema.extend({
  article: articleDetailSchema.nullable().optional(),
  full_body: articleBodySchema.nullable().optional(),
});

const feedEnvelopeSchema = z.object({
  data: z.array(feedItemSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
  server_time: z.string(),
  exhausted_sources: z.array(z.string()).nullable().optional(),
});

const commentAuthorSchema = feedCommentAuthorSchema.extend({
  profile_image_url: z.string().nullable().optional(),
});

const commentSchema = z.object({
  id: z.string(),
  post_id: z.string(),
  parent_id: z.string().nullable().optional(),
  content: z.string(),
  status: z.enum(["visible", "under_review"]).optional(),
  depth: z.number().optional(),
  created_at: z.string(),
  author: commentAuthorSchema,
  children_count: z.number().optional(),
  total_children: z.number().optional(),
  children_preview: z.array(feedCommentPreviewSchema).default([]).optional(),
  viewer_state: z
    .object({
      liked: z.boolean().optional(),
      can_delete: z.boolean().optional(),
    })
    .optional(),
  metrics: z
    .object({
      likes: z.number().optional(),
      replies: z.number().optional(),
    })
    .optional(),
});

const commentCountersSchema = z.object({
  comments: z.number(),
});

const commentEnvelopeSchema = z.object({
  comment: commentSchema,
  counters: commentCountersSchema,
});

const commentListResponseSchema = z.object({
  data: z.array(commentSchema),
  next_cursor: z.string().nullable().optional(),
  has_more: z.boolean().optional(),
});

const interactionCountersSchema = z.object({
  likes: z.number(),
  comments: z.number(),
  shares: z.number(),
});

const interactionViewerStateSchema = z.object({
  liked: z.boolean().optional(),
  reshared: z.boolean().optional(),
  bookmarked: z.boolean().optional(),
});

const interactionResponseSchema = z.object({
  counters: interactionCountersSchema,
  viewer_state: interactionViewerStateSchema.optional(),
});

const pollVoteOptionResultSchema = z.object({
  id: z.string(),
  votes: z.number(),
  percentage: z.number(),
});

const pollVoteResultsSchema = z.object({
  total_votes: z.number(),
  options: z.array(pollVoteOptionResultSchema).default([]),
});

const pollVoteViewerStateSchema = z.object({
  poll_vote_option_id: z.string().nullable().optional(),
});

const pollVoteResponseSchema = z.object({
  viewer_state: pollVoteViewerStateSchema,
  results: pollVoteResultsSchema,
});

const attachmentInputSchema = z.object({
  upload_id: z.string(),
  kind: attachmentKindSchema,
  name: z.string().nullable().optional(),
  mime: z.string().nullable().optional(),
});

const quickPostMetadataSchema = z.object({
  caption: z.string().nullable().optional(),
  tags: z.array(z.string()).default([]).optional(),
  mentions: z.array(z.string()).default([]).optional(),
});

const shortVideoMetadataSchema = z.object({
  caption: z.string().nullable().optional(),
  tags: z.array(z.string()).default([]).optional(),
});

const articleMetadataSchema = z.object({
  title: z.string(),
  summary: z.string().nullable().optional(),
  body: z.union([z.string(), z.array(z.any()), z.record(z.string(), z.any())]),
  tags: z.array(z.string()).default([]).optional(),
  collaborators: z.array(z.string()).default([]).optional(),
  linkedPublications: z.array(z.string()).default([]).optional(),
  scheduledDate: z.string().nullable().optional(),
});

const pollMetadataSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
  closes_at: z.string().nullable().optional(),
  allowMultipleChoice: z.boolean().optional(),
  anonymousVoting: z.boolean().optional(),
});

const researchUpdateMetadataSchema = z.object({
  updateType: z.string(),
  researchArea: z.string().nullable().optional(),
  collaborators: z.array(z.string()).default([]).optional(),
  linkedPublications: z.array(z.string()).default([]).optional(),
  fundingSource: z.string().nullable().optional(),
});

const postMetadataSchema = z.object({
  quickPost: quickPostMetadataSchema.nullable().optional(),
  shortVideo: shortVideoMetadataSchema.nullable().optional(),
  article: articleMetadataSchema.nullable().optional(),
  poll: pollMetadataSchema.nullable().optional(),
  researchUpdate: researchUpdateMetadataSchema.nullable().optional(),
});

const postCreateRequestSchema = z.object({
  type: postTypeSchema,
  audience: postAudienceSchema,
  content: z.string().nullable().optional(),
  attachments: z.array(attachmentInputSchema).optional(),
  metadata: postMetadataSchema.optional(),
  client_request_id: z.string().nullable().optional(),
});

const postUpdateRequestSchema = postCreateRequestSchema.partial();

const postAuthorOutSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  profile_image_url: z.string().nullable().optional(),
});

const postAttachmentOutSchema = feedAttachmentSchema.extend({});

const postCountersOutSchema = z.object({
  likes: z.number(),
  comments: z.number(),
  poll_votes: z.number(),
});

const postOutSchema = z.object({
  id: z.string(),
  author: postAuthorOutSchema,
  type: postTypeSchema,
  audience: postAudienceSchema,
  content: z.string().default(""),
  attachments: z.array(postAttachmentOutSchema).default([]),
  article: z.any().nullable().optional(),
  poll: z.any().nullable().optional(),
  counters: postCountersOutSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

const postEnvelopeOutputSchema = z.object({
  post: postOutSchema,
});

export type PostType = z.infer<typeof postTypeSchema>;
export type PostAudience = z.infer<typeof postAudienceSchema>;
export type AttachmentKind = z.infer<typeof attachmentKindSchema>;
export type InteractionKind = "like" | "reshare" | "bookmark";
export type FeedAuthor = z.infer<typeof feedAuthorSchema>;
export type FeedAttachment = z.infer<typeof feedAttachmentSchema>;
export type FeedCounters = z.infer<typeof feedCountersSchema>;
export type FeedViewerState = z.infer<typeof feedViewerStateSchema>;
export type FeedCommentPreview = z.infer<typeof feedCommentPreviewSchema>;
export type FeedArticleSection = z.infer<typeof feedArticleSectionSchema> | null | undefined;
export type FeedPollSection = z.infer<typeof feedPollSectionSchema> | null | undefined;
export type FeedTracking = z.infer<typeof feedTrackingSchema> | null | undefined;
export type FeedItem = z.infer<typeof feedItemSchema>;
export type FeedEnvelope = z.infer<typeof feedEnvelopeSchema>;
export type ArticleBody = z.infer<typeof articleBodySchema>;
export type PostDetail = z.infer<typeof postDetailSchema>;
export type Comment = z.infer<typeof commentSchema>;
export type CommentEnvelope = z.infer<typeof commentEnvelopeSchema>;
export type CommentListResponse = z.infer<typeof commentListResponseSchema>;
export type InteractionResponse = z.infer<typeof interactionResponseSchema>;
export type PollVoteResponse = z.infer<typeof pollVoteResponseSchema>;
export type PostCreateRequest = z.infer<typeof postCreateRequestSchema>;
export type PostOut = z.infer<typeof postOutSchema>;
export type PostUpdateRequest = z.infer<typeof postUpdateRequestSchema>;

function buildQuery(params: Record<string, string | number | null | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    searchParams.append(key, String(value));
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function parseJsonSafe<T = unknown>(response: Response): Promise<T | undefined> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function extractMessage(payload: unknown): string | undefined {
  if (typeof payload === "string") return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as { error?: { message?: string }; message?: string };
    return obj.error?.message ?? obj.message;
  }
  return undefined;
}

function buildError(response: Response, payload?: unknown): Error {
  const msg = extractMessage(payload) || `Request failed (${response.status})`;
  return new Error(msg);
}

export interface ReadFeedParams {
  cursor?: string | null;
  limit?: number;
  type?: string | null;
  audience?: string | null;
  after?: string | null;
  ifNoneMatch?: string | null;
}

export async function readFeed(params: ReadFeedParams = {}): Promise<FeedEnvelope> {
  const query = buildQuery({
    cursor: params.cursor,
    limit: params.limit,
    type: params.type,
    audience: params.audience,
    after: params.after,
  });

  const headers: HeadersInit = {};
  if (params.ifNoneMatch) headers["If-None-Match"] = params.ifNoneMatch;

  const response = await fetch(`${API_BASE_URL}/feed/${query}`, {
    method: "GET",
    credentials: "include",
    headers,
  });
  if (response.status === 304) {
    throw new Error("Feed not modified");
  }
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return feedEnvelopeSchema.parse(result);
}

export async function readPost(postId: string): Promise<PostDetail> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
    method: "GET",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return postDetailSchema.parse(result);
}

export interface CreateCommentPayload {
  content: string;
  parent_id?: string | null;
}

export async function createComment(
  postId: string,
  payload: CreateCommentPayload,
  clientRequestId?: string,
): Promise<CommentEnvelope> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/comments/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(clientRequestId ? { "client-request-id": clientRequestId } : {}),
    },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return commentEnvelopeSchema.parse(result);
}

export interface ListCommentsParams {
  cursor?: string | null;
  limit?: number;
  parent_id?: string | null;
  flat?: boolean;
}

export async function listComments(
  postId: string,
  params: ListCommentsParams = {},
): Promise<CommentListResponse> {
  const query = buildQuery(params as Record<string, string | number | null | undefined>);
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/comments/${query}`, {
    method: "GET",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return commentListResponseSchema.parse(result);
}

export interface InteractionPayload {
  kind: InteractionKind;
  rank_token?: string | null;
  source?: string | null;
}

export async function setInteraction(
  postId: string,
  payload: InteractionPayload,
): Promise<InteractionResponse> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/interactions/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return interactionResponseSchema.parse(result);
}

export async function unsetInteraction(
  postId: string,
  kind: InteractionKind,
): Promise<InteractionResponse> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/interactions/${kind}`, {
    method: "DELETE",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return interactionResponseSchema.parse(result);
}

export interface PollVotePayload {
  option_id: string;
  rank_token?: string | null;
  allow_change?: boolean;
}

export async function voteOnPoll(
  postId: string,
  payload: PollVotePayload,
): Promise<PollVoteResponse> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/poll/votes`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return pollVoteResponseSchema.parse(result);
}

export async function createPost(payload: PostCreateRequest): Promise<PostOut> {
  const body = postCreateRequestSchema.parse(payload);
  const response = await fetch(`${API_BASE_URL}/posts/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  const parsed = postEnvelopeOutputSchema.parse(result);
  return parsed.post;
}

export async function updatePost(postId: string, payload: PostUpdateRequest): Promise<PostOut> {
  const body = postUpdateRequestSchema.parse(payload);
  const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  const parsed = postEnvelopeOutputSchema.parse(result);
  return parsed.post;
}

export async function deletePost(postId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
    method: "DELETE",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok) {
    throw buildError(response, result);
  }
}
