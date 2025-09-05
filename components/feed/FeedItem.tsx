// components/feed/FeedItem.tsx

import { Post } from "@/lib/dummy-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Heart, MessageSquare, MoreHorizontal, Send } from "lucide-react";

interface FeedItemProps {
    post: Post;
}

export function FeedItem({ post }: FeedItemProps) {
    const getInitials = (name: string) => {
        const names = name.split(" ");
        if (names.length > 1) {
            return names[0][0] + names[names.length - 1][0];
        }
        return names[0].substring(0, 2);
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
                <p className="text-sm">{post.content}</p>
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