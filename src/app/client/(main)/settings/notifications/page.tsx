'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

// A simple component for the Slack icon
const SlackIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 122.8 122.8" {...props}><path fill="#e01e5a" d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9z" /><path fill="#e01e5a" d="M32.1 77.6c7.1 0 12.9-5.8 12.9-12.9s-5.8-12.9-12.9-12.9S19.2 58.8 19.2 64.7v25.8h12.9V77.6z" /><path fill="#36c5f0" d="M45.2 25.8c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H45.2V25.8z" /><path fill="#36c5f0" d="M45.2 32.1c0 7.1 5.8 12.9 12.9 12.9s12.9-5.8 12.9-12.9S65.2 19.2 58.1 19.2H32.3v12.9H45.2z" /><path fill="#2eb67d" d="M97 45.2c0 7.1 5.8 12.9 12.9 12.9s12.9-5.8 12.9-12.9-5.8-12.9-12.9-12.9H97v12.9z" /><path fill="#2eb67d" d="M90.7 45.2c-7.1 0-12.9 5.8-12.9 12.9s5.8 12.9 12.9 12.9 12.9-5.8 12.9-12.9V19.4H90.7v25.8z" /><path fill="#ecb22e" d="M77.6 97c0-7.1-5.8-12.9-12.9-12.9s-12.9 5.8-12.9 12.9 5.8 12.9 12.9 12.9h25.8V97H77.6z" /><path fill="#ecb22e" d="M77.6 90.7c0-7.1-5.8-12.9-12.9-12.9s-12.9 5.8-12.9 12.9 5.8 12.9 12.9 12.9h25.8v-12.9H77.6z" /></svg>
);


export default function NotificationsPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Notifications
                </h2>
                <p className="text-muted-foreground">
                    Manage how you receive alerts and updates from the platform.
                </p>
            </div>

            {/* Slack Integration Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Integrations</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                            <SlackIcon className="h-8 w-8" />
                            <div>
                                <p className="font-semibold">Slack</p>
                                <p className="text-sm text-muted-foreground">Receive project updates in your team's channels.</p>
                            </div>
                        </div>
                        <Button variant="outline">Connect to Slack</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Notification Settings Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>
                        Select which notifications you want to receive and where.
                    </CardDescription>
                </CardHeader>
                <CardContent className="divide-y">
                    {/* Project Updates */}
                    <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                            <h3 className="font-semibold">Project Updates</h3>
                            <p className="text-sm text-muted-foreground">
                                Alerts for when projects are completed or require attention.
                            </p>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="project-run-complete">Project run complete</Label>
                                <div className="flex items-center gap-4">
                                    <Switch id="project-run-complete-email" defaultChecked />
                                    <Switch id="project-run-complete-slack" />
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="flags-spike">Spike in flagged content</Label>
                                <div className="flex items-center gap-4">
                                    <Switch id="flags-spike-email" defaultChecked />
                                    <Switch id="flags-spike-slack" defaultChecked />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Billing Alerts */}
                    <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                            <h3 className="font-semibold">Billing Alerts</h3>
                            <p className="text-sm text-muted-foreground">
                                Notifications about your account's billing and budget status.
                            </p>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="budget-hit">Project budget nearing limit</Label>
                                <div className="flex items-center gap-4">
                                    <Switch id="budget-hit-email" defaultChecked />
                                    <Switch id="budget-hit-slack" />
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardHeader className="pt-0">
                    <div className="flex justify-end items-center text-sm text-muted-foreground gap-6">
                        <span>Email</span>
                        <span>Slack</span>
                    </div>
                </CardHeader>
            </Card>
        </div>
    );
}
