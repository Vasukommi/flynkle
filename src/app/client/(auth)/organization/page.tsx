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
import { Building, UserPlus, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function OrganizationPage() {
    const router = useRouter();

    // In a real application, you would fetch this based on the user's email domain.
    // We'll use a state variable to simulate the two scenarios.
    const [orgExists] = useState(false); // Change to `false` to see the "Create Org" view
    const [companyName] = useState('Acme Inc.'); // Example company name

    const handleJoinRequest = () => {
        console.log(`Requesting to join ${companyName}`);
        // Add logic to handle the join request
        router.push('/client/dashboard'); // Navigate to dashboard after request
    };

    const handleCreateOrg = (event: React.FormEvent) => {
        event.preventDefault();
        const newOrgName = (event.target as HTMLFormElement).orgName.value;
        console.log(`Creating new organization: ${newOrgName}`);
        // Add logic to create the organization
        router.push('/client/dashboard'); // Navigate to dashboard after creation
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
                            An organization with your company's email domain already exists. Request to join your team.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleJoinRequest} className="w-full">
                            Request to Join <UserPlus className="ml-2 h-4 w-4" />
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
                            You're the first one here! Set up your company's organization to get started.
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
                                    defaultValue={companyName} // Pre-fill based on email domain
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">
                                Create and Continue <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}
        </>
    );
}
