"use client"

import type { ChangeEvent } from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Loader2, Upload } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuthStore } from "@/store/auth-store"
import { useRolesStore } from "@/store/roles-store"
import type { AuthUser } from "@/lib/api/auth"

const profileFormSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  roleId: z.string().optional().nullable(),
  institution: z.string().max(255).optional(),
  department: z.string().max(255).optional(),
  position: z.string().max(255).optional(),
  headline: z.string().max(255).optional(),
  bio: z.string().max(2000).optional(),
  primaryCollaborationInterest: z.string().max(255).optional(),
  timezone: z.string().max(255).optional(),
  profileVisibility: z.string().max(255).optional(),
  openToContact: z.boolean().default(false),
  orcidId: z.string().max(255).optional(),
  orcidPublicationCount: z
    .string()
    .optional()
    .refine((value) => {
      if (!value) return true
      const trimmed = value.trim()
      if (trimmed.length === 0) return true
      return /^\d+$/.test(trimmed)
    }, { message: "Must be a number" }),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

function buildInitialValues(user: AuthUser | null): ProfileFormValues {
  return {
    firstName: (user?.first_name ?? "").trim(),
    lastName: (user?.last_name ?? "").trim(),
    roleId: user?.role_id != null ? String(user.role_id) : null,
    institution: user?.institution ?? "",
    department: user?.department ?? "",
    position: user?.position ?? "",
    headline: user?.headline ?? "",
    bio: user?.bio ?? "",
    primaryCollaborationInterest: user?.primary_collaboration_interest ?? "",
    timezone: user?.timezone ?? "",
    profileVisibility: user?.profile_visibility ?? "",
    openToContact: user?.open_to_contact ?? false,
    orcidId: user?.orcid_id ?? "",
    orcidPublicationCount:
      user?.orcid_publication_count != null ? String(user.orcid_publication_count) : "",
  }
}

function toNullableString(value?: string | null): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function toNullableNumber(value?: string | null): number | null {
  if (!value) return null
  const trimmed = value.trim()
  if (trimmed.length === 0) return null
  const parsed = Number(trimmed)
  return Number.isNaN(parsed) ? null : parsed
}

function getInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
  }
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  if (email) {
    return email.slice(0, 2).toUpperCase()
  }
  return "U"
}

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const fetchMe = useAuthStore((state) => state.fetchMe)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const isAuthLoading = useAuthStore((state) => state.isLoading)

  const { roles, fetchRoles, isLoading: rolesLoading } = useRolesStore()

  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const resolvedName = useMemo(() => {
    const parts = [user?.first_name, user?.last_name].filter(Boolean).join(" ")
    return parts.length > 0 ? parts : user?.email ?? ""
  }, [user?.email, user?.first_name, user?.last_name])

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: buildInitialValues(user),
    mode: "onChange",
  })

  useEffect(() => {
    if (!user) {
      fetchMe().catch(() => {})
    }
  }, [user, fetchMe])

  const rolesRequestedRef = useRef(false)

  useEffect(() => {
    if (rolesRequestedRef.current) return
    if (roles && roles.length > 0) {
      rolesRequestedRef.current = true
      return
    }
    rolesRequestedRef.current = true
    fetchRoles().catch(() => {
      rolesRequestedRef.current = false
    })
  }, [roles, fetchRoles])

  useEffect(() => {
    if (user) {
      form.reset(buildInitialValues(user))
      if (!avatarFile) {
        setAvatarPreview(user.profile_image_url ?? null)
      }
    }
  }, [user, form, avatarFile])

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(user?.profile_image_url ?? null)
      return
    }

    const next = URL.createObjectURL(avatarFile)
    setAvatarPreview(next)
    return () => URL.revokeObjectURL(next)
  }, [avatarFile, user?.profile_image_url])

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const roleId = values.roleId && values.roleId.length > 0 ? Number(values.roleId) : undefined
      await updateProfile({
        first_name: values.firstName,
        last_name: values.lastName,
        role_id: roleId,
        profile_image: avatarFile ?? undefined,
        institution: toNullableString(values.institution),
        department: toNullableString(values.department),
        position: toNullableString(values.position),
        headline: toNullableString(values.headline),
        bio: toNullableString(values.bio),
        primary_collaboration_interest: toNullableString(values.primaryCollaborationInterest),
        timezone: toNullableString(values.timezone),
        profile_visibility: toNullableString(values.profileVisibility),
        open_to_contact: values.openToContact,
        orcid_id: toNullableString(values.orcidId),
        orcid_publication_count: toNullableNumber(values.orcidPublicationCount),
      })

      setAvatarFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      toast.success("Profile updated", {
        description: "Your profile changes have been saved.",
      })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unable to update profile. Please try again."
      toast.error("Update failed", { description: message })
    }
  }

  const handleSelectFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
  }

  const handleCancelUpload = () => {
    setAvatarFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleReset = () => {
    form.reset(buildInitialValues(user ?? null))
    setAvatarFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    setAvatarPreview(user?.profile_image_url ?? null)
  }

  const initials = useMemo(() => getInitials(resolvedName, user?.email ?? ""), [resolvedName, user?.email])

  if (!user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading profile…</div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-2 md:p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage how others see you on Flynkle.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Avatar className="h-20 w-20">
                  {avatarPreview ? (
                    <AvatarImage src={avatarPreview} alt={resolvedName} />
                  ) : null}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileInputChange}
                    />
                    <Button type="button" size="sm" onClick={handleSelectFile} variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload new
                    </Button>
                    {avatarFile ? (
                      <Button type="button" size="sm" variant="ghost" onClick={handleCancelUpload}>
                        Cancel upload
                      </Button>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground text-xs">
                    JPG, PNG, or GIF up to 5MB.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First name</FormLabel>
                      <FormControl>
                        <Input placeholder="First name" {...field} />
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
                      <FormLabel>Last name</FormLabel>
                      <FormControl>
                        <Input placeholder="Last name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="institution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution</FormLabel>
                      <FormControl>
                        <Input placeholder="Institution or organization" {...field} />
                      </FormControl>
                      <FormDescription>Displayed on your public profile.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input placeholder="Department or group" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Position</FormLabel>
                      <FormControl>
                        <Input placeholder="Role or job title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="headline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Headline</FormLabel>
                      <FormControl>
                        <Input placeholder="Short headline for your profile" {...field} />
                      </FormControl>
                      <FormDescription>Keep it brief and descriptive.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share more about your work, interests, or background"
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>This appears on your profile page.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <FormLabel>Email</FormLabel>
                  <Input value={user.email} disabled readOnly className="bg-muted" />
                  <p className="text-muted-foreground text-xs">
                    Email changes require verification via magic link.
                  </p>
                </div>
                {roles && roles.length > 0 ? (
                  <FormField
                    control={form.control}
                    name="roleId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value || null)}
                          value={(field.value ?? undefined) as string | undefined}
                          disabled={rolesLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={rolesLoading ? "Loading roles..." : "Select your role"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem key={role.id} value={String(role.id)}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>Used to tailor content and permissions.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : null}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="primaryCollaborationInterest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary collaboration interest</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Seeking co-authors" {...field} />
                      </FormControl>
                      <FormDescription>Helps others understand how to collaborate with you.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="timezone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timezone</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. America/New_York" {...field} />
                      </FormControl>
                      <FormDescription>Used to schedule meetings and notifications.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="profileVisibility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile visibility</FormLabel>
                      <FormControl>
                        <Input placeholder="public, private, members" {...field} />
                      </FormControl>
                      <FormDescription>Controls who can view your profile details.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="orcidId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ORCID iD</FormLabel>
                      <FormControl>
                        <Input placeholder="0000-0000-0000-0000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="orcidPublicationCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ORCID publication count</FormLabel>
                      <FormControl>
                        <Input type="number" inputMode="numeric" placeholder="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="openToContact"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Open to contact</FormLabel>
                      <FormDescription>Allow other members to contact you directly.</FormDescription>
                    </div>
                    <FormControl>
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={field.value}
                        onChange={(event) => field.onChange(event.target.checked)}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={form.formState.isSubmitting || isAuthLoading}
              >
                Reset
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting || isAuthLoading}>
                {form.formState.isSubmitting || isAuthLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  )
}
