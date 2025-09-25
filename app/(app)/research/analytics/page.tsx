"use client"

import { useState, type Dispatch, type SetStateAction } from "react"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import type { DateRange } from "react-day-picker"
import {
    BookCopy,
    Users,
    GitFork,
    Quote,
    Globe,
    FileDown,
    Calendar as CalendarIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
    Line,
    LineChart,
    RadialBar,
    RadialBarChart,
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    PolarAngleAxis,
    Bar,
    BarChart,
} from "recharts"

type StatCardProps = {
    title: string
    value: number
    change: string
    icon: LucideIcon
}

type GeographicReachEntry = {
    name: string
    flag: string
    percentage: number
}

type AnalyticsData = {
    totalPublications: { value: number; change: string }
    totalCollaborations: { value: number; change: string }
    totalProjects: { value: number; change: string }
    citations: { value: number; change: string }
    altmetricsScore: number
    geographicReach: GeographicReachEntry[]
    citationsOverTime: Array<{ month: string; citations: number }>
    publicationsByType: Array<{ type: string; count: number; fill: string }>
}

const ANALYTICS_DATA: AnalyticsData = {
    totalPublications: { value: 45, change: "+3 this month" },
    totalCollaborations: { value: 12, change: "+1 this month" },
    totalProjects: { value: 8, change: "-1 this month" },
    citations: { value: 1120, change: "+78 this month" },
    altmetricsScore: 85,
    geographicReach: [
        { name: "USA", flag: "🇺🇸", percentage: 28 },
        { name: "India", flag: "🇮🇳", percentage: 23 },
        { name: "Germany", flag: "🇩🇪", percentage: 19 },
        { name: "UK", flag: "🇬🇧", percentage: 16 },
        { name: "Japan", flag: "🇯🇵", percentage: 14 },
    ],
    citationsOverTime: [
        { month: "Jan", citations: 65 },
        { month: "Feb", citations: 59 },
        { month: "Mar", citations: 80 },
        { month: "Apr", citations: 81 },
        { month: "May", citations: 56 },
        { month: "Jun", citations: 72 },
        { month: "Jul", citations: 95 },
        { month: "Aug", citations: 110 },
    ],
    publicationsByType: [
        { type: "Journal", count: 25, fill: "hsl(var(--primary))" },
        { type: "Conference", count: 15, fill: "hsl(var(--secondary))" },
        { type: "Preprint", count: 5, fill: "hsl(var(--muted))" },
    ],
}

const StatCard = ({ title, value, change, icon: Icon }: StatCardProps) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{change}</p>
        </CardContent>
    </Card>
)

const CitationsChart = () => (
    <Card className="lg:col-span-2">
        <CardHeader>
            <CardTitle>Citations Over Time</CardTitle>
            <CardDescription>Performance in the last 8 months.</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full p-2">
            <ResponsiveContainer>
                <LineChart data={ANALYTICS_DATA.citationsOverTime}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                        dataKey="month"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--accent))' }}
                        contentStyle={{
                            background: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))'
                        }}
                    />
                    <Line
                        type="monotone"
                        dataKey="citations"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={{ r: 4, fill: 'hsl(var(--primary))' }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </CardContent>
    </Card>
)

const AltmetricsChart = () => (
    <Card>
        <CardHeader>
            <CardTitle>Altmetrics Score</CardTitle>
            <CardDescription>Public engagement score.</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer>
                <RadialBarChart
                    data={[{
                        name: 'score',
                        value: ANALYTICS_DATA.altmetricsScore,
                        fill: 'hsl(var(--primary))'
                    }]}
                    innerRadius="70%"
                    outerRadius="100%"
                    startAngle={90}
                    endAngle={-270}
                >
                    <PolarAngleAxis
                        type="number"
                        domain={[0, 100]}
                        tick={false}
                        axisLine={false}
                    />
                    <RadialBar
                        background
                        dataKey="value"
                        cornerRadius={10}
                    />
                    <text
                        x="50%"
                        y="50%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="text-4xl font-bold fill-foreground"
                    >
                        {ANALYTICS_DATA.altmetricsScore}
                    </text>
                    <text
                        x="50%"
                        y="65%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="text-sm fill-muted-foreground"
                    >
                        out of 100
                    </text>
                </RadialBarChart>
            </ResponsiveContainer>
        </CardContent>
    </Card>
)

const PublicationsChart = () => (
    <Card className="lg:col-span-2">
        <CardHeader>
            <CardTitle>Publications by Type</CardTitle>
            <CardDescription>Breakdown of all your publications.</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full p-2">
            <ResponsiveContainer>
                <BarChart
                    data={ANALYTICS_DATA.publicationsByType}
                    layout="vertical"
                    margin={{ left: 10 }}
                >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis
                        dataKey="type"
                        type="category"
                        width={80}
                        tickLine={false}
                        axisLine={false}
                        fontSize={12}
                    />
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--accent))' }}
                        contentStyle={{
                            background: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))'
                        }}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </CardContent>
    </Card>
)

const GeographicReach = () => (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Geographic Reach
            </CardTitle>
            <CardDescription>Top countries citing your work.</CardDescription>
        </CardHeader>
        <CardContent>
            <ul className="space-y-3">
                {ANALYTICS_DATA.geographicReach.map((region) => (
                    <li key={region.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-lg">{region.flag}</span>
                            <span>{region.name}</span>
                        </div>
                        <span className="font-medium">{region.percentage}%</span>
                    </li>
                ))}
            </ul>
        </CardContent>
    </Card>
)

type DateRangePickerProps = {
    date: DateRange | undefined
    setDate: Dispatch<SetStateAction<DateRange | undefined>>
}

const DateRangePicker = ({ date, setDate }: DateRangePickerProps) => (
    <Popover>
        <PopoverTrigger asChild>
            <Button
                variant="outline"
                className={cn(
                    "w-[260px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                )}
            >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                    date.to ? (
                        <>
                            {format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}
                        </>
                    ) : (
                        format(date.from, "LLL dd, y")
                    )
                ) : (
                    <span>Pick a date</span>
                )}
            </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="range" selected={date} onSelect={setDate} initialFocus />
        </PopoverContent>
    </Popover>
)

export default function ImpactAnalyticsPage() {
    const [date, setDate] = useState<DateRange | undefined>({
        from: new Date(2025, 0, 20),
        to: new Date(),
    })

    const keyStats: StatCardProps[] = [
        {
            title: "Total Publications",
            value: ANALYTICS_DATA.totalPublications.value,
            change: ANALYTICS_DATA.totalPublications.change,
            icon: BookCopy
        },
        {
            title: "Total Collaborations",
            value: ANALYTICS_DATA.totalCollaborations.value,
            change: ANALYTICS_DATA.totalCollaborations.change,
            icon: Users
        },
        {
            title: "Total Projects",
            value: ANALYTICS_DATA.totalProjects.value,
            change: ANALYTICS_DATA.totalProjects.change,
            icon: GitFork
        },
        {
            title: "Citations",
            value: ANALYTICS_DATA.citations.value,
            change: ANALYTICS_DATA.citations.change,
            icon: Quote
        },
    ]

    return (
        <div className="container mx-auto py-8 px-4 md:px-6">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Impact Analytics</h1>
                    <p className="text-muted-foreground">
                        An overview of your research performance and reach.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <DateRangePicker date={date} setDate={setDate} />
                    <Button>
                        <FileDown className="mr-2 h-4 w-4" />
                        Export Report
                    </Button>
                </div>
            </header>

            <Separator className="mb-8" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {keyStats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <CitationsChart />
                <AltmetricsChart />
                <PublicationsChart />
                <GeographicReach />
            </div>
        </div>
    )
}
