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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, PlusCircle, Trash2, RefreshCw } from 'lucide-react';
import { Label } from '@radix-ui/react-label';
import { Input } from '@/components/ui/input';

// Mock data for the page
const prodKeys = [
    { id: 'pk_1', name: 'Default Production Key', prefix: 'sk_live_...', created: '2023-10-26', lastUsed: '2 hours ago' },
];
const sandboxKeys = [
    { id: 'sk_1', name: 'Default Sandbox Key', prefix: 'sk_test_...', created: '2023-09-15', lastUsed: '5 days ago' },
    { id: 'sk_2', name: 'New Feature Test Key', prefix: 'sk_test_...', created: '2023-11-20', lastUsed: 'Never' },
];

const ApiKeysTable = ({ keys }: { keys: typeof prodKeys }) => (
    <Table>
        <TableHeader>
            <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Key Prefix</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead className="text-right">Actions</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {keys.map((key) => (
                <TableRow key={key.id}>
                    <TableCell className="font-medium">{key.name}</TableCell>
                    <TableCell className="font-mono text-xs">{key.prefix}</TableCell>
                    <TableCell>{key.created}</TableCell>
                    <TableCell>{key.lastUsed}</TableCell>
                    <TableCell className="text-right space-x-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm"><RefreshCw className="mr-2 h-4 w-4" />Rotate Key</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Rotate API Key</DialogTitle>
                                    <DialogDescription>
                                        Your old key will be immediately invalidated. Make sure to update your applications with the new key.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-2">
                                    <Label>New Secret Key</Label>
                                    <div className="flex items-center gap-2">
                                        <Input readOnly value="sk_live_NEW-SECRET-KEY-HERE" className="font-mono" />
                                        <Button variant="outline" size="icon"><Copy className="h-4 w-4" /></Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">You will not be able to see this key again.</p>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">I have copied the key</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="icon">
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
);

export default function SecretsVaultPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Secrets Vault
                </h2>
                <p className="text-muted-foreground">
                    Manage API keys, environment secrets, and other credentials.
                </p>
            </div>

            <Tabs defaultValue="production">
                <div className="flex justify-between items-end">
                    <TabsList>
                        <TabsTrigger value="production">Production Keys</TabsTrigger>
                        <TabsTrigger value="sandbox">Sandbox Keys</TabsTrigger>
                    </TabsList>
                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Create New Key</Button>
                </div>

                <Card className="mt-4">
                    <TabsContent value="production" className="m-0">
                        <ApiKeysTable keys={prodKeys} />
                    </TabsContent>
                    <TabsContent value="sandbox" className="m-0">
                        <ApiKeysTable keys={sandboxKeys} />
                    </TabsContent>
                </Card>
            </Tabs>
        </div>
    );
}
