'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { ShieldCheck, QrCode, MessageSquareText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MfaSetupPage() {
    const router = useRouter();

    const handleSelectMethod = (method: 'totp' | 'sms') => {
        console.log(`User selected MFA method: ${method}`);
        // In a real app, this would navigate to the specific setup flow for that method
        // For now, we'll just log it and proceed
        router.push('/client/dashboard');
    };

    const handleSkip = () => {
        console.log('User skipped MFA setup');
        router.push('/client/dashboard');
    };

    return (
        <Card className="mx-auto max-w-md w-full">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                    <ShieldCheck className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl mt-4">Secure Your Account</CardTitle>
                <CardDescription>
                    Multi-Factor Authentication (MFA) adds an extra layer of security. We highly recommend enabling it.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <button
                    onClick={() => handleSelectMethod('totp')}
                    className="w-full text-left p-4 border rounded-lg hover:bg-accent transition-colors flex items-center"
                >
                    <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md mr-4">
                        <QrCode className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-semibold">Authenticator App</p>
                        <p className="text-sm text-muted-foreground">Use an app like Google Authenticator.</p>
                    </div>
                </button>

                <button
                    onClick={() => handleSelectMethod('sms')}
                    className="w-full text-left p-4 border rounded-lg hover:bg-accent transition-colors flex items-center"
                >
                    <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md mr-4">
                        <MessageSquareText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-semibold">SMS Message</p>
                        <p className="text-sm text-muted-foreground">Receive a code via text message.</p>
                    </div>
                </button>

                <div className="pt-4">
                    <Button onClick={handleSkip} variant="link" className="w-full">
                        Skip for now
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
