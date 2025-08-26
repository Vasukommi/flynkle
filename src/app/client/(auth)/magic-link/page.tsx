'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

function MagicLinkConsumer() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setTokens, isAuthenticated } = useAuthStore();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('An unknown error occurred.');
    const [isNewUser, setIsNewUser] = useState<boolean | null>(null);

    // This effect runs only once to consume the token
    useEffect(() => {
        const consumeToken = async () => {
            const token = searchParams.get('token');

            if (!token) {
                setErrorMessage('No token provided. Please try logging in again.');
                setStatus('error');
                return;
            }

            try {
                const response = await apiClient.get(`/auth/magic-link/consume?token=${token}`);
                const { access_token, refresh_token, is_new_user } = response;

                if (!access_token || !refresh_token) {
                    throw new Error('Invalid response from server.');
                }

                // Set the new user status and then set the tokens.
                // This will trigger the second useEffect.
                setIsNewUser(is_new_user);
                setTokens(access_token, refresh_token);

            } catch (err: any) {
                setErrorMessage(err.message || 'Invalid or expired token. Please request a new link.');
                setStatus('error');
            }
        };

        consumeToken();
    }, [searchParams, setTokens]);

    // This new effect runs ONLY when isAuthenticated becomes true.
    // This guarantees the redirect happens AFTER the auth state is saved.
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


// We wrap the component in Suspense because useSearchParams requires it.
export default function MagicLinkPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <MagicLinkConsumer />
        </Suspense>
    )
}
