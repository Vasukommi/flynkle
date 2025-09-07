export type PostType = "Publication" | "Discussion" | "Collaboration";

export type Attachment = {
    name: string;
    url: string;
};

export type User = {
    name: string;
    avatarUrl: string;
};

export type Comment = {
    id: string;
    postId: string;
    author: User;
    content: string;
    parentId: string | null;
    createdAt: string;
};

export type Post = {
    id: string;
    author: User;
    postedAt: string;
    type: PostType;
    content: string;
    stats: {
        likes: number;
        comments: number;
        shares: number;
    };
    publicationTitle?: string;
    requiredSkills?: string[];
    imageUrls?: string[];
    attachments?: Attachment[];
};

export const currentUser: User = {
    name: "Vasu Kommi",
    avatarUrl: "/avatars/shadcn.jpg",
};

export const feedPosts: Post[] = [
    {
        id: "post1",
        author: { name: "Dr. Emily Carter", avatarUrl: "https://i.pravatar.cc/150?u=emily" },
        postedAt: "2d ago",
        type: "Discussion",
        content: "I'm seeking insights on the ethical considerations of AI in healthcare. What are your thoughts on balancing innovation with patient privacy and data security?",
        stats: { likes: 23, comments: 3, shares: 2 },
    },
    // ... other posts from your previous version
];


export const dummyComments: Comment[] = [
    {
        id: "comment1",
        postId: "post1",
        author: { name: "Dr. David Lee", avatarUrl: "https://i.pravatar.cc/150?u=david" },
        content: "This is a critical question. I believe robust anonymization techniques are the key, but they often come at the cost of data utility.",
        parentId: null,
        createdAt: "2d ago",
    },
    {
        id: "comment2",
        postId: "post1",
        author: { name: "Dr. Sarah Chen", avatarUrl: "https://i.pravatar.cc/150?u=sarah" },
        content: "I agree with David. Have you looked into federated learning? It allows model training without centralizing the data, which could be a viable path forward.",
        parentId: "comment1", // Reply to Dr. Lee
        createdAt: "1d ago",
    },
    {
        id: "comment3",
        postId: "post1",
        author: { name: "Dr. Kenji Tanaka", avatarUrl: "https://i.pravatar.cc/150?u=kenji" },
        content: "Another important aspect is patient consent. The models of consent we use for clinical trials might need to be adapted for large-scale data studies.",
        parentId: null,
        createdAt: "1d ago",
    },
];
