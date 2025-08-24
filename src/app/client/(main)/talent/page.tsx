'use client';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

// Mock data for the talent pool
const talentPool = [
    { id: 'EXPERT-A7B3', status: 'Online', availability: '20 hrs/week', qualityScore: '99.1%', project: 'Q4 Safety Test' },
    { id: 'EXPERT-C4D9', status: 'Online', availability: '15 hrs/week', qualityScore: '98.5%', project: 'Fact Check Project' },
    { id: 'EXPERT-E8F1', status: 'Offline', availability: '25 hrs/week', qualityScore: '97.9%', project: 'Q4 Safety Test' },
    { id: 'EXPERT-G2H5', status: 'Online', availability: '10 hrs/week', qualityScore: '99.5%', project: 'Image Quality Eval' },
    { id: 'EXPERT-I6J0', status: 'Offline', availability: '30 hrs/week', qualityScore: '98.8%', project: 'Fact Check Project' },
];

export default function TalentVisibilityPage() {
    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight">
                    Talent Visibility
                </h2>
                <p className="text-muted-foreground">
                    A read-only overview of the anonymized expert pool assigned to your projects.
                </p>
            </div>

            {/* Talent Pool Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Expert ID</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Availability</TableHead>
                                <TableHead>Quality Score</TableHead>
                                <TableHead>Assigned Project</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {talentPool.map((expert) => (
                                <TableRow key={expert.id}>
                                    <TableCell className="font-medium">{expert.id}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2 w-2 rounded-full ${expert.status === 'Online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                                            {expert.status}
                                        </div>
                                    </TableCell>
                                    <TableCell>{expert.availability}</TableCell>
                                    <TableCell className="font-semibold">{expert.qualityScore}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{expert.project}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
