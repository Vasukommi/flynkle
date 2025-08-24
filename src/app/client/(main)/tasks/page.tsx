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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, ArrowUp, ArrowDown, PauseCircle, PlayCircle, XCircle } from 'lucide-react';

// Mock data for tasks
const tasks = [
    { id: 'TASK-8782', project: 'Q4 Safety Test', status: 'Approved', priority: 'Medium', dueDate: '2025-09-05' },
    { id: 'TASK-8781', project: 'Q4 Safety Test', status: 'Completed', priority: 'High', dueDate: '2025-09-02' },
    { id: 'TASK-8780', project: 'Fact Check Project', status: 'In Progress', priority: 'Medium', dueDate: '2025-09-10' },
    { id: 'TASK-8779', project: 'Fact Check Project', status: 'Paused', priority: 'Low', dueDate: '2025-09-15' },
    { id: 'TASK-8778', project: 'Q4 Safety Test', status: 'Queued', priority: 'High', dueDate: '2025-09-08' },
];

export default function TaskManagementPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Task Management
                </h2>
                <p className="text-muted-foreground">
                    View and manage all tasks across your projects.
                </p>
            </div>

            {/* Task Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Task ID</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tasks.map((task) => (
                                <TableRow key={task.id}>
                                    <TableCell className="font-medium">{task.id}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{task.project}</Badge>
                                    </TableCell>
                                    <TableCell>{task.status}</TableCell>
                                    <TableCell>{task.priority}</TableCell>
                                    <TableCell>{task.dueDate}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem>
                                                    <ArrowUp className="mr-2 h-4 w-4" />
                                                    <span>Increase Priority</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>
                                                    <ArrowDown className="mr-2 h-4 w-4" />
                                                    <span>Decrease Priority</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem>
                                                    {task.status === 'Paused' ? (
                                                        <><PlayCircle className="mr-2 h-4 w-4" /><span>Resume Task</span></>
                                                    ) : (
                                                        <><PauseCircle className="mr-2 h-4 w-4" /><span>Pause Task</span></>
                                                    )}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive">
                                                    <XCircle className="mr-2 h-4 w-4" />
                                                    <span>Cancel Task</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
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
