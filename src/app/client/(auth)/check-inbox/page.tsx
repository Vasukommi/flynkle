import Link from 'next/link';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { MailCheck } from 'lucide-react';

export default function CheckInboxPage() {
    return (
        <Card className="mx-auto max-w-sm w-full text-center">
            <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full">
                    <MailCheck className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl mt-4">Check your inbox</CardTitle>
                <CardDescription>
                    We have sent a magic link to your email address. Please click the link to sign in or complete your registration.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                    Didn&apos;t receive the email?{' '}
                    <Link
                        href="#" // This would trigger a resend function
                        className="underline font-medium text-primary"
                    >
                        Resend
                    </Link>
                </p>
            </CardContent>
        </Card>
    );
}
