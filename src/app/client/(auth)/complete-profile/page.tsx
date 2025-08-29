'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store'; // Import the auth store
import { apiClient } from '@/lib/api';
import { Loader2 } from 'lucide-react';

const profileFormSchema = z.object({
    fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
    companyName: z.string().min(2, { message: 'Company name must be at least 2 characters.' }),
    email: z.string().email(),
    termsAccepted: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms.' }) }),
});

export default function CompleteProfilePage() {
    const router = useRouter();
    const { user } = useAuthStore(); // Get the user from the store
    const [error, setError] = useState<string | null>(null);

    const form = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            fullName: user.fullName || '',
            companyName: '',
            email: user.email || '', // Initialize with email from store
            termsAccepted: false,
        },
    });

    // This effect keeps the form's email value in sync with the store
    useEffect(() => {
        if (user.email) {
            form.setValue('email', user.email);
        }
    }, [user.email, form]);

    async function onSubmit(values: z.infer<typeof profileFormSchema>) {
        setError(null);
        try {
            await apiClient.patch('/me', { full_name: values.fullName });
            await apiClient.post('/legal/acceptances', { document: 'dpa-nda-v1' });
            // The company name will be used in the next step
            router.push(`/client/organization?companyName=${encodeURIComponent(values.companyName)}`);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
            setError(message);
        }
    }

    return (
        <Card className="mx-auto max-w-lg w-full">
            <CardHeader>
                <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
                <CardDescription>
                    Just a few more details to get your account set up.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Form fields... */}
                        <FormField control={form.control} name="fullName" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="companyName" render={({ field }) => (<FormItem><FormLabel>Company Name</FormLabel><FormControl><Input placeholder="Acme Inc." {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>Work Email</FormLabel><FormControl><Input {...field} disabled /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="termsAccepted" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>Accept terms and agreements</FormLabel><FormDescription>You agree to our{' '}<Link href="/terms" className="underline text-primary">NDA & Data Processing Addendum</Link>.</FormDescription><FormMessage /></div></FormItem>)} />

                        {error && <p className="text-sm text-destructive">{error}</p>}
                        <Button
                            type="submit"
                            className="w-full bg-save hover:bg-save/90"
                            disabled={form.formState.isSubmitting}
                        >
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save and Continue
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
