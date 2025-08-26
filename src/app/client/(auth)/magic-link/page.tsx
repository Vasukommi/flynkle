'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';

export default function MagicLinkPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth, isAuthenticated, isNewUser } = useAuthStore((s) => ({
    setAuth: s.setAuth,
    isAuthenticated: s.isAuthenticated,
    isNewUser: s.isNewUser,
  }));

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) return;

    const consume = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
        const res = await fetch(
          `${apiBase}/auth/magic-link/consume?token=${token}`,
        );
        if (!res.ok) throw new Error('Invalid token');
        const data = await res.json();
        setAuth({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          isNewUser: data.is_new_user,
        });
      } catch (err) {
        router.replace('/client/login');
      }
    };

    consume();
  }, [searchParams, setAuth, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (isNewUser) router.replace('/client/complete-profile');
    else router.replace('/client/dashboard');
  }, [isAuthenticated, isNewUser, router]);

  return <p className="text-center">Verifying your magic link…</p>;
}

