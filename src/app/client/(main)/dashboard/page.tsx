'use client';

import { Banner } from '@/components/shared/Banner';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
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
import { useRouter } from 'next/navigation';
import { Users, ListChecks, TrendingUp, ShieldCheck, PlusCircle, UserPlus } from 'lucide-react';

// Mock data for the dashboard stats
const dashboardStats = [
    {
        title: 'Active Experts',
        value: '142',
        description: 'Experts who completed a task this week',
        icon: <Users className="h-6 w-6 text-muted-foreground" />,
    },
    {
        title: 'Tasks per Day',
        value: '832',
        description: 'Average tasks completed daily',
        icon: <ListChecks className="h-6 w-6 text-muted-foreground" />,
    },
    {
        title: 'Average Quality',
        value: '98.2%',
        description: 'Based on client reviews',
        icon: <TrendingUp className="h-6 w-6 text-muted-foreground" />,
    },
    {
        title: 'KYC Coverage',
        value: '95%',
        description: 'Experts who have completed KYC',
        icon: <ShieldCheck className="h-6 w-6 text-muted-foreground" />,
    },
];

// Mock data for recent tasks table
const recentTasks = [
    { id: 'TASK-8782', status: 'Approved', score: '9/10', flags: '-' },
    { id: 'TASK-8781', status: 'Failed', score: '3/10', flags: 'Factuality' },
    { id: 'TASK-8780', status: 'In Progress', score: '-', flags: '-' },
    { id: 'TASK-8779', status: 'Queued', score: '-', flags: '-' },
    { id: 'TASK-8778', status: 'Approved', score: '10/10', flags: '-' },
];

// Helper to map status to our custom colors
const getStatusBadgeClass = (status: string) => {
    switch (status) {
        case 'Approved':
            return 'bg-success text-success-foreground hover:bg-success/80';
        case 'In Progress':
            return 'bg-warning text-warning-foreground hover:bg-warning/80';
        case 'Queued':
            return 'bg-info text-info-foreground hover:bg-info/80';
        case 'Failed':
            return 'bg-destructive text-destructive-foreground hover:bg-destructive/80';
        default:
            return 'bg-secondary text-secondary-foreground hover:bg-secondary/80';
    }
};


export default function ClientDashboardPage() {
    const router = useRouter();

    const handleVerifyDomain = () => {
        console.log('Navigating to domain verification flow...');
        // router.push('/client/settings/domain');
    };

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Verification Banner (Soft Gate) */}
            <Banner
                title="Verify your Organization"
                description="Verify your organization's domain to unlock advanced features like API projects and team collaboration."
                actionText="Verify Domain"
                onActionClick={handleVerifyDomain}
            />

            <div>
                {/* Dashboard Header with CTAs */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">
                            Overview
                        </h2>
                        <p className="text-muted-foreground">
                            Here's a snapshot of your organization's activity.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="outline" onClick={() => router.push('/client/settings/invites')}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Invite Experts
                        </Button>
                        <Button onClick={() => router.push('/client/projects/create')} className="bg-primary hover:bg-primary/90">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Create Project
                        </Button>
                    </div>
                </div>

                {/* Stat Cards Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {dashboardStats.map((stat) => (
                        <Card key={stat.title}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    {stat.title}
                                </CardTitle>
                                {stat.icon}
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <p className="text-xs text-muted-foreground">
                                    {stat.description}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Tasks Table */}
                <div className="mt-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Tasks</CardTitle>
                            <CardDescription>A summary of the most recent tasks from your active projects.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Task ID</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Score</TableHead>
                                        <TableHead>Flags</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentTasks.map((task) => (
                                        <TableRow key={task.id}>
                                            <TableCell className="font-medium">{task.id}</TableCell>
                                            <TableCell>
                                                <Badge className={getStatusBadgeClass(task.status)}>{task.status}</Badge>
                                            </TableCell>
                                            <TableCell>{task.score}</TableCell>
                                            <TableCell>{task.flags}</TableCell>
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
            </div>
        </div>
    );
}
