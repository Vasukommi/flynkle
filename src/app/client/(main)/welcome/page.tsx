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
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function WelcomeOnboardingPage() {
    const router = useRouter();

    const handleFinishSetup = () => {
        console.log('Finishing mini-onboarding...');
        router.push('/client/dashboard');
    };

    return (
        <div className="container mx-auto py-8 flex items-center justify-center">
            <Card className="max-w-2xl w-full">
                <CardHeader>
                    <CardTitle className="text-2xl">Welcome to the Platform!</CardTitle>
                    <CardDescription>
                        Let's get your organization set up in a few simple steps.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    {/* Step 1: Company Name & Data Region */}
                    <div className="space-y-4">
                        <h3 className="font-semibold">Organization Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="company-name">Company Name</Label>
                                <Input id="company-name" defaultValue="Acme Inc." />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="data-region">Data Region</Label>
                                <Select name="data-region" defaultValue="us">
                                    <SelectTrigger id="data-region">
                                        <SelectValue placeholder="Select region" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="us">United States</SelectItem>
                                        <SelectItem value="eu">European Union</SelectItem>
                                        <SelectItem value="in">India</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Step 2: Invite Teammates */}
                    <div className="space-y-4">
                        <h3 className="font-semibold">Invite Your Team (Optional)</h3>
                        <div className="space-y-2">
                            <Label htmlFor="teammate-email">Teammate's Email</Label>
                            <div className="flex gap-4">
                                <Input id="teammate-email" type="email" placeholder="teammate@company.com" className="flex-1" />
                                <Button variant="secondary">Add</Button>
                            </div>
                        </div>
                    </div>

                    {/* Finish Button */}
                    <div className="pt-4 text-right">
                        <Button onClick={handleFinishSetup}>
                            Finish Setup & Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
