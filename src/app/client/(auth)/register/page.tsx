'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react'; // Import useState for loading state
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
import { ChromeIcon, KeyRound, Mail, Beaker, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api'; // Import our API client

// A simple component for the Microsoft icon
const MicrosoftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" {...props}>
        <path fill="#f25022" d="M1 1h9v9H1z" />
        <path fill="#00a4ef" d="M1 11h9v9H1z" />
        <path fill="#7fba00" d="M11 1h9v9h-9z" />
        <path fill="#ffb900" d="M11 11h9v9h-9z" />
    </svg>
);


export default function ClientRegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleEmailRegister = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsLoading(true);
        setError(null);

        const form = event.target as HTMLFormElement;
        const email = (form.elements.namedItem('email') as HTMLInputElement).value;

        try {
            // Call the backend API (same as login)
            await apiClient.post('/auth/magic-link', { email });
            // On success, navigate to the confirmation page
            router.push('/client/check-inbox');
        } catch (err: any) {
            setError(err.message || 'Failed to send magic link. Please try again.');
            setIsLoading(false);
        }
    };

    return (
        <Card className="mx-auto max-w-md w-full">
            <CardHeader className="text-center">
                <div className="lg:hidden flex justify-center items-center gap-2 mb-4">
                    <Beaker className="h-6 w-6" />
                    <span className="text-xl font-bold">Flynkle AI</span>
                </div>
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

                    <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
                    </div>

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
                                disabled={isLoading}
                            />
                        </div>
                        {error && <p className="text-sm text-destructive mt-2">{error}</p>}
                        <Button type="submit" className="w-full mt-4 bg-primary hover:bg-primary/90" disabled={isLoading}>
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Mail className="mr-2 h-4 w-4" />
                            )}
                            Sign Up with Email
                        </Button>
                    </form>
                </div>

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
