'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';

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

// 1. Define the validation schema with Zod
const profileFormSchema = z.object({
    fullName: z.string().min(2, {
        message: 'Full name must be at least 2 characters.',
    }),
    companyName: z.string().min(2, {
        message: 'Company name must be at least 2 characters.',
    }),
    email: z.string().email(),
    termsAccepted: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the terms and conditions.' }),
    }),
});

export default function CompleteProfilePage() {
    const router = useRouter();

    // 2. Define the form using React Hook Form
    const form = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            fullName: '',
            companyName: '',
            // In a real app, this email would be pulled from the magic link token
            email: 'new.user@company.com',
            termsAccepted: false,
        },
    });

    // 3. Define a submit handler
    function onSubmit(values: z.infer<typeof profileFormSchema>) {
        // This function will only be called if the form is valid.
        // Here, you would send the data to your backend API.
        console.log('Form submitted with valid data:', values);

        // For now, let's navigate to a placeholder for the next step
        router.push('/client/dashboard');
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
                        <FormField
                            control={form.control}
                            name="fullName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="John Doe" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="companyName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Company Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Acme Inc." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Work Email</FormLabel>
                                    <FormControl>
                                        {/* Email is disabled as it's verified via magic link */}
                                        <Input {...field} disabled />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="termsAccepted"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel>
                                            Accept terms and agreements
                                        </FormLabel>
                                        <FormDescription>
                                            You agree to our{' '}
                                            <Link href="/terms" className="underline text-primary">
                                                NDA & Data Processing Addendum
                                            </Link>
                                            .
                                        </FormDescription>
                                        <FormMessage />
                                    </div>
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full"
                            // The button is automatically handled by the form state.
                            // It won't submit if validation fails. We can add a disabled state for when it's submitting.
                            disabled={form.formState.isSubmitting}
                        >
                            Complete Profile
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
