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
import { cn } from "@/lib/utils";

interface FeedItemProps {
  post: Post;
}

export function FeedItem({ post }: FeedItemProps) {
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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
              <AvatarFallback>{getInitials(post.author.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{post.author.name}</p>
              <p className="text-sm text-muted-foreground">{post.postedAt}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={post.type === "Publication" ? "default" : "secondary"}>
              {post.type}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Bookmark</DropdownMenuItem>
                <DropdownMenuItem>Report</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {post.content && (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
          </div>
        )}

        {post.imageUrls && post.imageUrls.length > 0 && (
          <div className="mt-4">
            <Carousel setApi={setApi} className="w-full">
              <CarouselContent>
                {post.imageUrls.map((url, index) => (
                  <CarouselItem key={index}>
                    <div className="p-1">
                      <img
                        src={url}
                        alt={`Post image ${index + 1}`}
                        className="rounded-lg object-cover w-full aspect-video"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {post.imageUrls.length > 1 && (
                <>
                  <CarouselPrevious className="ml-14" />
                  <CarouselNext className="mr-14" />
                </>
              )}
            </Carousel>
            {post.imageUrls.length > 1 && (
              <div className="py-2 text-center text-sm text-muted-foreground">
                {current} / {count}
              </div>
            )}
          </div>
        )}

        {post.type === 'Collaboration' && post.requiredSkills && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="mb-2 text-sm font-semibold text-foreground">
              Skills Needed:
            </h4>
            <div className="flex flex-wrap gap-2">
              {post.requiredSkills.map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {post.attachments && post.attachments.length > 0 && (
          <div className="px-6 pb-4 border-t pt-4">
            <h4 className="mb-2 text-sm font-semibold text-foreground">
              Attached Files:
            </h4>
            <div className="flex flex-col gap-2">
              {post.attachments.map((file, index) => (
                <a
                  key={index}
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2 bg-muted hover:bg-muted/80 rounded-lg text-sm transition-colors"
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center gap-4 border-t pt-4">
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
      </CardFooter>
    </Card>
  );
}