"use client";

import { useState } from "react";
import { Post } from "@/lib/dummy-data";
import { useFeedStore } from "@/store/feed-store";
import { CommentInput } from "./CommentInput";
import { CommentItem } from "./CommentItem";
import { Button } from "@/components/ui/button";

interface CommentsSectionProps {
    post: Post;
}

export function CommentsSection({ post }: CommentsSectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const allComments = useFeedStore((state) => state.comments);

    // Filter for all comments belonging to this post
    const postComments = allComments.filter((c) => c.postId === post.id);
    // Further filter for only top-level comments
    const topLevelComments = postComments.filter((c) => c.parentId === null);

    return (
        <div className="px-6 py-4">
            {/* Top-level comment input */}
            <CommentInput postId={post.id} />

            {/* Toggle button */}
            {postComments.length > 0 && (
                <div className="mt-4">
                    <Button variant="link" onClick={() => setIsExpanded(!isExpanded)} className="p-0">
                        {isExpanded ? "Hide comments" : `View all ${postComments.length} comments`}
                    </Button>
                </div>
            )}

            {/* The list of comment threads */}
            {isExpanded && (
                <div className="mt-4 space-y-4">
                    {topLevelComments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} />
                    ))}
                </div>
            )}
        </div>
    );
}
