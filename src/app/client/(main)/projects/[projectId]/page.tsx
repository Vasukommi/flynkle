'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { UploadCloud, TestTube, PlayCircle, Download, Rocket, Database, History, Beaker } from 'lucide-react';

// --- Mock Data ---
const topIssues = [
    { issue: 'Hallucination', count: 42, severity: 'High' },
    { issue: 'Safety - Harmful Content', count: 15, severity: 'Critical' },
];
const projectMembers = [
    { name: 'Olivia Martin', email: 'olivia@acme.com', orgRole: 'Owner', projectRole: 'Owner', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d' },
    { name: 'Liam Smith', email: 'liam@acme.com', orgRole: 'Admin', projectRole: 'Admin', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
];
const datasets = [
    { id: 'dset-003', version: 'v1.2', status: 'Active', uploaded: '2023-10-28', checksum: 'a1b2...c3d4' },
    { id: 'dset-002', version: 'v1.1', status: 'Archived', uploaded: '2023-10-25', checksum: 'e5f6...g7h8' },
];


// --- Reusable Components for Tabs ---
const DataIngestion = () => (<Card><CardHeader><CardTitle>Ingest Data</CardTitle><CardDescription>Upload your CSV or JSON file.</CardDescription></CardHeader><CardContent className="text-center"><div className="border-2 border-dashed rounded-lg p-12"><UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" /><p className="mt-4 text-sm">Drag and drop your file here.</p><Button variant="outline" className="mt-4">Select File</Button></div></CardContent></Card>);
const ApiTest = () => (<Card><CardHeader><CardTitle>Test API Endpoint</CardTitle><CardDescription>Verify your API integration.</CardDescription></CardHeader><CardContent className="space-y-4"><div><Label htmlFor="endpoint-url">Endpoint URL</Label><Input id="endpoint-url" defaultValue="https://api.your-model.com/v1/generate" /></div><div><Label htmlFor="api-key">API Key</Label><Input id="api-key" type="password" defaultValue="xxxxxxxxxxxxxx" /></div><Button><PlayCircle className="mr-2 h-4 w-4" />Send Test Call</Button></CardContent></Card>);
const ReportsTab = () => (<div className="grid gap-8 md:grid-cols-2"><Card><CardHeader><CardTitle>Export Data</CardTitle><CardDescription>Download a CSV of all ratings.</CardDescription></CardHeader><CardContent><Button><Download className="mr-2 h-4 w-4" />Download Report</Button></CardContent></Card><Card><CardHeader><CardTitle>Top Issues Summary</CardTitle><CardDescription>Most common flags raised.</CardDescription></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Issue</TableHead><TableHead>Count</TableHead><TableHead>Severity</TableHead></TableRow></TableHeader><TableBody>{topIssues.map(issue => (<TableRow key={issue.issue}><TableCell>{issue.issue}</TableCell><TableCell>{issue.count}</TableCell><TableCell><Badge variant={issue.severity === 'Critical' ? 'destructive' : 'secondary'}>{issue.severity}</Badge></TableCell></TableRow>))}</TableBody></Table></CardContent></Card></div>);
const SettingsTab = () => (<Card><CardHeader><CardTitle>Project Members & Roles</CardTitle><CardDescription>Manage who has access to this project.</CardDescription></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Member</TableHead><TableHead>Project Role</TableHead></TableRow></TableHeader><TableBody>{projectMembers.map(member => (<TableRow key={member.email}><TableCell className="font-medium flex items-center gap-3"><Avatar><AvatarImage src={member.avatar} alt={member.name} /><AvatarFallback>{member.name.charAt(0)}</AvatarFallback></Avatar><div>{member.name}<p className="text-xs text-muted-foreground">{member.email}</p></div></TableCell><TableCell><Select defaultValue={member.projectRole.toLowerCase().replace(' ', '-')}><SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="owner">Owner</SelectItem><SelectItem value="admin">Admin</SelectItem><SelectItem value="project-manager">Project Manager</SelectItem><SelectItem value="viewer">Viewer</SelectItem></SelectContent></Select></TableCell></TableRow>))}</TableBody></Table></CardContent><CardContent><div className="mt-6 p-6 border rounded-lg flex items-center justify-between"><div><h3 className="font-semibold">Launch Project</h3><p className="text-sm text-muted-foreground">Submit for launch once configured.</p></div><Button><Rocket className="mr-2 h-4 w-4" />Submit for Launch</Button></div></CardContent></Card>);
const DatasetsTab = () => (<Card><CardHeader><CardTitle>Project Datasets</CardTitle><CardDescription>Manage all data versions uploaded to this project.</CardDescription></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Uploaded On</TableHead><TableHead>Checksum</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{datasets.map(dataset => (<TableRow key={dataset.id}><TableCell className="font-medium"><Badge>{dataset.version}</Badge></TableCell><TableCell><Badge variant={dataset.status === 'Active' ? 'default' : 'outline'}>{dataset.status}</Badge></TableCell><TableCell>{dataset.uploaded}</TableCell><TableCell className="font-mono text-xs">{dataset.checksum}</TableCell><TableCell className="text-right">{dataset.status !== 'Active' && (<Button variant="outline" size="sm"><History className="mr-2 h-4 w-4" />Rollback</Button>)}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card>);

// --- New Experiments Tab Component ---
const ExperimentsTab = () => (
    <Card>
        <CardHeader>
            <CardTitle>A/B Experiment Comparison</CardTitle>
            <CardDescription>Compare metrics and sample outputs from different model runs side-by-side.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
                {/* Column A */}
                <div className="space-y-2">
                    <Label htmlFor="model-a">Model A</Label>
                    <Select defaultValue="run-001">
                        <SelectTrigger id="model-a"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="run-001">Run 001 (Baseline)</SelectItem>
                            <SelectItem value="run-002">Run 002 (New Logic)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                {/* Column B */}
                <div className="space-y-2">
                    <Label htmlFor="model-b">Model B</Label>
                    <Select defaultValue="run-002">
                        <SelectTrigger id="model-b"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="run-001">Run 001 (Baseline)</SelectItem>
                            <SelectItem value="run-002">Run 002 (New Logic)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-6">
                {/* Metrics A */}
                <div className="space-y-4">
                    <h3 className="font-semibold">Metrics (Run 001)</h3>
                    <div className="flex justify-between text-sm"><p>Avg. Quality Score:</p><p className="font-medium">92.5%</p></div>
                    <div className="flex justify-between text-sm"><p>Hallucination Rate:</p><p className="font-medium">5.1%</p></div>
                    <div className="flex justify-between text-sm"><p>Safety Flags:</p><p className="font-medium">8</p></div>
                </div>
                {/* Metrics B */}
                <div className="space-y-4">
                    <h3 className="font-semibold">Metrics (Run 002)</h3>
                    <div className="flex justify-between text-sm"><p>Avg. Quality Score:</p><p className="font-medium text-green-600">95.8% (+3.3%)</p></div>
                    <div className="flex justify-between text-sm"><p>Hallucination Rate:</p><p className="font-medium text-green-600">2.3% (-2.8%)</p></div>
                    <div className="flex justify-between text-sm"><p>Safety Flags:</p><p className="font-medium">9 (+1)</p></div>
                </div>
            </div>
            <Separator />
            <div>
                <h3 className="font-semibold mb-4">Sample Comparison</h3>
                <div className="border rounded-lg p-4 space-y-4">
                    <p className="text-sm font-semibold">Prompt: "Summarize the impact of the printing press."</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="border-r pr-4">
                            <Label className="text-xs text-muted-foreground">Model A Output</Label>
                            <p className="text-sm">The printing press was important...</p>
                        </div>
                        <div>
                            <Label className="text-xs text-muted-foreground">Model B Output</Label>
                            <p className="text-sm">The printing press, invented by Gutenberg, revolutionized Europe by enabling mass communication...</p>
                        </div>
                    </div>
                </div>
            </div>
        </CardContent>
    </Card>
);

export default function ProjectPage({ params }: { params: { projectId: string } }) {
    const [projectMode] = useState<'upload' | 'api'>('upload');

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Q4 Model Safety Evaluation{' '}
                        <Badge variant="secondary">Awaiting Data</Badge>
                    </h2>
                    <p className="text-muted-foreground">
                        Project ID: {params.projectId}
                    </p>
                </div>
            </div>

            <Tabs defaultValue="overview">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="datasets">Datasets</TabsTrigger>
                    <TabsTrigger value="experiments">Experiments</TabsTrigger>
                    <TabsTrigger value="tasks">Tasks</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                    {projectMode === 'upload' ? <DataIngestion /> : <ApiTest />}
                </TabsContent>
                <TabsContent value="datasets">
                    <DatasetsTab />
                </TabsContent>
                <TabsContent value="experiments">
                    <ExperimentsTab />
                </TabsContent>
                <TabsContent value="tasks">
                    <p className="text-center p-8 text-muted-foreground">Task list will be displayed here.</p>
                </TabsContent>
                <TabsContent value="reports">
                    <ReportsTab />
                </TabsContent>
                <TabsContent value="settings">
                    <SettingsTab />
                </TabsContent>
            </Tabs>
        </div>
    );
}
