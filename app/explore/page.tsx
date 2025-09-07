"use client";

import { FeedItem } from "@/components/feed/FeedItem";
import { PostComposer } from "@/components/feed/PostComposer";
import { PublicationViewer } from "@/components/feed/PublicationViewer";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useFeedStore, FilterType } from "@/store/feed-store";
import { useMemo } from "react";

export default function ExplorePage() {
  const { posts, activeFilter, setFilter } = useFeedStore();

  const filteredPosts = useMemo(() => {
    if (activeFilter === "Publications") {
      return posts.filter((post) => post.type === "Publication");
    }
    if (activeFilter === "Discussions") {
      return posts.filter((post) => post.type === "Discussion");
    }
    return posts;
  }, [posts, activeFilter]);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <PostComposer />
      <PublicationViewer />
      <Tabs
        value={activeFilter}
        onValueChange={(value) => setFilter(value as FilterType)}
        className="w-full"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="All">All</TabsTrigger>
          <TabsTrigger value="Publications">Publications</TabsTrigger>
          <TabsTrigger value="Discussions">Discussions</TabsTrigger>
        </TabsList>

        <TabsContent value="All">
          <div className="flex flex-col gap-6">
            {filteredPosts.map((post) => (
              <FeedItem key={post.id} post={post} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="Publications">
          <div className="flex flex-col gap-6">
            {filteredPosts.map((post) => (
              <FeedItem key={post.id} post={post} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="Discussions">
          <div className="flex flex-col gap-6">
            {filteredPosts.map((post) => (
              <FeedItem key={post.id} post={post} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}