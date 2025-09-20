"use client"

import { useEffect } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store/auth-store"
import { OAUTH_GOOGLE_ENABLED, OAUTH_MICROSOFT_ENABLED, OAUTH_ORCID_ENABLED } from "@/lib/env"
import { API_BASE_URL } from "@/lib/config"
import { useRolesStore } from "@/store/roles-store"

// Roles now come from API via roles store

const formSchema = z.object({
    role: z.string().min(1, { message: "Please select a role." }),
    firstName: z.string().min(1, { message: "First name is required." }),
    lastName: z.string().min(1, { message: "Last name is required." }),
    email: z.string().email({ message: "Please enter a valid email." }),
})

export function SignupForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const { magicSignupStart: startSignup, isLoading } = useAuthStore()

    const enableOrcid = OAUTH_ORCID_ENABLED
    const enableGoogle = OAUTH_GOOGLE_ENABLED
    const enableMicrosoft = OAUTH_MICROSOFT_ENABLED
    const anyOauthEnabled = enableOrcid || enableGoogle || enableMicrosoft

    // Roles: fetched via store (keeps API calls out of component)
    const { roles, isLoading: rolesLoading, fetchRoles } = useRolesStore()

    useEffect(() => {
        if (!roles || roles.length === 0) {
            fetchRoles()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const startOrcidOAuth = () => {
        const returnTo = `${window.location.origin}/feed`
        const url = `${API_BASE_URL}/auth/oauth/orcid/start?return_to=${encodeURIComponent(returnTo)}&redirect_uri=${encodeURIComponent(returnTo)}`
        window.location.href = url
    }

    const startGoogleOAuth = () => {
        const returnTo = `${window.location.origin}/feed`
        const url = `${API_BASE_URL}/auth/oauth/google/start?return_to=${encodeURIComponent(returnTo)}&redirect_uri=${encodeURIComponent(returnTo)}`
        window.location.href = url
    }

    const startMicrosoftOAuth = () => {
        const returnTo = `${window.location.origin}/feed`
        const url = `${API_BASE_URL}/auth/oauth/microsoft/start?return_to=${encodeURIComponent(returnTo)}&redirect_uri=${encodeURIComponent(returnTo)}`
        window.location.href = url
    }

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            role: "",
            firstName: "",
            lastName: "",
            email: "",
        },
        mode: "onChange",
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            await startSignup({
                role_key: values.role,
                first_name: values.firstName,
                last_name: values.lastName,
                email: values.email,
            })

            toast.success("Confirm your email", {
                description: "We sent you a link to finish signup.",
            })
            form.reset()

            // Stay on page; user completes via email link
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Could not start signup. Please try again."
            toast.error("Signup failed", { description: message })
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 shadow-lg">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="p-6 md:p-8"
                        >
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-col items-center text-center">
                                    <h1 className="text-2xl font-bold">Create an account</h1>
                                    <p className="text-muted-foreground text-balance">
                                        Enter your details below to create your account
                                    </p>
                                </div>
                                <div className="grid gap-4">
                                    <FormField
                                        control={form.control}
                                        name="role"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>I am a</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder={rolesLoading ? "Loading roles..." : "Select your role"} />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {roles && roles.map(role => (
                                                            <SelectItem key={role.id} value={role.key}>
                                                                {role.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                        <FormField
                                            control={form.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>First Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Max" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Last Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Robinson" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="m@example.com"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    {/* Password fields removed for magic link signup */}
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={!form.formState.isValid || isLoading}
                                >
                                    {isLoading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Send signup link
                                </Button>
                                {anyOauthEnabled && (
                                    <>
                                        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                                            <span className="bg-card text-muted-foreground relative z-10 px-2">
                                                Or sign up with
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            {enableOrcid && (
                                                <Button
                                                    variant="outline"
                                                    type="button"
                                                    className="w-full"
                                                    onClick={startOrcidOAuth}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                                        <circle cx="12" cy="12" r="11" fill="currentColor" />
                                                        <circle cx="11.25" cy="5.25" r="1" fill="#fff" />
                                                        <rect x="10.5" y="7" width="1.5" height="10" rx="0.75" fill="#fff" />
                                                        <path
                                                            d="M13.5 7h3.5c2.33 0 4.25 1.9 4.25 4.25S19.33 15.5 17 15.5h-3.5V7Zm1.5 1.5v5.5H17c1.52 0 2.75-1.23 2.75-2.75S18.52 8.5 17 8.5h-2Z"
                                                            fill="#fff"
                                                        />
                                                    </svg>
                                                    <span className="sr-only">Sign up with ORCID</span>
                                                </Button>
                                            )}
                                            {enableGoogle && (
                                                <Button variant="outline" type="button" className="w-full" onClick={startGoogleOAuth}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="currentColor" /></svg>
                                                    <span className="sr-only">Sign up with Google</span>
                                                </Button>
                                            )}
                                            {enableMicrosoft && (
                                                <Button variant="outline" type="button" className="w-full" onClick={startMicrosoftOAuth}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                                        <rect x="3" y="3" width="8" height="8" rx="0.5" />
                                                        <rect x="13" y="3" width="8" height="8" rx="0.5" />
                                                        <rect x="3" y="13" width="8" height="8" rx="0.5" />
                                                        <rect x="13" y="13" width="8" height="8" rx="0.5" />
                                                    </svg>
                                                    <span className="sr-only">Sign up with Microsoft</span>
                                                </Button>
                                            )}
                                        </div>
                                    </>
                                )}
                                <div className="text-center text-sm">
                                    Already have an account?{" "}
                                    <a href="/login" className="underline underline-offset-4">
                                        Login
                                    </a>
                                </div>
                            </div>
                        </form>
                    </Form>
                    <div className="bg-muted relative hidden md:block">
                        <Image
                            src="https://images.unsplash.com/photo-1596524430615-b46475ddff6e?q=80&w=2070&auto=format&fit=crop"
                            alt="Signup background"
                            fill
                            sizes="(min-width: 768px) 50vw, 100vw"
                            className="absolute inset-0 object-cover dark:brightness-[0.3]"
                            priority
                        />
                    </div>
                </CardContent>
            </Card>
            <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                and <a href="#">Privacy Policy</a>.
            </div>
        </div>
    )
}
