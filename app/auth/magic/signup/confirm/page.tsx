"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { useAuthStore } from "@/store/auth-store"

export default function MagicSignupConfirmPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get("token") || ""
  const { magicSignupConfirm } = useAuthStore()
  const [status, setStatus] = useState<"idle" | "confirming" | "success" | "error">("idle")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function confirm() {
      if (!token) {
        setStatus("error")
        setError("Missing token in URL")
        return
      }
      setStatus("confirming")
      try {
        await magicSignupConfirm(token)
        setStatus("success")
        toast.success("Account created")
        router.replace("/feed")
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Invalid or expired link"
        setError(message)
        setStatus("error")
      }
    }
    confirm()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm text-center">
        {status === "confirming" && (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p>Confirming signup…</p>
          </div>
        )}
        {status === "success" && <p>Redirecting…</p>}
        {status === "error" && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-destructive">Signup link invalid or expired.</p>
            {error && <p className="text-muted-foreground text-sm">{error}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

