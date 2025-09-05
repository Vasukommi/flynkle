// lib/dummy-data.ts

export type PostType = "Publication" | "Discussion";

export type Post = {
    id: string;
    author: {
        name: string;
        avatarUrl: string;
    };
    postedAt: string;
    type: PostType;
    content: string;
    stats: {
        likes: number;
        comments: number;
        shares: number;
    };
};

export const feedPosts: Post[] = [
    {
        id: "post1",
        author: {
            name: "Dr. Emily Carter",
            avatarUrl: "https://i.pravatar.cc/150?u=emily",
        },
        postedAt: "2d ago",
        type: "Publication",
        content:
            "I'm excited to share my latest research on the impact of climate change on marine ecosystems. This study explores the long-term effects and proposes some potential mitigation strategies. Looking forward to your feedback!",
        stats: {
            likes: 23,
            comments: 5,
            shares: 2,
        },
    },
    {
        id: "post2",
        author: {
            name: "Dr. David Lee",
            avatarUrl: "https://i.pravatar.cc/150?u=david",
        },
        postedAt: "3d ago",
        type: "Discussion",
        content:
            "I'm seeking insights on the ethical considerations of AI in healthcare. What are your thoughts on balancing innovation with patient privacy and data security?",
        stats: {
            likes: 18,
            comments: 8,
            shares: 3,
        },
    },
    {
        id: "post3",
        author: {
            name: "Dr. Sarah Chen",
            avatarUrl: "https://i.pravatar.cc/150?u=sarah",
        },
        postedAt: "4d ago",
        type: "Publication",
        content:
            "Our team has published a new paper on advancements in renewable energy technologies. We've achieved significant breakthroughs in solar cell efficiency. Check it out!",
        stats: {
            likes: 35,
            comments: 12,
            shares: 5,
        },
    },
];