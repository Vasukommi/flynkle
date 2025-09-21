"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowLeft,
  Shield,
  Sparkles,
  Award,
  Users
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useAuthStore } from "@/store/auth-store"

export default function MagicSignupConfirmPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get("token") || ""
  const { magicSignupConfirm } = useAuthStore()
  const [status, setStatus] = useState<"idle" | "confirming" | "success" | "error">("idle")
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    async function confirm() {
      if (!token) {
        setStatus("error")
        setError("Missing signup token in URL")
        return
      }

      setStatus("confirming")

      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 150)

      try {
        await magicSignupConfirm(token)
        setProgress(100)
        setStatus("success")
        toast.success("Welcome to Flynkle!", {
          description: "Your account has been created successfully",
        })

        setTimeout(() => {
          router.replace("/feed")
        }, 2000)
      } catch (e: unknown) {
        clearInterval(progressInterval)
        const message = e instanceof Error ? e.message : "Signup link is invalid or has expired"
        setError(message)
        setStatus("error")
        toast.error("Account creation failed", { description: message })
      }
    }

    confirm()
  }, [token, magicSignupConfirm, router])

  const handleRetry = () => {
    router.push("/signup")
  }

  const handleGoHome = () => {
    router.push("/")
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900" />

      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse" />
        <div className="absolute top-40 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000" />
        <div className="absolute -bottom-8 left-40 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-700" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              {status === "confirming" && (
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center">
                    <Award className="w-10 h-10 text-purple-600" />
                  </div>
                  <div className="absolute -top-1 -right-1">
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    </div>
                  </div>
                </div>
              )}
              {status === "success" && (
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-in zoom-in duration-500">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
              )}
              {status === "error" && (
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center animate-in zoom-in duration-500">
                  <XCircle className="w-10 h-10 text-red-600" />
                </div>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {status === "confirming" && "Setting up your account..."}
                {status === "success" && "Welcome to Flynkle!"}
                {status === "error" && "Account Setup Failed"}
              </h1>

              <p className="text-gray-600">
                {status === "confirming" && "Creating your research profile and setting up your workspace"}
                {status === "success" && "Your account is ready! Taking you to your dashboard"}
                {status === "error" && "We couldn't create your account with this link"}
              </p>
            </div>

            {status === "confirming" && (
              <div className="space-y-3">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-gray-500">Setting up your research workspace...</p>
              </div>
            )}

            {status === "success" && (
              <div className="space-y-4">
                <div className="flex justify-center gap-2">
                  <Badge className="bg-green-100 text-green-700 border-green-200 gap-1">
                    <Sparkles className="w-3 h-3" />
                    Account Created
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200 gap-1">
                    <Users className="w-3 h-3" />
                    Community Access
                  </Badge>
                </div>
                <div className="text-sm text-gray-600">
                  Redirecting to your dashboard...
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                  <p className="text-sm text-red-800 font-medium mb-1">Setup Error</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>

                <div className="flex flex-col gap-3">
                  <Button onClick={handleRetry} className="gap-2 rounded-xl">
                    <RefreshCw className="w-4 h-4" />
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={handleGoHome} className="gap-2 rounded-xl">
                    <ArrowLeft className="w-4 h-4" />
                    Go Home
                  </Button>
                </div>
              </div>
            )}

            <div className="text-xs text-gray-500 bg-gray-50 rounded-xl p-3 flex items-center justify-center gap-2">
              <Shield className="w-4 h-4" />
              Your data is protected with enterprise-grade security
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
