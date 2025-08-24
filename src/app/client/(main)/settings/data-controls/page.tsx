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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

export default function DataControlsPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Data Controls
                </h2>
                <p className="text-muted-foreground">
                    Manage data retention, residency, and privacy settings for your organization.
                </p>
            </div>

            {/* Data Retention Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Retention Policy</CardTitle>
                    <CardDescription>
                        Automatically delete project data after a specified period to comply with your policies.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between p-6">
                    <p className="text-sm font-medium">Delete data after:</p>
                    <div className="flex items-center gap-4">
                        <Select defaultValue="90">
                            <SelectTrigger className="w-[180px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="30">30 days</SelectItem>
                                <SelectItem value="90">90 days</SelectItem>
                                <SelectItem value="180">180 days</SelectItem>
                                <SelectItem value="365">1 year</SelectItem>
                                <SelectItem value="never">Never</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button>Save Policy</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Data Residency Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Residency</CardTitle>
                    <CardDescription>
                        Enforce the geographic region where your data is stored and processed.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between p-6">
                    <div>
                        <Label htmlFor="region-pinning" className="font-semibold">Region Pinning</Label>
                        <p className="text-sm text-muted-foreground">
                            Once set, this cannot be changed without contacting support.
                        </p>
                    </div>
                    <Select name="data-region" defaultValue="us" disabled>
                        <SelectTrigger id="data-region" className="w-[180px]">
                            <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="us">United States</SelectItem>
                            <SelectItem value="eu">European Union</SelectItem>
                            <SelectItem value="in">India</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {/* PII Redaction Card */}
            <Card>
                <CardHeader>
                    <CardTitle>PII Redaction</CardTitle>
                    <CardDescription>
                        Manage how Personally Identifiable Information is handled in your datasets.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="pii-redaction" className="font-semibold">Enable Automatic PII Redaction</Label>
                            <p className="text-sm text-muted-foreground">
                                Automatically find and redact common PII like names, emails, and phone numbers.
                            </p>
                        </div>
                        <Switch id="pii-redaction" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="pii-preview" className="font-semibold">Redaction Preview</Label>
                            <p className="text-sm text-muted-foreground">
                                Require manual approval of redactions before finalizing datasets.
                            </p>
                        </div>
                        <Switch id="pii-preview" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
