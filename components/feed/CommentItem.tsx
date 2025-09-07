"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Comment } from "@/lib/dummy-data";
import { CommentInput } from "./CommentInput";
import { useFeedStore } from "@/store/feed-store";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommentItemProps {
    comment: Comment;
}

export function CommentItem({ comment }: CommentItemProps) {
    const [isReplying, setIsReplying] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const allComments = useFeedStore((state) => state.comments);

    const replies = allComments.filter((c) => c.parentId === comment.id);

    return (
        <div className="flex items-start gap-2">
            <div className="flex flex-col items-center">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.author.avatarUrl} />
                    <AvatarFallback>{comment.author.name.substring(0, 2)}</AvatarFallback>
                </Avatar>
                {/* The visible thread line */}
                {replies.length > 0 && !isCollapsed && (
                    <div className="w-px flex-grow bg-border/80 my-2" />
                )}
            </div>

            <div className="flex-1">
                <div className="flex items-center gap-2 text-sm">
                    <p className="font-semibold">{comment.author.name}</p>
                    <p className="text-xs text-muted-foreground">{comment.createdAt}</p>
                    {/* A more explicit collapse button */}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="text-muted-foreground hover:text-foreground"
                        aria-label={isCollapsed ? "Expand thread" : "Collapse thread"}
                    >
                        [{isCollapsed ? "+" : "-"}]
                    </button>
                </div>

                {!isCollapsed ? (
                    <>
                        <div className="bg-muted/50 rounded-lg p-3 mt-1">
                            <p className="text-sm">{comment.content}</p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 pl-3">
                            <button className="hover:underline">Like</button>
                            <span>·</span>
                            <button className="hover:underline" onClick={() => setIsReplying(!isReplying)}>
                                Reply
                            </button>
                        </div>

                        {replies.length > 0 && (
                            <div className="mt-3 space-y-3">
                                {replies.map((reply) => (
                                    <CommentItem key={reply.id} comment={reply} />
                                ))}
                            </div>
                        )}

                        {isReplying && (
                            <div className="mt-3">
                                <CommentInput
                                    postId={comment.postId}
                                    parentId={comment.id}
                                    onCommentAdded={() => setIsReplying(false)}
                                    autoFocus
                                />
                            </div>
                        )}
                    </>
                ) : null}
            </div>
        </div>
    );
}

