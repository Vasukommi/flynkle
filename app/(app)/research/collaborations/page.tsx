"use client"

import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { PlusCircle, MessageSquare, Bookmark, Building } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Partner = {
    name: string
    type: "person" | "institution"
    avatar?: string
}

type CollaborationStatus = "Active" | "Concluded"

type Collaboration = {
    id: number
    title: string
    status: CollaborationStatus
    started: string
    partners: Partner[]
    description: string
    tags: string[]
    link: string
}

const COLLABORATIONS: Collaboration[] = [
    {
        id: 1,
        title: "Neuro-Cognitive Lab Partnership",
        status: "Active",
        started: "2024-11-15",
        partners: [
            { name: "Dr. Vasu Kommi", type: "person", avatar: "/avatars/vasu.png" },
            { name: "Dr. Jane Doe", type: "person", avatar: "https://github.com/shadcn.png" },
            { name: "Global Neuroscience Institute", type: "institution" },
        ],
        description: "Joint research and resource sharing program investigating cognitive functions through multi-modal imaging techniques.",
        tags: ["Neuroscience", "Imaging", "Research"],
        link: "https://flynkle.com/collaborations/neuro-cognitive"
    },
    {
        id: 2,
        title: "Open Source AI Ethics Consortium",
        status: "Active",
        started: "2023-01-20",
        partners: [
            { name: "Tech Ethics Initiative", type: "institution" },
            { name: "Dr. Charlie Root", type: "person", avatar: "/avatars/charlie.png" },
            { name: "AI For Good Foundation", type: "institution" },
        ],
        description: "A consortium dedicated to creating and promoting ethical guidelines for the development and deployment of open-source AI.",
        tags: ["AI Ethics", "Open Source", "Policy"],
        link: "https://flynkle.com/collaborations/ai-ethics"
    },
    {
        id: 3,
        title: "Quantum Materials Research Initiative",
        status: "Concluded",
        started: "2022-05-10",
        partners: [
            { name: "National Science Lab", type: "institution" },
            { name: "Dr. Bob Alan", type: "person", avatar: "/avatars/bob.png" },
        ],
        description: "A two-year initiative that resulted in three major publications on topological insulators and quantum material properties.",
        tags: ["Quantum Physics", "Materials Science"],
        link: "https://flynkle.com/collaborations/quantum-materials"
    }
]

const STATUS_STYLES = {
    Active: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-800",
    Concluded: "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
    default: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-700"
} as const

const isStatusKey = (status: string): status is CollaborationStatus =>
    status === "Active" || status === "Concluded"

const getStatusStyle = (status: string): string =>
    isStatusKey(status) ? STATUS_STYLES[status] : STATUS_STYLES.default

type PartnerBadgeProps = {
    partner: Partner
}

const PartnerBadge = ({ partner }: PartnerBadgeProps) => (
    <Tooltip>
        <TooltipTrigger>
            <div className="flex items-center gap-2 rounded-full border bg-background p-1 pr-3 hover:bg-accent">
                <Avatar className="h-6 w-6">
                    {partner.type === 'person' && <AvatarImage src={partner.avatar} />}
                    <AvatarFallback className="text-xs bg-muted">
                        {partner.type === 'institution' ? (
                            <Building className="h-3 w-3" />
                        ) : (
                            partner
                                .name
                                .split(' ')
                                .map((segment) => segment[0] ?? '')
                                .join('')
                        )}
                    </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium">{partner.name}</span>
            </div>
        </TooltipTrigger>
        <TooltipContent>
            <p>{partner.name} ({partner.type})</p>
        </TooltipContent>
    </Tooltip>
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
        <TooltipContent><p>{tooltip}</p></TooltipContent>
    </Tooltip>
)

type CollaborationCardProps = {
    collaboration: Collaboration
}

const CollaborationCard = ({ collaboration }: CollaborationCardProps) => (
    <Card className="flex flex-col h-full transition-all hover:shadow-lg dark:hover:bg-slate-800/40">
        <CardHeader>
            <div className="flex items-start justify-between gap-4">
                <a
                    href={collaboration.link}
                    className="text-lg font-semibold hover:underline"
                >
                    {collaboration.title}
                </a>
                <Badge
                    variant="outline"
                    className={cn("text-xs whitespace-nowrap", getStatusStyle(collaboration.status))}
                >
                    {collaboration.status}
                </Badge>
            </div>
            <p className="text-sm text-muted-foreground pt-1">
                Established: {new Date(collaboration.started).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long'
                })}
            </p>
        </CardHeader>

        <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground mb-4">
                {collaboration.description}
            </p>

            <div className="space-y-2">
                <h4 className="text-sm font-medium">Partners</h4>
                <div className="flex flex-wrap items-center gap-2">
                    {collaboration.partners.map(partner => (
                        <PartnerBadge key={partner.name} partner={partner} />
                    ))}
                </div>
            </div>
        </CardContent>

        <CardFooter className="flex justify-between items-center pt-4">
            <div className="flex gap-2 flex-wrap">
                {collaboration.tags.map(tag => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
            </div>
            <div className="flex items-center gap-1">
                <ActionButton icon={MessageSquare} tooltip="Discuss" />
                <ActionButton icon={Bookmark} tooltip="Bookmark" />
            </div>
        </CardFooter>
    </Card>
)

const PageHeader = () => (
    <header className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Collaborations</h1>
            <p className="text-muted-foreground">
                Your network of research and institutional partnerships.
            </p>
        </div>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Initiate Collaboration
        </Button>
    </header>
)

export default function CollaborationsPage() {
    return (
        <TooltipProvider>
            <div className="container mx-auto py-8 px-4 md:px-6">
                <PageHeader />
                <Separator className="mb-8" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {COLLABORATIONS.map(collaboration => (
                        <CollaborationCard
                            key={collaboration.id}
                            collaboration={collaboration}
                        />
                    ))}
                </div>
            </div>
        </TooltipProvider>
    )
}
