'use client';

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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { KeyRound, PlusCircle, Trash2, LogOut } from 'lucide-react';

// Mock data for the page
const apiKeys = [
    { name: 'Production Key', key: 'sk_live_...a1b2', created: '2023-10-26' },
    { name: 'Staging Key', key: 'sk_test_...c3d4', created: '2023-09-15' },
];

const activeSessions = [
    { device: 'Chrome on macOS', ip: '192.168.1.101', lastSeen: '2 minutes ago' },
    { device: 'iPhone App', ip: '10.0.0.5', lastSeen: '3 hours ago' },
];

const auditTrail = [
    { action: 'User invited', user: 'admin@acme.com', details: 'Invited new.user@acme.com as Viewer', date: '2023-10-27 10:00 AM' },
    { action: 'Project created', user: 'admin@acme.com', details: 'Created "Q4 Model Test"', date: '2023-10-27 09:45 AM' },
    { action: 'User login', user: 'admin@acme.com', details: 'Logged in from 192.168.1.101', date: '2023-10-27 09:30 AM' },
];

export default function SecurityPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* API Keys Section */}
            <Card>
                <CardHeader>
                    <CardTitle>API Keys</CardTitle>
                    <CardDescription>
                        Manage API keys for programmatic access to the platform.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Key</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {apiKeys.map((apiKey) => (
                                <TableRow key={apiKey.key}>
                                    <TableCell className="font-medium">{apiKey.name}</TableCell>
                                    <TableCell className="font-mono">{apiKey.key}</TableCell>
                                    <TableCell>{apiKey.created}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon">
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
                <CardContent>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Generate New Key
                    </Button>
                </CardContent>
            </Card>

            {/* IP Allowlist Section */}
            <Card>
                <CardHeader>
                    <CardTitle>IP Allowlist</CardTitle>
                    <CardDescription>
                        Restrict API access to a specific list of IP addresses.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="flex items-end gap-4">
                        <div className="flex-1">
                            <Label htmlFor="ip-address">IP Address</Label>
                            <Input id="ip-address" placeholder="e.g., 203.0.113.0" />
                        </div>
                        <Button>Add to Allowlist</Button>
                    </form>
                </CardContent>
            </Card>

            {/* SSO Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Single Sign-On (SSO)</CardTitle>
                    <CardDescription>
                        Integrate with your identity provider using SCIM or Okta.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between p-6 border rounded-lg">
                    <p className="text-sm">Enable SSO to manage team access through your provider.</p>
                    <Button variant="outline">Configure SSO</Button>
                </CardContent>
            </Card>

            {/* Session Management Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Active Sessions</CardTitle>
                    <CardDescription>
                        This is a list of devices that have logged into your account.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Device</TableHead>
                                <TableHead>IP Address</TableHead>
                                <TableHead>Last Seen</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {activeSessions.map((session, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{session.device}</TableCell>
                                    <TableCell>{session.ip}</TableCell>
                                    <TableCell>{session.lastSeen}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Log out
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Audit Trail Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Audit Trail</CardTitle>
                    <CardDescription>
                        A log of important events and changes within your organization.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Action</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {auditTrail.map((log, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{log.action}</TableCell>
                                    <TableCell>{log.user}</TableCell>
                                    <TableCell>{log.details}</TableCell>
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
