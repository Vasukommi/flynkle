"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFeedStore } from "@/store/feed-store";
import { currentUser, Comment } from "@/lib/dummy-data";

interface CommentInputProps {
    postId: string;
    parentId?: string | null;
    onCommentAdded?: () => void;
    autoFocus?: boolean;
}

export function CommentInput({ postId, parentId = null, onCommentAdded, autoFocus = false }: CommentInputProps) {
    const [content, setContent] = useState("");
    const addComment = useFeedStore((state) => state.addComment);

    const handleSubmit = () => {
        if (!content.trim()) return;

        const newComment: Comment = {
            id: `comment-${Date.now()}`,
            postId,
            parentId,
            author: currentUser,
            content,
            createdAt: "Just now",
        };

        addComment(newComment);
        setContent("");
        if (onCommentAdded) {
            onCommentAdded();
        }
    };

    return (
        <div className="flex items-start gap-3 pt-4">
            <Avatar className="h-8 w-8">
                <AvatarImage src={currentUser.avatarUrl} />
                <AvatarFallback>{currentUser.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="w-full space-y-2">
                <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Add a comment..."
                    className="min-h-[60px]"
                    autoFocus={autoFocus}
                />
                <div className="flex justify-end">
                    <Button onClick={handleSubmit} disabled={!content.trim()}>
                        Reply
                    </Button>
                </div>
            </div>
        </div>
    );
}
