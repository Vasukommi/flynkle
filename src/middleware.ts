import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This function is the middleware
export function middleware(request: NextRequest) {
    // 1. Get the authentication token from the request's cookies
    const authCookie = request.cookies.get('flynkle-auth-storage');
    let isAuthenticated = false;

    if (authCookie) {
        // The cookie value is a stringified JSON, so we need to parse it
        const authData = JSON.parse(authCookie.value);
        isAuthenticated = authData?.state?.isAuthenticated || false;
    }

    // 2. Define which paths are considered "authentication" paths
    const authPaths = [
        '/client/login',
        '/client/register',
        '/client/check-inbox',
        '/client/magic-link',
    ];

    // 3. Get the path the user is trying to access
    const { pathname } = request.nextUrl;

    // 4. Implement the redirect logic

    // If the user is trying to access a protected page (not an auth page)
    // and they are NOT authenticated, redirect them to the login page.
    if (!authPaths.includes(pathname) && !isAuthenticated) {
        return NextResponse.redirect(new URL('/client/login', request.url));
    }

    // If the user IS authenticated and tries to access an auth page (like login),
    // redirect them to their dashboard.
    if (authPaths.includes(pathname) && isAuthenticated) {
        return NextResponse.redirect(new URL('/client/dashboard', request.url));
    }

    // 5. If none of the above conditions are met, let the user proceed
    return NextResponse.next();
}

// This config specifies which paths the middleware should run on.
// We want it to run on all pages under the /client/ route.
export const config = {
    matcher: '/client/:path*',
};
