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
import { Download, FileText, ShieldQuestion } from 'lucide-react';

// Mock data for the page
const complianceDocs = [
    { name: 'Data Processing Addendum (DPA)', status: 'Signed', date: '2023-10-01' },
    { name: 'Non-Disclosure Agreement (NDA)', status: 'Signed', date: '2023-10-01' },
];

const dataRequests = [
    { id: 'REQ-001', type: 'Data Export', status: 'Completed', requestedBy: 'user@example.com', date: '2023-11-15' },
    { id: 'REQ-002', type: 'Account Deletion', status: 'Pending', requestedBy: 'another@example.com', date: '2023-11-20' },
];

const detailedAuditTrail = [
    { event: 'Exported Project Report', user: 'admin@acme.com', ip: '192.168.1.101', date: '2023-11-21 14:30 PM' },
    { event: 'Viewed Dataset v1.1', user: 'pm@acme.com', ip: '192.168.1.102', date: '2023-11-21 11:00 AM' },
    { event: 'Signed DPA', user: 'admin@acme.com', ip: '192.168.1.101', date: '2023-10-01 09:00 AM' },
];

export default function ComplianceCenterPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Compliance Center
                </h2>
                <p className="text-muted-foreground">
                    Manage legal documents, data privacy requests, and view detailed audit trails.
                </p>
            </div>

            {/* DPA/NDA Storage Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Document Management</CardTitle>
                    <CardDescription>
                        View and manage your signed legal agreements.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Date Signed</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {complianceDocs.map((doc) => (
                                <TableRow key={doc.name}>
                                    <TableCell className="font-medium flex items-center gap-3">
                                        <FileText className="h-5 w-5 text-muted-foreground" />
                                        {doc.name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="default">{doc.status}</Badge>
                                    </TableCell>
                                    <TableCell>{doc.date}</TableCell>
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

            {/* GDPR/CCPA Request Portal Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Privacy Request Portal</CardTitle>
                    <CardDescription>
                        Manage GDPR and CCPA data subject requests.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Request ID</TableHead>
                                <TableHead>Request Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Requested By</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {dataRequests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-mono text-xs">{req.id}</TableCell>
                                    <TableCell>{req.type}</TableCell>
                                    <TableCell>
                                        <Badge variant={req.status === 'Completed' ? 'default' : 'secondary'}>{req.status}</Badge>
                                    </TableCell>
                                    <TableCell>{req.requestedBy}</TableCell>
                                    <TableCell>{req.date}</TableCell>
                                    <TableCell className="text-right">
                                        {req.status === 'Pending' && <Button size="sm">Process Request</Button>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Detailed Audit Trails Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Detailed Audit Trails</CardTitle>
                    <CardDescription>
                        An immutable log of all significant actions taken within your organization.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Event</TableHead>
                                <TableHead>Performed By</TableHead>
                                <TableHead>IP Address</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {detailedAuditTrail.map((log, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{log.event}</TableCell>
                                    <TableCell>{log.user}</TableCell>
                                    <TableCell className="font-mono text-xs">{log.ip}</TableCell>
                                    <TableCell>{log.date}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
