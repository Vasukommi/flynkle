"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
    Loader2,
    Mail,
    Shield,
    Sparkles,
    Users,
    BookOpen,
    CheckCircle2,
    ArrowRight,
    Star,
    Zap,
    User,
    Award
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
    const [emailSent, setEmailSent] = useState(false)

    const enableOrcid = OAUTH_ORCID_ENABLED
    const enableGoogle = OAUTH_GOOGLE_ENABLED
    const enableMicrosoft = OAUTH_MICROSOFT_ENABLED
    const anyOauthEnabled = enableOrcid || enableGoogle || enableMicrosoft

    const { roles, isLoading: rolesLoading, fetchRoles } = useRolesStore()

    useEffect(() => {
        if (!roles || roles.length === 0) {
            fetchRoles()
        }
    }, [roles, fetchRoles])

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

            setEmailSent(true)
            toast.success("Account setup link sent!", {
                description: "Check your email to complete your registration",
            })
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Could not start signup"
            toast.error("Signup failed", { description: message })
        }
    }

    return (
        <div className={cn("w-screen h-screen fixed inset-0 overflow-hidden", className)} {...props}>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900" />

            <div className="absolute inset-0">
                <Image
                    src="https://images.unsplash.com/photo-1596524430615-b46475ddff6e?q=80&w=2070&auto=format&fit=crop"
                    alt="Research collaboration"
                    fill
                    className="object-cover opacity-10"
                    priority
                />
            </div>

            <div className="absolute top-6 left-6 z-20">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                        <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-white font-bold text-xl">Flynkle</span>
                        <span className="text-purple-200 text-sm">Research Platform</span>
                    </div>
                </div>
            </div>

            <div className="relative z-10 w-full h-full grid lg:grid-cols-2">
                <div className="lg:flex hidden flex-col justify-center items-start px-12 py-8 text-white relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-transparent" />

                    <div className="relative z-10 max-w-xl">
                        <div className="flex items-center gap-3 mb-8">
                            <Badge className="bg-white/15 text-white border-white/30 backdrop-blur-sm px-3 py-1">
                                <Users className="w-3 h-3 mr-1" />
                                Join 50k+ researchers
                            </Badge>
                            <Badge className="bg-white/15 text-white border-white/30 backdrop-blur-sm px-3 py-1">
                                <Award className="w-3 h-3 mr-1" />
                                Free to start
                            </Badge>
                        </div>

                        <h1 className="text-5xl font-bold mb-6 leading-tight">
                            Start your
                            <br />
                            research
                            <br />
                            <span className="text-purple-300">journey today</span>
                        </h1>

                        <p className="text-xl text-purple-100 mb-8 leading-relaxed max-w-lg">
                            Join a thriving community of researchers, discover collaboration opportunities, and accelerate your academic impact.
                        </p>

                        <div className="grid grid-cols-3 gap-6 mb-8">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-purple-300 mb-1">Free</div>
                                <div className="text-purple-200 text-sm">Forever plan</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-purple-300 mb-1">2min</div>
                                <div className="text-purple-200 text-sm">Setup time</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-purple-300 mb-1">24/7</div>
                                <div className="text-purple-200 text-sm">Support</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-green-400" />
                                <span className="text-purple-100">Connect with global research community</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Zap className="w-5 h-5 text-yellow-400" />
                                <span className="text-purple-100">AI-powered collaboration matching</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Star className="w-5 h-5 text-purple-300" />
                                <span className="text-purple-100">Showcase your research impact</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center p-6 relative">
                    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm lg:bg-transparent" />

                    <div className="relative z-10 w-full max-w-sm">
                        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20">
                            <div className="text-center mb-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-1">Create your account</h2>
                                <p className="text-gray-600 text-sm">Join the research community</p>
                            </div>

                            {anyOauthEnabled && (
                                <div className="space-y-2 mb-4">
                                    {enableOrcid && (
                                        <Button
                                            onClick={startOrcidOAuth}
                                            className="w-full h-10 bg-green-600 hover:bg-green-700 text-white border-0 rounded-xl gap-2 group font-medium text-sm"
                                        >
                                            <div className="w-4 h-4 bg-white rounded flex items-center justify-center">
                                                <img src="https://orcid.org/assets/vectors/orcid.logo.svg" alt="ORCID" className="w-3 h-3" />
                                            </div>
                                            <span>Sign up with ORCID</span>
                                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
                                        </Button>
                                    )}

                                    {enableMicrosoft && (
                                        <Button
                                            onClick={startMicrosoftOAuth}
                                            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white border-0 rounded-xl gap-2 group font-medium text-sm"
                                        >
                                            <img src="https://www.vectorlogo.zone/logos/microsoft/microsoft-icon.svg" alt="Microsoft" className="w-4 h-4" />
                                            <span>Sign up with Microsoft</span>
                                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
                                        </Button>
                                    )}

                                    {enableGoogle && (
                                        <Button
                                            onClick={startGoogleOAuth}
                                            variant="outline"
                                            className="w-full h-10 border-2 border-gray-200 hover:border-gray-300 rounded-xl gap-2 group font-medium text-sm"
                                        >
                                            <img src="https://www.vectorlogo.zone/logos/google/google-icon.svg" alt="Google" className="w-4 h-4" />
                                            <span className="text-gray-700">Sign up with Google</span>
                                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
                                        </Button>
                                    )}
                                </div>
                            )}

                            {anyOauthEnabled && (
                                <div className="relative my-4">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-200" />
                                    </div>
                                    <div className="relative flex justify-center">
                                        <span className="bg-white px-3 text-gray-500 text-xs">Or with email</span>
                                    </div>
                                </div>
                            )}

                            {!emailSent ? (
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                                        <FormField
                                            control={form.control}
                                            name="role"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs font-medium text-gray-700">I am a</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-9 rounded-xl border-2 border-gray-200 focus:border-blue-500 text-sm">
                                                                <SelectValue placeholder={rolesLoading ? "Loading..." : "Select role"} />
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
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )}
                                        />

                                        <div className="grid grid-cols-2 gap-3">
                                            <FormField
                                                control={form.control}
                                                name="firstName"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-medium text-gray-700">First name</FormLabel>
                                                        <FormControl>
                                                            <div className="relative">
                                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                                                                <Input
                                                                    placeholder="Max"
                                                                    className="pl-9 h-9 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 text-sm"
                                                                    {...field}
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage className="text-xs" />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="lastName"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-medium text-gray-700">Last name</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                placeholder="Robinson"
                                                                className="h-9 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 text-sm"
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage className="text-xs" />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <FormField
                                            control={form.control}
                                            name="email"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs font-medium text-gray-700">Email address</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                                                            <Input
                                                                placeholder="researcher@university.edu"
                                                                className="pl-9 h-9 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 text-sm"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )}
                                        />

                                        <Button
                                            type="submit"
                                            className="w-full h-10 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 rounded-xl gap-2 font-medium text-sm mt-4"
                                            disabled={!form.formState.isValid || isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Creating account...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Create Account
                                                </>
                                            )}
                                        </Button>
                                    </form>
                                </Form>
                            ) : (
                                <div className="text-center space-y-3">
                                    <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Check your email</h3>
                                        <p className="text-gray-600 text-sm">
                                            Setup link sent to <span className="font-medium text-gray-900">{form.getValues().email}</span>
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        onClick={() => setEmailSent(false)}
                                        className="rounded-xl text-sm"
                                        size="sm"
                                    >
                                        Use different email
                                    </Button>
                                </div>
                            )}

                            {!emailSent && (
                                <div className="text-center mt-4">
                                    <p className="text-gray-600 text-xs">
                                        Already have an account?{" "}
                                        <a href="/login" className="font-medium text-blue-600 hover:text-blue-700">
                                            Sign in
                                        </a>
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="text-center mt-4">
                            <p className="text-xs text-white/70">
                                By continuing, you agree to our{" "}
                                <a href="/terms" className="text-white/90 hover:text-white underline">Terms</a>{" "}
                                and{" "}
                                <a href="/privacy" className="text-white/90 hover:text-white underline">Privacy Policy</a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
