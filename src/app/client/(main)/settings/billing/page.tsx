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
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Download } from 'lucide-react';
import { Label } from '@radix-ui/react-label';

// Mock data for the page
const invoiceHistory = [
    { id: 'INV-2023-011', date: 'November 1, 2023', amount: '$5,000.00', status: 'Paid' },
    { id: 'INV-2023-010', date: 'October 1, 2023', amount: '$4,500.00', status: 'Paid' },
    { id: 'INV-2023-009', date: 'September 1, 2023', amount: '$5,200.00', status: 'Paid' },
];

export default function BillingPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Billing
                </h2>
                <p className="text-muted-foreground">
                    Manage your subscription, view usage, and download invoices.
                </p>
            </div>

            {/* Current Plan Card */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Current Plan</CardTitle>
                        <CardDescription>
                            Your organization is currently on the Enterprise plan.
                        </CardDescription>
                    </div>
                    <Button variant="outline">Manage Plan</Button>
                </CardHeader>
            </Card>

            {/* Usage Breakdown Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Usage This Cycle</CardTitle>
                    <CardDescription>
                        Your billing cycle resets on the 1st of each month.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-2">
                        <div className="flex justify-between">
                            <Label>Tasks Evaluated</Label>
                            <span className="text-sm font-medium">12,500 / 20,000</span>
                        </div>
                        <Progress value={62.5} />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex justify-between">
                            <Label>Active Experts</Label>
                            <span className="text-sm font-medium">45 / 50</span>
                        </div>
                        <Progress value={90} />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex justify-between">
                            <Label>API Calls</Label>
                            <span className="text-sm font-medium">85,102 / 100,000</span>
                        </div>
                        <Progress value={85.1} />
                    </div>
                </CardContent>
            </Card>

            {/* Invoice History Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Invoice History</CardTitle>
                    <CardDescription>
                        Download your past invoices for your records.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoiceHistory.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">{invoice.id}</TableCell>
                                    <TableCell>{invoice.date}</TableCell>
                                    <TableCell>{invoice.amount}</TableCell>
                                    <TableCell>
                                        <Badge variant="default">{invoice.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm">
                                            <Download className="mr-2 h-4 w-4" />
                                            Download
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
