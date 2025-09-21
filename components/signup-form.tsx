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
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Could not start signup. Please try again."
            toast.error("Signup failed", { description: message })
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 shadow-lg">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <div className="flex flex-col gap-6 p-6 md:p-8">
                        {/* --- Header --- */}
                        <div className="flex flex-col items-center text-center">
                            <h1 className="text-2xl font-bold">Create an account</h1>
                            <p className="text-muted-foreground text-balance">
                                Choose your preferred sign-up method to continue.
                            </p>
                        </div>

                        {/* --- OAuth Buttons (Top) --- */}
                        {anyOauthEnabled && (
                            <div className="flex flex-col gap-3">
                                {enableOrcid && (
                                    <Button
                                        variant="outline"
                                        type="button"
                                        className="w-full"
                                        onClick={startOrcidOAuth}
                                    >
                                        <img src="https://orcid.org/assets/vectors/orcid.logo.svg" alt="ORCID logo" className="mr-2 h-12 w-12" />
                                        Continue with ORCID
                                    </Button>
                                )}
                                {enableMicrosoft && (
                                    <Button
                                        variant="outline"
                                        type="button"
                                        className="w-full"
                                        onClick={startMicrosoftOAuth}
                                    >
                                        <img src="https://www.vectorlogo.zone/logos/microsoft/microsoft-icon.svg" alt="Microsoft logo" className="mr-2 h-5 w-5" />
                                        Continue with Microsoft
                                    </Button>
                                )}
                                {enableGoogle && (
                                    <Button
                                        variant="outline"
                                        type="button"
                                        className="w-full"
                                        onClick={startGoogleOAuth}
                                    >
                                        <img src="https://www.vectorlogo.zone/logos/google/google-icon.svg" alt="Google logo" className="mr-2 h-4 w-4" />
                                        Continue with Google
                                    </Button>
                                )}
                            </div>
                        )}

                        {/* --- Divider --- */}
                        {anyOauthEnabled && (
                            <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                                <span className="bg-card text-muted-foreground relative z-10 px-2">
                                    Or with your email
                                </span>
                            </div>
                        )}

                        {/* --- Magic Link Form (Bottom) --- */}
                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="grid gap-4"
                            >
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
                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={!form.formState.isValid || isLoading}
                                >
                                    {isLoading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Send Signup Link
                                </Button>
                            </form>
                        </Form>

                        {/* --- Footer Link --- */}
                        <div className="text-center text-sm">
                            Already have an account?{" "}
                            <a href="/login" className="underline underline-offset-4">
                                Login
                            </a>
                        </div>
                    </div>

                    {/* --- Right Side Image --- */}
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