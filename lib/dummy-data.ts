export type PostType = "Publication" | "Discussion" | "Collaboration";

export type Attachment = {
    name: string;
    url: string;
};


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
    requiredSkills?: string[];
    imageUrls?: string[];
    attachments?: Attachment[];
};

export const feedPosts: Post[] = [
    {
        id: "post4",
        author: {
            name: "Dr. Kenji Tanaka",
            avatarUrl: "https://i.pravatar.cc/150?u=kenji",
        },
        postedAt: "1h ago",
        type: "Collaboration",
        content:
            "We are starting a new project on quantum machine learning and are looking for a researcher with a strong background in statistical physics to join our team. The project aims to develop novel algorithms for data classification.",
        requiredSkills: ["Quantum Computing", "Statistical Physics", "Python", "PyTorch"],
        stats: {
            likes: 5,
            comments: 1,
            shares: 0,
        },
    },
    {
        id: "post1",
        author: {
            name: "Dr. Emily Carter",
            avatarUrl: "https://i.pravatar.cc/150?u=emily",
        },
        postedAt: "2d ago",
        type: "Publication",
        content:
            "I'm excited to share my latest research on the impact of climate change on marine ecosystems. Here are some key figures from the study. This study explores the long-term effects and proposes some potential mitigation strategies.",
        imageUrls: [
            "https://picsum.photos/seed/picsum1/800/600",
            "https://picsum.photos/seed/picsum2/800/600",
            "https://picsum.photos/seed/picsum3/800/600",
        ],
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
    {
        id: "post5",
        author: {
            name: "Dr. Sarah Chen",
            avatarUrl: "https://i.pravatar.cc/150?u=sarah",
        },
        postedAt: "1d ago",
        type: "Publication",
        content: "Just uploaded the supplementary materials and the final draft for our paper on renewable energy. Please find them attached below for review.",
        attachments: [
            { name: "Final_Draft_Renewable_Energy.pdf", url: "#" },
            { name: "Supplementary_Data.zip", url: "#" },
        ],
        stats: {
            likes: 42,
            comments: 15,
            shares: 9,
        },
    },
];