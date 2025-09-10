"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff, Loader2 } from "lucide-react"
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
import { OAUTH_APPLE_ENABLED, OAUTH_GOOGLE_ENABLED, OAUTH_MICROSOFT_ENABLED } from "@/lib/env"
import { API_BASE_URL } from "@/lib/config"
import { useRolesStore } from "@/store/roles-store"

// Roles now come from API via roles store

const formSchema = z
    .object({
        role: z.string().min(1, { message: "Please select a role." }),
        firstName: z.string().min(1, { message: "First name is required." }),
        lastName: z.string().min(1, { message: "Last name is required." }),
        email: z.string().email({ message: "Please enter a valid email." }),
        password: z
            .string()
            .min(8, { message: "Password must be at least 8 characters long." })
            .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
            .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
            .regex(/[0-9]/, { message: "Password must contain at least one number." }),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    })

export function SignupForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const router = useRouter()
    const { register: registerAction, isLoading } = useAuthStore()
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const enableApple = OAUTH_APPLE_ENABLED
    const enableGoogle = OAUTH_GOOGLE_ENABLED
    const enableMicrosoft = OAUTH_MICROSOFT_ENABLED
    const anyOauthEnabled = enableApple || enableGoogle || enableMicrosoft

    // Roles: fetched via store (keeps API calls out of component)
    const { roles, isLoading: rolesLoading, fetchRoles } = useRolesStore()

    useEffect(() => {
        if (!roles || roles.length === 0) {
            fetchRoles()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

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
            password: "",
            confirmPassword: "",
        },
        mode: "onChange",
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            await registerAction({
                role: values.role,
                first_name: values.firstName,
                last_name: values.lastName,
                email: values.email,
                password: values.password,
            });

            toast.success("Account created successfully!", {
                description: "Redirecting you to your feed...",
            });
            form.reset();

            router.replace("/feed");

        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Could not create your account. Please try again."
            toast.error("Registration Failed", { description: message });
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
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Input type={showPassword ? "text" : "password"} {...field} />
                                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3">
                                                            {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Input type={showConfirmPassword ? "text" : "password"} {...field} />
                                                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3">
                                                            {showConfirmPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={!form.formState.isValid || isLoading}
                                >
                                    {isLoading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Create account
                                </Button>
                                {anyOauthEnabled && (
                                    <>
                                        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                                            <span className="bg-card text-muted-foreground relative z-10 px-2">
                                                Or sign up with
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            {enableApple && (
                                                <Button variant="outline" type="button" className="w-full">
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" fill="currentColor" /></svg>
                                                    <span className="sr-only">Sign up with Apple</span>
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
