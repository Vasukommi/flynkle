import { ApiEndpointCard, type ApiEndpoint } from "@/components/api-endpoint-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { API_BASE_URL } from "@/lib/config";

const statusEndpoint: ApiEndpoint = {
  method: "GET",
  path: "/",
  title: "Service status",
  summary: "Returns a simple greeting to verify the service is running.",
  responses: [
    {
      status: "200 OK",
      description: "Service is healthy",
      bodyExample: JSON.stringify(
        {
          message: "Hello from Profiteek!",
        },
        null,
        2
      ),
    },
  ],
};

const authEndpoints: ApiEndpoint[] = [
  {
    method: "POST",
    path: "/auth/magic-link/request",
    title: "Request a magic link",
    summary: "Initiates the passwordless flow by emailing a short-lived code to the user.",
    description: (
      <>
        <p>
          Submit an email address to have the API send a one-time authentication code. Optionally
          include a redirect URI so that the user can be returned to your app after verification.
        </p>
        <p>
          A <code>202 Accepted</code> response indicates the message was queued—use it for both login
          and signup flows.
        </p>
      </>
    ),
    request: {
      description: "JSON payload for the email that should receive the sign-in link.",
      bodyExample: JSON.stringify(
        {
          email: "jane.doe@company.com",
          redirectUri: "https://app.profiteek.com/auth/callback",
        },
        null,
        2
      ),
    },
    responses: [
      {
        status: "202 Accepted",
        description: "Magic link request accepted",
        bodyExample: JSON.stringify(
          {
            message: "Magic link requested. Check your email for the sign-in link.",
            expiresAt: "2024-05-01T12:00:00.000Z",
          },
          null,
          2
        ),
      },
      {
        status: "400 Bad Request",
        description: "The provided email or redirect URI is invalid",
      },
      {
        status: "429 Too Many Requests",
        description: "Rate limit exceeded for requesting magic links",
      },
    ],
    notes: [
      <>
        The <code>redirectUri</code> must be an absolute URL if provided. Omit it to use the default
        post-auth redirect configured on the backend.
      </>,
      <>Multiple requests for the same address are throttled with a 429 response.</>,
    ],
  },
  {
    method: "POST",
    path: "/auth/magic-link/verify",
    title: "Verify a magic link",
    summary: "Completes the passwordless flow by exchanging the emailed code for a session token.",
    description: (
      <>
        <p>
          After the user clicks the link in their inbox, collect the emailed code alongside the email
          address that initiated the flow and submit both to this endpoint.
        </p>
        <p>
          A successful verification returns a bearer token and its TTL in seconds. Persist it and send
          it in the <code>Authorization</code> header when calling protected APIs.
        </p>
      </>
    ),
    request: {
      description: "Provide the original email and the token delivered via email.",
      bodyExample: JSON.stringify(
        {
          email: "jane.doe@company.com",
          token: "012345",
        },
        null,
        2
      ),
    },
    responses: [
      {
        status: "200 OK",
        description: "Magic link successfully verified",
        bodyExample: JSON.stringify(
          {
            accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            expiresIn: 3600,
          },
          null,
          2
        ),
      },
      {
        status: "400 Bad Request",
        description: "The provided email or code is invalid",
      },
      {
        status: "401 Unauthorized",
        description: "The magic link is invalid or has expired",
      },
      {
        status: "429 Too Many Requests",
        description: "Rate limit exceeded for verifying magic links",
      },
    ],
    notes: [
      <>Tokens are single-use. Re-running a verification with the same code returns 401.</>,
      <>Ensure the email matches the address used when the link was requested.</>,
    ],
  },
  {
    method: "POST",
    path: "/auth/google",
    title: "Authenticate with Google",
    summary: "Trades a Google ID token for a Profiteek session token.",
    description: (
      <>
        <p>
          Use this endpoint when the client already completed the Google OAuth flow and obtained an ID
          token. Submit that credential to sign the user into Profiteek.
        </p>
        <p>
          The response mirrors the magic-link verification response and should be stored the same way.
        </p>
      </>
    ),
    request: {
      description: "Send the Google-issued ID token exactly as returned by Google.",
      bodyExample: JSON.stringify(
        {
          idToken: "eyJhbGciOiJSUzI1NiIsImtpZCI6IjEyMzQ1NiJ9...",
        },
        null,
        2
      ),
    },
    responses: [
      {
        status: "200 OK",
        description: "Authentication succeeded",
        bodyExample: JSON.stringify(
          {
            accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            expiresIn: 3600,
          },
          null,
          2
        ),
      },
      {
        status: "400 Bad Request",
        description: "The provided Google credential is invalid",
      },
      {
        status: "401 Unauthorized",
        description: "Google rejected the credential",
      },
      {
        status: "429 Too Many Requests",
        description: "Rate limit exceeded for Google authentication attempts",
      },
    ],
    notes: [
      <>Ensure your Google client ID is whitelisted on the Profiteek backend.</>,
      <>Rejected Google credentials surface as 401 responses from this endpoint.</>,
    ],
  },
];

const passwordlessEndpoints = authEndpoints.slice(0, 2);
const googleEndpoint = authEndpoints[2];

export default function AuthDocsPage() {
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-start p-6 md:p-10">
      <div className="w-full max-w-5xl space-y-8">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Profiteek API</p>
          <h1 className="text-3xl font-semibold tracking-tight">Authentication endpoints</h1>
          <p className="text-muted-foreground text-base">
            Reference documentation for the passwordless magic-link and Google sign-in flows served by
            the Profiteek backend.
          </p>
        </div>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
            <CardDescription className="text-base">
              Configure your client with the API base URL and include bearer tokens on authenticated
              requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <dl className="grid gap-2 md:grid-cols-2">
              <div>
                <dt className="font-medium text-foreground">Base URL</dt>
                <dd className="font-mono text-xs text-muted-foreground/80">
                  {API_BASE_URL}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Authentication header</dt>
                <dd>
                  <code>Authorization: Bearer &lt;accessToken&gt;</code>
                </dd>
              </div>
            </dl>
            <p>
              Start by pinging the status endpoint below to ensure the service is reachable before
              executing authentication flows.
            </p>
          </CardContent>
        </Card>

        <section className="space-y-4">
          <ApiEndpointCard endpoint={statusEndpoint} />
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Passwordless magic links</h2>
          <p className="text-muted-foreground text-sm">
            The passwordless flow consists of requesting a link and later verifying the token included in
            the email. Both endpoints enforce rate limits to protect against abuse.
          </p>
          {passwordlessEndpoints.map((endpoint) => (
            <ApiEndpointCard key={endpoint.path} endpoint={endpoint} />
          ))}
        </section>

        <section className="space-y-4 pb-10">
          <h2 className="text-2xl font-semibold tracking-tight">Federated sign-in</h2>
          <p className="text-muted-foreground text-sm">
            Use Google ID tokens issued on the client to sign users into Profiteek without additional
            passwords.
          </p>
          {googleEndpoint ? (
            <ApiEndpointCard endpoint={googleEndpoint} />
          ) : null}
        </section>
      </div>
    </div>
  );
}
