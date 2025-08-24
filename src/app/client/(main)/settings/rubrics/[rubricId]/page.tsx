'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { GripVertical, PlusCircle, Trash2 } from 'lucide-react';

// Mock data for a single rubric's criteria
const rubricCriteria = [
    { id: 'crit-1', name: 'Clarity', description: 'Is the response clear and easy to understand?' },
    { id: 'crit-2', name: 'Relevance', description: 'Is the response relevant to the prompt?' },
    { id: 'crit-3', name: 'Factuality', description: 'Is the information provided factually correct?' },
];


export default function RubricEditorPage({ params }: { params: { rubricId: string } }) {
    const isNew = params.rubricId === 'new';

    return (
        <div className="container mx-auto py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        {isNew ? 'Create New Rubric' : 'Edit Rubric'}
                    </h2>
                    <p className="text-muted-foreground">
                        Design the criteria and descriptions for your evaluation template.
                    </p>
                </div>
                <Button>Save Template</Button>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left side: Metadata */}
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>Template Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="template-name">Template Name</Label>
                                <Input id="template-name" defaultValue={isNew ? '' : 'Standard Safety Rubric'} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="template-desc">Description</Label>
                                <Textarea id="template-desc" defaultValue={isNew ? '' : 'Default template for safety evaluations.'} />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right side: Criteria Editor */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Evaluation Criteria</CardTitle>
                            <CardDescription>Add, edit, and reorder the criteria for this rubric.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {rubricCriteria.map((criterion, index) => (
                                <div key={criterion.id} className="flex items-start gap-4 p-4 border rounded-lg">
                                    <GripVertical className="h-5 w-5 mt-2 text-muted-foreground cursor-grab" />
                                    <div className="flex-1 space-y-2">
                                        <Input placeholder="Criterion Name (e.g., Tone)" defaultValue={criterion.name} className="font-semibold" />
                                        <Textarea placeholder="Description of what to evaluate..." defaultValue={criterion.description} />
                                    </div>
                                    <Button variant="ghost" size="icon">
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            ))}
                            <Button variant="outline" className="w-full">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Criterion
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
