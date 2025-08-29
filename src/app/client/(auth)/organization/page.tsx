'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building, UserPlus, ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiClient } from '@/lib/api';

export default function OrganizationPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // In a real application, you would fetch this based on the user's email domain.
    // We'll use a state variable to simulate the two scenarios.
    const [orgExists] = useState(false); // Change to `true` to see the "Join Org" view
    const [companyName] = useState('Acme Inc.'); // Example company name

    const handleJoinRequest = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await apiClient.post('/orgs/join', {});
            // On success, navigate to the next step
            router.push('/client/mfa-setup');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to send join request.';
            setError(message);
            setIsLoading(false);
        }
    };

    const handleCreateOrg = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsLoading(true);
        setError(null);
        const newOrgName = (event.target as HTMLFormElement).orgName.value;

        try {
            await apiClient.post('/orgs', { name: newOrgName });
            // On success, navigate to the next step
            router.push('/client/mfa-setup');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to create organization.';
            setError(message);
            setIsLoading(false);
        }
    };

    return (
        <>
            {orgExists ? (
                // Scenario 1: Organization already exists
                <Card className="mx-auto max-w-md w-full">
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                            <Building className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-2xl mt-4">Join {companyName}</CardTitle>
                            <CardDescription>
                            An organization with your company&apos;s email domain already exists. Request to join your team.
                            </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && <p className="text-sm text-destructive text-center mb-4">{error}</p>}
                        <Button onClick={handleJoinRequest} className="w-full" disabled={isLoading}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                            Request to Join
                        </Button>
                    </CardContent>
                    <CardFooter>
                        <p className="text-xs text-muted-foreground text-center w-full">
                            An administrator from {companyName} will need to approve your request.
                        </p>
                    </CardFooter>
                </Card>
            ) : (
                // Scenario 2: Create a new organization
                <Card className="mx-auto max-w-md w-full">
                    <CardHeader>
                        <CardTitle className="text-2xl">Create Your Organization</CardTitle>
                        <CardDescription>
                            You&apos;re the first one here! Set up your company&apos;s organization to get started.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateOrg} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="orgName">Organization Name</Label>
                                <Input
                                    id="orgName"
                                    name="orgName"
                                    placeholder="e.g., Acme Inc."
                                    defaultValue={companyName}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                            {error && <p className="text-sm text-destructive">{error}</p>}
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
                                Create and Continue
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}
        </>
    );
}
