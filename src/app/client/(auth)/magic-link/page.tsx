'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface AuthResponse {
    access_token: string;
    refresh_token: string;
    is_new_user: boolean;
}

interface MeResponse {
    id: string;
    email: string;
    full_name: string;
}

function MagicLinkConsumer() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setTokens, setUser, isAuthenticated } = useAuthStore();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('An unknown error occurred.');
    const [isNewUser, setIsNewUser] = useState<boolean | null>(null);

    // This effect runs only once to consume the token and fetch user data
    useEffect(() => {
        const consumeTokenAndFetchUser = async () => {
            const token = searchParams.get('token');
            if (!token) {
                setErrorMessage('No token provided. Please try logging in again.');
                setStatus('error');
                return;
            }

            try {
                // Step 1: Consume the token to get auth credentials
                const authResponse = await apiClient.get<AuthResponse>(`/auth/magic-link/consume?token=${token}`);
                const { access_token, refresh_token, is_new_user } = authResponse;
                if (!access_token || !refresh_token) {
                    throw new Error('Invalid response from server.');
                }

                // Step 2: Set the tokens in the store. This makes the next API call authenticated.
                setTokens(access_token, refresh_token);

                // Step 3: Now that we are authenticated, fetch the user's profile
                const meResponse = await apiClient.get<MeResponse>('/me');
                setUser({
                    id: meResponse.id,
                    email: meResponse.email,
                    fullName: meResponse.full_name,
                });

                // Step 4: Set the new user flag to trigger the redirect
                setIsNewUser(is_new_user);

            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : 'Invalid or expired token. Please request a new link.';
                setErrorMessage(message);
                setStatus('error');
            }
        };

        consumeTokenAndFetchUser();
    }, [searchParams, setTokens, setUser]);

    // This effect redirects the user once they are authenticated and we know if they are new
    useEffect(() => {
        if (isAuthenticated && isNewUser !== null) {
            setStatus('success');
            if (isNewUser) {
                router.push('/client/complete-profile');
            } else {
                router.push('/client/dashboard');
            }
        }
    }, [isAuthenticated, isNewUser, router]);

    return (
        <Card className="mx-auto max-w-sm w-full text-center">
            <CardHeader>
                {status === 'loading' && <h2 className="text-xl font-semibold">Verifying...</h2>}
                {status === 'error' && <h2 className="text-xl font-semibold text-destructive">Authentication Failed</h2>}
                {status === 'success' && <h2 className="text-xl font-semibold">Success! Redirecting...</h2>}
            </CardHeader>
            <CardContent>
                {/* UI for different states... */}
                 {status === 'loading' && (
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-muted-foreground">Please wait while we securely log you in.</p>
                    </div>
                )}
                {status === 'error' && (
                    <div className="flex flex-col items-center gap-4">
                        <AlertCircle className="h-12 w-12 text-destructive" />
                        <p className="text-muted-foreground">{errorMessage}</p>
                    </div>
                )}
                {status === 'success' && (
                     <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-muted-foreground">Taking you to your destination...</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function MagicLinkPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <MagicLinkConsumer />
        </Suspense>
    )
}
