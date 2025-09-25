"use client"

import type { ReactNode } from "react"
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, MessageSquare, ExternalLink, BookUser } from "lucide-react"

type Publication = {
    id: number
    title: string
    date: string
    authors: string[]
    journal: string
    abstract: string
    tags: string[]
    orcid?: string
    link: string
    doi?: string
}

const PUBLICATIONS: Publication[] = [
    {
        id: 1,
        title: "The Role of Astroglia in Synaptic Transmission",
        date: "2025-09-15",
        authors: ["Vasu Kommi", "Jane Doe"],
        journal: "Flynkle Journal of Neuroscience",
        abstract: "This paper explores the integral role of astroglia in modulating synaptic transmission and plasticity. We present findings that challenge the traditional neuron-centric view of brain function, highlighting the active participation of glial cells in information processing.",
        tags: ["Neuroscience", "Astrocytes", "Synaptic Plasticity"],
        orcid: "0000-0001-1234-5678",
        link: "https://flynkle.com/research/123",
        doi: "10.1000/j.neuro.2025.01.001"
    },
    {
        id: 2,
        title: "Computational Models of Visual Cortex",
        date: "2024-11-20",
        authors: ["Vasu Kommi"],
        journal: "Journal of Computational Biology",
        abstract: "We developed a new computational model that accurately simulates the response properties of neurons in the primary visual cortex (V1). The model incorporates mechanisms of feedforward and recurrent processing, providing insights into how the brain processes visual information.",
        tags: ["Computational Biology", "Vision", "AI"],
        orcid: "0000-0001-1234-5678",
        link: "https://flynkle.com/research/124",
        doi: "10.1000/j.compbio.2024.05.012"
    },
    {
        id: 3,
        title: "Genetic Markers for Neurodegenerative Diseases",
        date: "2023-05-10",
        authors: ["Vasu Kommi", "John Smith", "Emily White"],
        journal: "Genetics in Medicine",
        abstract: "Our research identified several novel genetic markers associated with an increased risk for Alzheimer's disease. These findings could lead to earlier diagnosis and the development of targeted therapies. The study analyzed genomic data from over 10,000 participants.",
        tags: ["Genetics", "Alzheimer's", "Medicine"],
        orcid: "0000-0001-1234-5678",
        link: "https://flynkle.com/research/125",
        doi: "10.1000/j.genmed.2023.02.005"
    }
]

const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
    })
}

type ExternalLinkIconProps = {
    href: string
    title: string
    children: ReactNode
}

const ExternalLinkIcon = ({ href, title, children }: ExternalLinkIconProps) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={title}
        className="text-muted-foreground hover:text-primary transition-colors"
    >
        {children}
    </a>
)

type PublicationLinksProps = {
    publication: Publication
}

const PublicationLinks = ({ publication }: PublicationLinksProps) => (
    <div className="flex items-center gap-3">
        <ExternalLinkIcon href={publication.link} title="Read paper">
            <ExternalLink className="h-5 w-5" />
        </ExternalLinkIcon>
        {publication.orcid && (
            <ExternalLinkIcon
                href={`https://orcid.org/${publication.orcid}`}
                title="View ORCID Profile"
            >
                <BookUser className="h-5 w-5" />
            </ExternalLinkIcon>
        )}
        {publication.doi && (
            <ExternalLinkIcon
                href={`https://doi.org/${publication.doi}`}
                title="View on DOI"
            >
                <span className="text-sm font-bold">DOI</span>
            </ExternalLinkIcon>
        )}
    </div>
)

type PublicationMetaProps = {
    authors: string[]
    journal: string
    date: string
}

const PublicationMeta = ({ authors, journal, date }: PublicationMetaProps) => (
    <div className="text-xs text-muted-foreground mt-2 space-y-1">
        <p className="font-medium">{authors.join(", ")}</p>
        <p>{journal} &middot; {formatDate(date)}</p>
    </div>
)

type PublicationTagsProps = {
    tags: string[]
}

const PublicationTags = ({ tags }: PublicationTagsProps) => (
    <div className="flex gap-2 flex-wrap">
        {tags.map((tag) => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
        ))}
    </div>
)

type PublicationCardProps = {
    publication: Publication
}

const PublicationCard = ({ publication }: PublicationCardProps) => (
    <Card className="flex flex-col h-full transition-all duration-300 hover:border-primary/60 hover:shadow-lg">
        <CardHeader>
            <a href={publication.link} target="_blank" rel="noopener noreferrer">
                <h3 className="text-lg font-semibold leading-snug tracking-tight hover:text-primary transition-colors">
                    {publication.title}
                </h3>
            </a>
            <PublicationMeta
                authors={publication.authors}
                journal={publication.journal}
                date={publication.date}
            />
        </CardHeader>

        <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground line-clamp-4">
                {publication.abstract}
            </p>
        </CardContent>

        <CardFooter className="flex flex-col items-start gap-4 pt-4">
            <PublicationTags tags={publication.tags} />
            <div className="flex items-center justify-between w-full mt-2">
                <PublicationLinks publication={publication} />
                <Button variant="outline" size="sm">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Discuss
                </Button>
            </div>
        </CardFooter>
    </Card>
)

const PageHeader = () => (
    <header className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">My Publications</h1>
            <p className="text-muted-foreground">A collection of your published research.</p>
        </div>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Publication
        </Button>
    </header>
)

export default function MyPublicationsPage() {
    return (
        <div className="container mx-auto py-8 px-4 md:px-6">
            <PageHeader />
            <Separator className="mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {PUBLICATIONS.map(publication => (
                    <PublicationCard key={publication.id} publication={publication} />
                ))}
            </div>
        </div>
    )
}
