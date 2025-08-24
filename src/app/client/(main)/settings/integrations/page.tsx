'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// A simple component for the Slack icon
const SlackIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 122.8 122.8" {...props}><path fill="#e01e5a" d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9z" /><path fill="#e01e5a" d="M32.1 77.6c7.1 0 12.9-5.8 12.9-12.9s-5.8-12.9-12.9-12.9S19.2 58.8 19.2 64.7v25.8h12.9V77.6z" /><path fill="#36c5f0" d="M45.2 25.8c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H45.2V25.8z" /><path fill="#36c5f0" d="M45.2 32.1c0 7.1 5.8 12.9 12.9 12.9s12.9-5.8 12.9-12.9S65.2 19.2 58.1 19.2H32.3v12.9H45.2z" /><path fill="#2eb67d" d="M97 45.2c0 7.1 5.8 12.9 12.9 12.9s12.9-5.8 12.9-12.9-5.8-12.9-12.9-12.9H97v12.9z" /><path fill="#2eb67d" d="M90.7 45.2c-7.1 0-12.9 5.8-12.9 12.9s5.8 12.9 12.9 12.9 12.9-5.8 12.9-12.9V19.4H90.7v25.8z" /><path fill="#ecb22e" d="M77.6 97c0-7.1-5.8-12.9-12.9-12.9s-12.9 5.8-12.9 12.9 5.8 12.9 12.9 12.9h25.8V97H77.6z" /><path fill="#ecb22e" d="M77.6 90.7c0-7.1-5.8-12.9-12.9-12.9s-12.9 5.8-12.9 12.9 5.8 12.9 12.9 12.9h25.8v-12.9H77.6z" /></svg>
);
// A simple component for the Jira icon
const JiraIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}><path fill="#0052CC" d="M12.194 12.194a2.306 2.306 0 1 1-4.612 0 2.306 2.306 0 0 1 4.612 0Z" /><path fill="#0052CC" fillRule="evenodd" d="M12.194 21.806 2.388 12 12.194 2.194l4.612 4.612L12.194 12l4.612 4.612-4.612 5.194Z" clipRule="evenodd" /></svg>
);

const integrations = [
    { name: 'Slack', description: 'Send alerts to Slack channels.', icon: <SlackIcon className="h-8 w-8" />, connected: true },
    { name: 'Jira', description: 'Create tickets from flagged items.', icon: <JiraIcon className="h-8 w-8" />, connected: false },
    { name: 'Amazon S3', description: 'Export data to an S3 bucket.', icon: 'S3', connected: false },
    { name: 'Snowflake', description: 'Export results to Snowflake.', icon: '❄️', connected: false },
    { name: 'Datadog', description: 'Send metrics to Datadog.', icon: '📊', connected: true },
];

export default function IntegrationsPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Integrations
                </h2>
                <p className="text-muted-foreground">
                    Connect the platform to your other tools and services.
                </p>
            </div>

            {/* Integrations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {integrations.map((integration) => (
                    <Card key={integration.name}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="text-3xl">{integration.icon}</div>
                                <CardTitle>{integration.name}</CardTitle>
                            </div>
                            <Badge variant={integration.connected ? 'default' : 'outline'}>
                                {integration.connected ? 'Connected' : 'Not Connected'}
                            </Badge>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">{integration.description}</p>
                            <Button variant="outline" className="w-full">
                                {integration.connected ? 'Manage' : 'Connect'}
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
