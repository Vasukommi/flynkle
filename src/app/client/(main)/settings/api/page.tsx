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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Copy, PlusCircle, Trash2, Book, ExternalLink } from 'lucide-react';

// Mock data for the page
const webhooks = [
    { id: 'wh_1', url: 'https://api.acme.com/v1/webhook/results', status: 'Active' },
    { id: 'wh_2', url: 'https://staging.acme.com/webhook', status: 'Inactive' },
];

export default function ApiWebhooksPage() {

    const handleCopy = (text: string) => {
        // This is a simplified copy function. In a real app, you'd want to handle permissions and give user feedback.
        navigator.clipboard.writeText(text);
    };

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    API & Webhooks
                </h2>
                <p className="text-muted-foreground">
                    Manage your API keys and configure webhooks for real-time updates.
                </p>
            </div>

            {/* API Keys Card */}
            <Card>
                <CardHeader>
                    <CardTitle>API Keys</CardTitle>
                    <CardDescription>
                        Use these keys to authenticate your API requests.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Public Key</Label>
                        <div className="flex items-center gap-2">
                            <Input readOnly value="pk_live_xxxxxxxxxxxxxxxxxxxx1234" className="font-mono" />
                            <Button variant="outline" size="icon" onClick={() => handleCopy('pk_live_xxxxxxxxxxxxxxxxxxxx1234')}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Secret Key</Label>
                        <div className="flex items-center gap-2">
                            <Input readOnly value="sk_live_xxxxxxxxxxxxxxxxxxxx5678" className="font-mono" />
                            <Button variant="outline" size="icon" onClick={() => handleCopy('sk_live_xxxxxxxxxxxxxxxxxxxx5678')}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Webhooks Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Webhooks</CardTitle>
                    <CardDescription>
                        Receive real-time notifications to your own servers when events happen.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="flex items-end gap-4 mb-6">
                        <div className="flex-1">
                            <Label htmlFor="webhook-url">Endpoint URL</Label>
                            <Input id="webhook-url" placeholder="https://your-server.com/webhook" />
                        </div>
                        <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Endpoint</Button>
                    </form>
                    <Separator />
                    <Table className="mt-4">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Endpoint URL</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {webhooks.map((webhook) => (
                                <TableRow key={webhook.id}>
                                    <TableCell className="font-mono text-sm">{webhook.url}</TableCell>
                                    <TableCell>
                                        <Badge variant={webhook.status === 'Active' ? 'default' : 'outline'}>
                                            {webhook.status}
                                        </Badge>
                                    </TableCell>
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
            </Card>

            {/* API Documentation Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>API Documentation</CardTitle>
                            <CardDescription>
                                Explore our comprehensive API reference and guides.
                            </CardDescription>
                        </div>
                        <Button variant="outline" asChild>
                            <a href="/docs/api" target="_blank">
                                View Docs <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                        </Button>
                    </div>
                </CardHeader>
            </Card>
        </div>
    );
}
