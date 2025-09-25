"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { PlusCircle, MessageSquare, Bookmark, BarChart3, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Collaborator = {
    name: string
    avatar: string
}

type ProjectStatus = "In Progress" | "Completed" | "Paused"

type Project = {
    id: number
    title: string
    status: ProjectStatus
    start: string
    collaborators: Collaborator[]
    summary: string
    domains: string[]
    link: string
}

const PROJECTS: Project[] = [
    {
        id: 1,
        title: "AI-Driven Climate Modeling",
        status: "In Progress",
        start: "2025-07-01",
        collaborators: [
            { name: "Alice", avatar: "https://github.com/shadcn.png" },
            { name: "Bob", avatar: "/avatars/bob.png" },
        ],
        summary: "Building advanced neural network models to forecast climate patterns, contributing to global sustainability efforts.",
        domains: ["AI", "Climate Science", "Big Data"],
        link: "https://flynkle.com/projects/ai-climate"
    },
    {
        id: 2,
        title: "Quantum Computing Simulator",
        status: "Completed",
        start: "2024-01-15",
        collaborators: [
            { name: "Charlie", avatar: "/avatars/charlie.png" },
        ],
        summary: "A high-performance simulator for quantum circuits, enabling researchers to test algorithms without physical hardware.",
        domains: ["Quantum Physics", "Software"],
        link: "https://flynkle.com/projects/quantum-sim"
    },
    {
        id: 3,
        title: "Decentralized Identity Platform",
        status: "Paused",
        start: "2023-09-01",
        collaborators: [
            { name: "Alice", avatar: "https://github.com/shadcn.png" },
            { name: "David", avatar: "/avatars/david.png" },
            { name: "Eve", avatar: "/avatars/eve.png" },
        ],
        summary: "Developing a blockchain-based platform for self-sovereign identity management and secure data sharing.",
        domains: ["Blockchain", "Security", "Web3"],
        link: "https://flynkle.com/projects/did-platform"
    }
]

const STATUS_STYLES = {
    "In Progress": "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200",
    "Completed": "bg-green-100 text-green-800 border-green-200 hover:bg-green-200",
    "Paused": "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200",
    default: "bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200"
} as const

const isProjectStatus = (status: string): status is ProjectStatus =>
    status === "In Progress" || status === "Completed" || status === "Paused"

const getStatusStyle = (status: string): string =>
    isProjectStatus(status) ? STATUS_STYLES[status] : STATUS_STYLES.default

type CollaboratorAvatarsProps = {
    collaborators: Collaborator[]
}

const CollaboratorAvatars = ({ collaborators }: CollaboratorAvatarsProps) => (
    <div className="flex -space-x-2 overflow-hidden">
        {collaborators.map((collaborator) => (
            <Avatar key={collaborator.name} className="h-7 w-7 border-2 border-background">
                <AvatarImage src={collaborator.avatar} />
                <AvatarFallback>{collaborator.name.charAt(0)}</AvatarFallback>
            </Avatar>
        ))}
    </div>
)

type ActionButtonProps = {
    icon: LucideIcon
    tooltip: string
}

const ActionButton = ({ icon: Icon, tooltip }: ActionButtonProps) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button variant="ghost" size="icon">
                <Icon className="h-4 w-4" />
            </Button>
        </TooltipTrigger>
        <TooltipContent>
            <p>{tooltip}</p>
        </TooltipContent>
    </Tooltip>
)

const ProjectActions = () => (
    <div className="flex items-center gap-2">
        <ActionButton icon={MessageSquare} tooltip="Discuss Project" />
        <ActionButton icon={Bookmark} tooltip="Bookmark" />
        <ActionButton icon={BarChart3} tooltip="View Analytics" />
    </div>
)

type ProjectCardProps = {
    project: Project
}

const ProjectCard = ({ project }: ProjectCardProps) => (
    <Card className="transition-all hover:shadow-md">
        <CardContent className="p-4 flex flex-col sm:flex-row items-start gap-4">
            <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                    <a
                        href={project.link}
                        className="text-lg font-semibold hover:underline"
                    >
                        {project.title}
                    </a>
                    <Badge
                        variant="outline"
                        className={cn("text-xs", getStatusStyle(project.status))}
                    >
                        {project.status}
                    </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                    {project.summary}
                </p>
                <div className="flex gap-2 flex-wrap">
                    {project.domains.map((domain) => (
                        <Badge key={domain} variant="secondary">
                            {domain}
                        </Badge>
                    ))}
                </div>
            </div>

            <div className="flex-shrink-0 flex sm:flex-col items-end gap-4 w-full sm:w-auto">
                <div className="flex items-center gap-2 text-right flex-grow sm:flex-grow-0">
                    <CollaboratorAvatars collaborators={project.collaborators} />
                    <Users className="h-4 w-4 text-muted-foreground sm:hidden" />
                </div>
                <ProjectActions />
            </div>
        </CardContent>
    </Card>
)

const PageHeader = () => (
    <header className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground">
                Manage and track your ongoing research and development.
            </p>
        </div>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Start New Project
        </Button>
    </header>
)

export default function ProjectsPage() {
    return (
        <TooltipProvider>
            <div className="container mx-auto py-8 px-4 md:px-6">
                <PageHeader />
                <Separator className="mb-8" />
                <div className="space-y-4">
                    {PROJECTS.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>
            </div>
        </TooltipProvider>
    )
}
