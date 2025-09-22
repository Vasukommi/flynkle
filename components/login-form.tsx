"use client"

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
  Zap
} from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"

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
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store/auth-store"
import { OAUTH_GOOGLE_ENABLED, OAUTH_MICROSOFT_ENABLED, OAUTH_ORCID_ENABLED } from "@/lib/env"
import { API_BASE_URL } from "@/lib/config"

const formSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Please enter a valid email address" }),
})

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { magicLoginStart: startLogin, isLoading } = useAuthStore()
  const [emailSent, setEmailSent] = useState(false)

  const enableOrcid = OAUTH_ORCID_ENABLED
  const enableGoogle = OAUTH_GOOGLE_ENABLED
  const enableMicrosoft = OAUTH_MICROSOFT_ENABLED
  const anyOauthEnabled = enableOrcid || enableGoogle || enableMicrosoft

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
      email: "",
    },
    mode: "onChange",
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await startLogin({ email: values.email })
      setEmailSent(true)
      toast.success("Magic link sent!", {
        description: "Check your email to complete login",
      })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not send magic link"
      toast.error("Login failed", { description: message })
    }
  }

  return (
    <div className={cn("w-screen h-screen fixed inset-0 overflow-hidden", className)} {...props}>
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900" />

      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2070&auto=format&fit=crop"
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
            <span className="text-blue-200 text-sm">Research Platform</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full h-full grid lg:grid-cols-2">
        <div className="lg:flex hidden flex-col justify-center items-start px-12 py-8 text-white relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent" />

          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-3 mb-8">
              <Badge className="bg-white/15 text-white border-white/30 backdrop-blur-sm px-3 py-1">
                <Users className="w-3 h-3 mr-1" />
                Trusted worldwide
              </Badge>
              <Badge className="bg-white/15 text-white border-white/30 backdrop-blur-sm px-3 py-1">
                <Shield className="w-3 h-3 mr-1" />
                Secure platform
              </Badge>
            </div>

            <h1 className="text-5xl font-bold mb-6 leading-tight">
              Join the
              <br />
              global
              <br />
              <span className="text-blue-300">research network</span>
            </h1>

            <p className="text-xl text-blue-100 mb-8 leading-relaxed max-w-lg">
              Connect with researchers worldwide, share groundbreaking discoveries, and accelerate scientific progress together.
            </p>

            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-300 mb-1">50k+</div>
                <div className="text-blue-200 text-sm">Active researchers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-300 mb-1">1M+</div>
                <div className="text-blue-200 text-sm">Publications shared</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-300 mb-1">200+</div>
                <div className="text-blue-200 text-sm">Institutions</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span className="text-blue-100">End-to-end encrypted communication</span>
              </div>
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="text-blue-100">AI-powered research matching</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-purple-400" />
                <span className="text-blue-100">Peer-reviewed quality assurance</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-6 relative">
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm lg:bg-transparent" />

          <div className="relative z-10 w-full max-w-sm">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h2>
                <p className="text-gray-600 text-sm">Continue your research journey</p>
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
                      <span>Continue with ORCID</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
                    </Button>
                  )}

                  {enableMicrosoft && (
                    <Button
                      onClick={startMicrosoftOAuth}
                      className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white border-0 rounded-xl gap-2 group font-medium text-sm"
                    >
                      <img src="https://www.vectorlogo.zone/logos/microsoft/microsoft-icon.svg" alt="Microsoft" className="w-4 h-4" />
                      <span>Continue with Microsoft</span>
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
                      <span className="text-gray-700">Continue with Google</span>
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
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                                className="pl-9 h-9 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 bg-white/70 backdrop-blur-sm text-sm"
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
                      className="w-full h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 rounded-xl gap-2 font-medium text-sm mt-4"
                      disabled={!form.formState.isValid || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sending magic link...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Send Magic Link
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
                      We sent a magic link to <span className="font-medium text-gray-900">{form.getValues().email}</span>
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
                    New researcher?{" "}
                    <a href="/signup" className="font-medium text-blue-600 hover:text-blue-700">
                      Create your account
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
