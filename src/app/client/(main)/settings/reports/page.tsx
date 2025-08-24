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
import { useRouter } from 'next/navigation';
import { PlusCircle, Trash2, Edit } from 'lucide-react';

// Mock data for existing scheduled reports
const scheduledReports = [
    {
        id: 'rep-1',
        name: 'Weekly Safety Summary',
        project: 'Q4 Safety Test',
        frequency: 'Weekly on Monday',
        recipients: 'leadership@acme.com',
        nextSend: '2025-09-01'
    },
    {
        id: 'rep-2',
        name: 'Monthly Factuality Report',
        project: 'Fact Check Project',
        frequency: 'Monthly on the 1st',
        recipients: 'product-team@acme.com',
        nextSend: '2025-09-01'
    },
];

export default function ScheduledReportsPage() {
    const router = useRouter();

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Scheduled Reports
                    </h2>
                    <p className="text-muted-foreground">
                        Automate and deliver key insights to stakeholders.
                    </p>
                </div>
                <Button onClick={() => console.log('Navigate to new report creation page')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Schedule
                </Button>
            </div>

            {/* List of Scheduled Reports */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Report Name</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Frequency</TableHead>
                                <TableHead>Recipients</TableHead>
                                <TableHead>Next Send Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {scheduledReports.map((report) => (
                                <TableRow key={report.id}>
                                    <TableCell className="font-medium">{report.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{report.project}</Badge>
                                    </TableCell>
                                    <TableCell>{report.frequency}</TableCell>
                                    <TableCell className="text-muted-foreground">{report.recipients}</TableCell>
                                    <TableCell>{report.nextSend}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="icon">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon">
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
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
