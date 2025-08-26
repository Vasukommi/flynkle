'use client'; // Add this directive to enable client-side interactivity

import Link from 'next/link';
import { useRouter } from 'next/navigation'; // Import the router
import { useState } from 'react';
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
import { ChromeIcon, KeyRound, Mail } from 'lucide-react';

// A simple component for the Microsoft icon (as lucide-react doesn't have it)
const MicrosoftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" {...props}>
        <path fill="#f25022" d="M1 1h9v9H1z" />
        <path fill="#00a4ef" d="M1 11h9v9H1z" />
        <path fill="#7fba00" d="M11 1h9v9h-9z" />
        <path fill="#ffb900" d="M11 11h9v9h-9z" />
    </svg>
);


export default function ClientRegisterPage() {
    const router = useRouter(); // Initialize the router
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    // Function to handle the form submission
    const handleEmailRegister = async (event: React.FormEvent) => {
        event.preventDefault(); // Prevent the default form submission
        setLoading(true);
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
            const res = await fetch(
                `${apiBase}/auth/magic-link`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                },
            );
            if (res.ok) {
                router.push('/client/check-inbox');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="mx-auto max-w-sm w-full">
            <CardHeader>
                <CardTitle className="text-2xl">Create a Client Account</CardTitle>
                <CardDescription>
                    Sign up with a provider or use your work email to get started.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4">
                    {/* SSO Provider Buttons */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <Button variant="outline">
                            <ChromeIcon className="mr-2 h-4 w-4" />
                            Google
                        </Button>
                        <Button variant="outline">
                            <MicrosoftIcon className="mr-2 h-4 w-4" />
                            Microsoft
                        </Button>
                        <Button variant="outline">
                            <KeyRound className="mr-2 h-4 w-4" />
                            SSO
                        </Button>
                    </div>

                    {/* Separator */}
                    <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    {/* Email Magic Link Form */}
                    <form onSubmit={handleEmailRegister}>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Work Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                        <Button type="submit" className="w-full mt-4" disabled={loading}>
                            {loading ? (
                                'Sending...'
                            ) : (
                                <>
                                    <Mail className="mr-2 h-4 w-4" /> Sign Up with Email
                                </>
                            )}
                        </Button>
                    </form>
                </div>

                {/* Link to Login Page */}
                <div className="mt-4 text-center text-sm">
                    Already have an account?{' '}
                    <Link href="/client/login" className="underline">
                        Log in
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
