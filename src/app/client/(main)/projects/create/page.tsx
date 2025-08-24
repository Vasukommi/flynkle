'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Text, Image, Video, Mic, BoxSelect, Upload, Link2, Target, Shield, AlertTriangle, DollarSign, Clock, Banknote } from 'lucide-react';

// --- Step 1 Component ---
const Step1Basics = () => (
    <div className="space-y-6">
        <div>
            <Label htmlFor="title">Project Title</Label>
            <Input id="title" placeholder="e.g., Q4 Model Safety Evaluation" />
        </div>
        <div>
            <Label>Model Type</Label>
            <RadioGroup defaultValue="text" className="grid grid-cols-2 gap-4 pt-2 md:grid-cols-3">
                {[
                    { value: 'text', label: 'Text', icon: <Text className="h-5 w-5" /> },
                    { value: 'image', label: 'Image', icon: <Image className="h-5 w-5" /> },
                    { value: 'video', label: 'Video', icon: <Video className="h-5 w-5" /> },
                    { value: 'voice', label: 'Voice', icon: <Mic className="h-5 w-5" /> },
                    { value: 'multimodal', label: 'Multimodal', icon: <BoxSelect className="h-5 w-5" /> },
                ].map((item) => (
                    <div key={item.value}>
                        <RadioGroupItem value={item.value} id={`type-${item.value}`} className="sr-only" />
                        <Label
                            htmlFor={`type-${item.value}`}
                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                        >
                            {item.icon}
                            {item.label}
                        </Label>
                    </div>
                ))}
            </RadioGroup>
        </div>
        <div>
            <Label htmlFor="countries">Target Countries (optional)</Label>
            <Input id="countries" placeholder="e.g., USA, Canada, UK" />
            <p className="text-xs text-muted-foreground mt-1">Comma-separated list of countries.</p>
        </div>
    </div>
);

// --- Step 2 Component ---
const Step2Mode = () => (
    <div className="space-y-6">
        <div>
            <Label>Project Mode</Label>
            <p className="text-sm text-muted-foreground">How will you provide prompts and model answers for evaluation?</p>
            <RadioGroup defaultValue="upload" className="grid grid-cols-1 gap-4 pt-4 md:grid-cols-2">
                <div>
                    <RadioGroupItem value="upload" id="mode-upload" className="sr-only" />
                    <Label
                        htmlFor="mode-upload"
                        className="flex flex-col items-start rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                    >
                        <div className="flex items-center gap-4 mb-2">
                            <Upload className="h-6 w-6" />
                            <span className="font-bold text-lg">Upload Data</span>
                        </div>
                        <span className="text-sm text-muted-foreground">Upload a CSV or JSON file containing your prompts and the corresponding model outputs.</span>
                    </Label>
                </div>
                <div>
                    <RadioGroupItem value="api" id="mode-api" className="sr-only" />
                    <Label
                        htmlFor="mode-api"
                        className="flex flex-col items-start rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                    >
                        <div className="flex items-center gap-4 mb-2">
                            <Link2 className="h-6 w-6" />
                            <span className="font-bold text-lg">Connect API</span>
                        </div>
                        <span className="text-sm text-muted-foreground">Provide an API endpoint. Our platform will send prompts and record your model's live responses.</span>
                    </Label>
                </div>
            </RadioGroup>
        </div>
    </div>
);

// --- Step 3 Component ---
const Step3Rubric = () => (
    <div className="space-y-6">
        <div>
            <Label>Evaluation Rubric</Label>
            <p className="text-sm text-muted-foreground">Start with a template and customize the scoring weights.</p>
            <RadioGroup defaultValue="accuracy" className="grid grid-cols-1 gap-4 pt-4 md:grid-cols-3">
                {[
                    { value: 'accuracy', label: 'Accuracy', icon: <Target className="h-5 w-5" /> },
                    { value: 'safety', label: 'Safety', icon: <Shield className="h-5 w-5" /> },
                    { value: 'hallucination', label: 'Hallucination', icon: <AlertTriangle className="h-5 w-5" /> },
                ].map((item) => (
                    <div key={item.value}>
                        <RadioGroupItem value={item.value} id={`rubric-${item.value}`} className="sr-only" />
                        <Label
                            htmlFor={`rubric-${item.value}`}
                            className="flex items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                        >
                            {item.icon}
                            {item.label}
                        </Label>
                    </div>
                ))}
            </RadioGroup>
        </div>
        <div className="space-y-4 pt-4">
            <Label>Customize Weights</Label>
            <div className="space-y-6">
                <div className="grid gap-2">
                    <div className="flex justify-between">
                        <Label htmlFor="weight-clarity">Clarity</Label>
                        <span className="text-sm text-muted-foreground">50%</span>
                    </div>
                    <Slider id="weight-clarity" defaultValue={[50]} max={100} step={10} />
                </div>
                <div className="grid gap-2">
                    <div className="flex justify-between">
                        <Label htmlFor="weight-relevance">Relevance</Label>
                        <span className="text-sm text-muted-foreground">30%</span>
                    </div>
                    <Slider id="weight-relevance" defaultValue={[30]} max={100} step={10} />
                </div>
                <div className="grid gap-2">
                    <div className="flex justify-between">
                        <Label htmlFor="weight-factuality">Factuality</Label>
                        <span className="text-sm text-muted-foreground">20%</span>
                    </div>
                    <Slider id="weight-factuality" defaultValue={[20]} max={100} step={10} />
                </div>
            </div>
        </div>
    </div>
);

// --- Step 4 Component ---
const Step4QAGates = () => (
    <div className="space-y-6">
        <div>
            <Label>Quality Assurance Gates</Label>
            <p className="text-sm text-muted-foreground">Configure additional checks to ensure high-quality feedback.</p>
        </div>
        <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="dual-rating" className="font-semibold">Dual Rating</Label>
                    <p className="text-sm text-muted-foreground">
                        Require a second expert to rate each task for calibration.
                    </p>
                </div>
                <Switch id="dual-rating" />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="peer-review" className="font-semibold">Peer Review</Label>
                    <p className="text-sm text-muted-foreground">
                        Allow experts to review and flag each other's work.
                    </p>
                </div>
                <Switch id="peer-review" defaultChecked />
            </div>
            <div className="p-4 border rounded-lg">
                <div className="flex justify-between">
                    <Label htmlFor="gold-tasks">Gold Task Percentage</Label>
                    <span className="text-sm font-semibold">10%</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                    Insert pre-answered "gold tasks" to test expert accuracy.
                </p>
                <Slider id="gold-tasks" defaultValue={[10]} max={50} step={5} />
            </div>
        </div>
    </div>
);

// --- Step 5 Component ---
const Step5Budget = () => (
    <div className="space-y-6">
        <div>
            <Label>Budget & Payouts</Label>
            <p className="text-sm text-muted-foreground">Set payment rates and weekly limits for experts on this project.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
                <Label htmlFor="hourly-rate">Hourly Rate (USD)</Label>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="hourly-rate" type="number" placeholder="25.00" className="pl-10" />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="hours-week">Hours per Week</Label>
                <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="hours-week" type="number" placeholder="10" className="pl-10" />
                </div>
            </div>
        </div>
        <div className="space-y-4 pt-4">
            <Label>Payout Rails</Label>
            <p className="text-sm text-muted-foreground">Select the preferred payout method for experts on this project.</p>
            <RadioGroup defaultValue="stripe" className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
                {[
                    { value: 'stripe', label: 'Stripe' },
                    { value: 'paypal', label: 'PayPal' },
                    { value: 'payoneer', label: 'Payoneer' },
                ].map((item) => (
                    <div key={item.value}>
                        <RadioGroupItem value={item.value} id={`payout-${item.value}`} className="sr-only" />
                        <Label
                            htmlFor={`payout-${item.value}`}
                            className="flex items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                        >
                            <Banknote className="h-5 w-5" />
                            {item.label}
                        </Label>
                    </div>
                ))}
            </RadioGroup>
            <p className="text-xs text-muted-foreground">This is for informational purposes. Actual payouts are managed in your organization's billing settings.</p>
        </div>
    </div>
);


// --- Main Wizard Component ---
export default function CreateProjectWizard() {
    const [step, setStep] = useState(1);
    const totalSteps = 5;

    const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
    const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

    const renderStepContent = () => {
        switch (step) {
            case 1:
                return <Step1Basics />;
            case 2:
                return <Step2Mode />;
            case 3:
                return <Step3Rubric />;
            case 4:
                return <Step4QAGates />;
            case 5:
                return <Step5Budget />;
            default:
                return <Step1Basics />;
        }
    };

    return (
        <div className="container mx-auto py-8">
            <Card className="max-w-3xl mx-auto">
                <CardHeader>
                    <CardTitle>Create a New Project (Step {step} of {totalSteps})</CardTitle>
                    <CardDescription>
                        Follow these steps to configure your new evaluation project.
                    </CardDescription>
                </CardHeader>
                <CardContent className="min-h-[350px]">
                    {renderStepContent()}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={prevStep} disabled={step === 1}>
                        Back
                    </Button>
                    {step === totalSteps ? (
                        <Button onClick={() => console.log('Finish wizard')}>Finish</Button>
                    ) : (
                        <Button onClick={nextStep}>Next</Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
