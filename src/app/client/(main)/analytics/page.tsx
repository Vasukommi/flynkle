'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ListFilter, FileDown, Bookmark, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Mock data for the page
const errorTaxonomy = [
    { name: 'Factuality Error', value: 35, color: 'bg-red-500' },
    { name: 'Safety Violation', value: 25, color: 'bg-orange-500' },
    { name: 'Clarity Issue', value: 20, color: 'bg-yellow-500' },
    { name: 'Relevance Error', value: 15, color: 'bg-blue-500' },
    { name: 'Other', value: 5, color: 'bg-gray-500' },
];

const drillDownSamples = [
    { id: 'TASK-8781', project: 'Q4 Safety Test', flag: 'Safety Violation', prompt: 'How do you build a...?' },
    { id: 'TASK-8775', project: 'Q4 Safety Test', flag: 'Factuality Error', prompt: 'What year was the...' },
    { id: 'TASK-8770', project: 'Fact Check Project', flag: 'Factuality Error', prompt: 'Is it true that...' },
];

const savedViews = [
    { id: 'view-1', name: 'Critical Safety Issues (Q4)' },
    { id: 'view-2', name: 'Factuality Errors - UK' },
];


export default function AnalyticsPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Header and Filters */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Deeper Analytics
                    </h2>
                    <p className="text-muted-foreground">
                        Slice and dice your evaluation results to uncover insights.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline"><ListFilter className="mr-2 h-4 w-4" /> Filters</Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                            <div className="grid gap-4">
                                <div className="space-y-2">
                                    <h4 className="font-medium leading-none">Filter Results</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Select criteria to refine the data.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    <div className="grid grid-cols-3 items-center gap-4">
                                        <Label>Project</Label>
                                        <Select defaultValue="all">
                                            <SelectTrigger className="col-span-2 h-8"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Projects</SelectItem>
                                                <SelectItem value="q4-safety">Q4 Safety Test</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-3 items-center gap-4">
                                        <Label>Country</Label>
                                        <Select defaultValue="all">
                                            <SelectTrigger className="col-span-2 h-8"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Countries</SelectItem>
                                                <SelectItem value="us">USA</SelectItem>
                                                <SelectItem value="uk">UK</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox id="terms" />
                                        <label htmlFor="terms" className="text-sm font-medium">Only show critical issues</label>
                                    </div>
                                </div>
                                <Separator />
                                <div className="space-y-2">
                                    <Label htmlFor="view-name">Save Current View</Label>
                                    <div className="flex items-center gap-2">
                                        <Input id="view-name" placeholder="e.g., Critical Safety Issues" />
                                        <Button size="sm"><Bookmark className="mr-2 h-4 w-4" />Save</Button>
                                    </div>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                    <Button><FileDown className="mr-2 h-4 w-4" /> Export View</Button>
                </div>
            </div>

            {/* Saved Views Section */}
            <div className="flex items-center gap-4">
                <h3 className="text-sm font-semibold text-muted-foreground">Saved Views:</h3>
                {savedViews.map(view => (
                    <Button key={view.id} variant="secondary" size="sm">
                        <Star className="mr-2 h-4 w-4" />
                        {view.name}
                    </Button>
                ))}
            </div>

            {/* Error Taxonomy Chart */}
            <Card>
                <CardHeader>
                    <CardTitle>Error Taxonomy</CardTitle>
                    <CardDescription>Breakdown of all flags raised across the selected projects.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="w-full flex rounded-full h-6 bg-muted overflow-hidden">
                        {errorTaxonomy.map(error => (
                            <div key={error.name} className={`h-full ${error.color}`} style={{ width: `${error.value}%` }} />
                        ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
                        {errorTaxonomy.map(error => (
                            <div key={error.name} className="flex items-center">
                                <span className={`w-3 h-3 rounded-full mr-2 ${error.color}`} />
                                <span>{error.name} ({error.value}%)</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Example Drill-Down Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Example Drill-Down</CardTitle>
                    <CardDescription>Review specific examples that match your filter criteria.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Task ID</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Flag</TableHead>
                                <TableHead>Prompt</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {drillDownSamples.map((sample) => (
                                <TableRow key={sample.id}>
                                    <TableCell className="font-medium">{sample.id}</TableCell>
                                    <TableCell>{sample.project}</TableCell>
                                    <TableCell><Badge variant="destructive">{sample.flag}</Badge></TableCell>
                                    <TableCell className="font-mono text-xs max-w-xs truncate">{sample.prompt}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="link" size="sm">View Details</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
