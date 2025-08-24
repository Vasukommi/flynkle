'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertCircle, FileJson } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

// Mock data for the table preview
const previewData = [
    { prompt: 'What is the capital of France?', output: 'The capital of France is Paris.', metadata: '{"topic":"geography"}' },
    { prompt: 'Summarize the plot of Hamlet.', output: 'A young prince seeks revenge...', metadata: '{"topic":"literature"}' },
    { prompt: 'Who won the 1998 World Cup?', output: 'France won the 1998 World Cup.', metadata: '{"topic":"sports"}' },
];

export default function IngestDataPage({ params }: { params: { projectId: string } }) {
    const [progress, setProgress] = useState(10);
    const [status, setStatus] = useState<'processing' | 'validating' | 'success' | 'error'>('processing');

    useEffect(() => {
        if (status === 'processing' || status === 'validating') {
            const timer = setTimeout(() => {
                setProgress((prev) => {
                    if (prev >= 90) {
                        setStatus(status === 'processing' ? 'validating' : 'success');
                        return 100;
                    }
                    return prev + Math.random() * 20;
                });
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [progress, status]);

    const getStatusInfo = () => {
        switch (status) {
            case 'processing':
                return { text: 'Processing your file...', icon: <FileJson className="h-8 w-8" /> };
            case 'validating':
                return { text: 'Validating schema...', icon: <FileJson className="h-8 w-8" /> };
            case 'success':
                return { text: 'Validation Successful!', icon: <CheckCircle className="h-8 w-8 text-green-500" /> };
            case 'error':
                return { text: 'Validation Failed', icon: <AlertCircle className="h-8 w-8 text-destructive" /> };
        }
    };

    return (
        <div className="container mx-auto py-8">
            <Card className="max-w-4xl mx-auto">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                        {getStatusInfo().icon}
                    </div>
                    <CardTitle className="text-2xl mt-4">{getStatusInfo().text}</CardTitle>
                    <CardDescription>
                        Project ID: {params.projectId} | File: prompts_v1.csv
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {status !== 'success' && status !== 'error' && (
                        <Progress value={progress} className="w-full" />
                    )}

                    {status === 'success' && (
                        <div>
                            <h3 className="font-semibold mb-4">Data Preview (First 3 rows)</h3>
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>prompt <Badge variant="outline">Required</Badge></TableHead>
                                            <TableHead>output <Badge variant="outline">Required</Badge></TableHead>
                                            <TableHead>metadata <Badge variant="outline">Optional</Badge></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {previewData.map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell className="font-mono text-xs max-w-xs truncate">{row.prompt}</TableCell>
                                                <TableCell className="font-mono text-xs max-w-xs truncate">{row.output}</TableCell>
                                                <TableCell className="font-mono text-xs max-w-xs truncate">{row.metadata}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </CardContent>
                {status === 'success' && (
                    <CardFooter className="flex justify-end gap-4">
                        <Button variant="outline">Cancel</Button>
                        <Button>Confirm and Start Project</Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
