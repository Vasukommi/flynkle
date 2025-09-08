import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This function will be called for every request that matches the config.
export function middleware(request: NextRequest) {
    // 1. Get the access token cookie from the request.
    const accessToken = request.cookies.get('access_token')?.value

    // 2. Define public and protected paths.
    const { pathname } = request.nextUrl
    const isPublicPath = pathname === '/login' || pathname === '/signup'

    // 3. Redirect logic

    // If the user is trying to access a public path but is already logged in,
    // redirect them to the main feed.
    if (isPublicPath && accessToken) {
        return NextResponse.redirect(new URL('/feed', request.url))
    }

    // If the user is trying to access a protected path and is NOT logged in,
    // redirect them to the login page.
    if (!isPublicPath && !accessToken) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // 4. If none of the above conditions are met, allow the request to proceed.
    return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}
