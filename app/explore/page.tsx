// app/explore/page.tsx

import { FeedItem } from "@/components/feed/FeedItem";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { feedPosts } from "@/lib/dummy-data";

export default function ExplorePage() {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Feed</h1>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="publications">Publications</TabsTrigger>
          <TabsTrigger value="discussions">Discussions</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="flex flex-col gap-6">
            {feedPosts.map((post) => (
              <FeedItem key={post.id} post={post} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="publications">
          {/* We will add filtering logic later */}
          <p>Publication posts will show here.</p>
        </TabsContent>
        <TabsContent value="discussions">
          {/* We will add filtering logic later */}
          <p>Discussion posts will show here.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}