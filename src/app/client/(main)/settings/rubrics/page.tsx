'use client';

import { Button } from '@/components/ui/button';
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
import { useRouter } from 'next/navigation';
import { PlusCircle, FileText } from 'lucide-react';

// Mock data for existing rubric templates
const rubricTemplates = [
    { id: 'template-1', name: 'Standard Safety Rubric', description: 'Default template for safety evaluations.', modality: 'Text' },
    { id: 'template-2', name: 'Image Quality Rubric', description: 'For projects evaluating image generation models.', modality: 'Image' },
    { id: 'template-3', name: 'Voice Tone Analysis', description: 'Custom rubric for voice model sentiment.', modality: 'Voice' },
];

export default function RubricsPage() {
    const router = useRouter();

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Rubric Templates
                    </h2>
                    <p className="text-muted-foreground">
                        Create and manage custom evaluation rubrics for your projects.
                    </p>
                </div>
                <Button onClick={() => router.push('/client/settings/rubrics/new')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Rubric
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Template Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Modality</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rubricTemplates.map((template) => (
                                <TableRow key={template.id}>
                                    <TableCell className="font-medium">{template.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{template.description}</TableCell>
                                    <TableCell><Badge variant="outline">{template.modality}</Badge></TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="link"
                                            size="sm"
                                            onClick={() => router.push(`/client/settings/rubrics/${template.id}`)}
                                        >
                                            Edit
                                        </Button>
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
