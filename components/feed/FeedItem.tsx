"use client";

import { useEffect, useState } from "react";
import { Post } from "@/lib/dummy-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FileText, Heart, MessageSquare, MoreHorizontal, Send } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useFeedStore } from "@/store/feed-store";
import { CommentsSection } from "./CommentsSection"; // Import the new component

interface FeedItemProps {
  post: Post;
}

export function FeedItem({ post }: FeedItemProps) {
  const { openPostViewer } = useFeedStore();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  const getInitials = (name: string) => {
    const names = name.split(' ')
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0]
    }
    return names[0].substring(0, 2)
  };

  return (
    <Card>
      <CardHeader>
        {/* ... Header content ... */}
      </CardHeader>

      <CardContent>
        {/* ... Post content, carousel, skills, etc. ... */}
      </CardContent>

      {post.attachments && post.attachments.length > 0 && (
        <div className="px-6 pb-4 pt-4 border-t">
          {/* ... Attachments section ... */}
        </div>
      )}

      <CardFooter className="flex items-center justify-between border-t px-6 pt-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            <span className="text-muted-foreground">{post.stats.likes}</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="text-muted-foreground">{post.stats.comments}</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            <span className="text-muted-foreground">{post.stats.shares}</span>
          </Button>
        </div>

        {post.type === "Publication" && post.attachments?.some(file => file.name.toLowerCase().endsWith('.pdf')) && (
          <Button onClick={() => openPostViewer(post)}>
            View Publication
          </Button>
        )}
      </CardFooter>

      {/* --- ADD THE NEW COMMENTS SECTION HERE --- */}
      <CommentsSection post={post} />

    </Card>
  );
}
