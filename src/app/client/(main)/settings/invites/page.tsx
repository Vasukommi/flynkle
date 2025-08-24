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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { UserPlus } from 'lucide-react';

// Mock data for pending invites
const pendingInvites = [
    { email: 'teammate1@acme.com', role: 'Admin', status: 'Pending' },
    { email: 'teammate2@acme.com', role: 'Project Manager', status: 'Pending' },
    { email: 'viewer@acme.com', role: 'Viewer', status: 'Pending' },
];

export default function InvitesPage() {
    const handleInvite = (event: React.FormEvent) => {
        event.preventDefault();
        const form = event.target as HTMLFormElement;
        const email = (form.elements.namedItem('email') as HTMLInputElement).value;
        // The role value needs to be handled differently as it's a controlled component
        // In a real app with state management, you'd get the role from there.
        console.log(`Inviting ${email} to the team.`);
        // Add logic to send invitation
    };

    return (
        <div className="container mx-auto py-8 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Invite Teammates</CardTitle>
                    <CardDescription>
                        Add new members to your organization and assign them roles.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleInvite} className="flex items-end gap-4">
                        <div className="flex-1">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="teammate@company.com"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="role">Role</Label>
                            <Select name="role" defaultValue="viewer">
                                <SelectTrigger id="role" className="w-[180px]">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="manager">Project Manager</SelectItem>
                                    <SelectItem value="viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button type="submit">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Send Invite
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Separator />

            <Card>
                <CardHeader>
                    <CardTitle>Pending Invitations</CardTitle>
                    <CardDescription>
                        These team members have been invited but have not yet joined.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingInvites.map((invite) => (
                                <TableRow key={invite.email}>
                                    <TableCell className="font-medium">{invite.email}</TableCell>
                                    <TableCell>{invite.role}</TableCell>
                                    <TableCell>{invite.status}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="link" size="sm">Resend</Button>
                                        <Button variant="link" size="sm" className="text-destructive">
                                            Cancel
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
