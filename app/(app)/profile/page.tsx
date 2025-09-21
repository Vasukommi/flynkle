"use client"

import type { ChangeEvent } from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  Loader2,
  Upload,
  User,
  MapPin,
  Building,
  Mail,
  Clock,
  Eye,
  EyeOff,
  Check,
  X,
  Camera,
  Trash2
} from "lucide-react"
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
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuthStore } from "@/store/auth-store"
import { useRolesStore } from "@/store/roles-store"
import type { AuthUser } from "@/lib/api/auth"

const profileVisibilities = ["public", "private", "members"] as const

const profileFormSchema = z.object({
  firstName: z.string()
    .min(1, { message: "First name is required" })
    .max(50, { message: "First name must be less than 50 characters" }),
  lastName: z.string()
    .min(1, { message: "Last name is required" })
    .max(50, { message: "Last name must be less than 50 characters" }),
  headline: z.string()
    .max(120, { message: "Headline must be less than 120 characters" })
    .optional(),
  bio: z.string()
    .max(500, { message: "Bio must be less than 500 characters" })
    .optional(),
  institution: z.string()
    .max(100, { message: "Institution must be less than 100 characters" })
    .optional(),
  department: z.string()
    .max(100, { message: "Department must be less than 100 characters" })
    .optional(),
  position: z.string()
    .max(100, { message: "Position must be less than 100 characters" })
    .optional(),
  roleId: z.string().optional().nullable(),
  primaryCollaborationInterest: z.string()
    .max(100, { message: "Interest must be less than 100 characters" })
    .optional(),
  timezone: z.string().max(50).optional(),
  profileVisibility: z.enum(profileVisibilities).optional(),
  openToContact: z.boolean().default(false),
  orcidId: z.string()
    .max(50, { message: "ORCID ID must be less than 50 characters" })
    .optional(),
  orcidPublicationCount: z
    .string()
    .optional()
    .refine((value) => {
      if (!value) return true
      const trimmed = value.trim()
      if (trimmed.length === 0) return true
      return /^\d+$/.test(trimmed)
    }, { message: "Must be a valid number" }),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

function buildInitialValues(user: AuthUser | null): ProfileFormValues {
  if (!user) {
    return {
      firstName: "",
      lastName: "",
      headline: "",
      bio: "",
      institution: "",
      department: "",
      position: "",
      roleId: null,
      primaryCollaborationInterest: "",
      timezone: "",
      profileVisibility: "public",
      openToContact: false,
      orcidId: "",
      orcidPublicationCount: "",
    }
  }

  return {
    firstName: user.first_name || "",
    lastName: user.last_name || "",
    headline: user.headline || "",
    bio: user.bio || "",
    institution: user.institution || "",
    department: user.department || "",
    position: user.position || "",
    roleId: user.role_id?.toString() || null,
    primaryCollaborationInterest: user.primary_collaboration_interest || "",
    timezone: user.timezone || "",
    profileVisibility: (user.profile_visibility as any) || "public",
    openToContact: user.open_to_contact || false,
    orcidId: user.orcid_id || "",
    orcidPublicationCount: user.orcid_publication_count?.toString() || "",
  }
}

function toNullableString(value?: string | null): string | null {
  return value && value.trim().length > 0 ? value.trim() : null
}

function toNullableNumber(value?: string | null): number | null {
  if (!value || value.trim().length === 0) return null
  const parsed = parseInt(value.trim(), 10)
  return isNaN(parsed) ? null : parsed
}

function getInitials(name: string, email: string): string {
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return parts[0][0].toUpperCase()
  }
  return email ? email[0].toUpperCase() : "U"
}

function calculateProfileCompletion(values: ProfileFormValues): number {
  const fields = [
    values.firstName,
    values.lastName,
    values.headline,
    values.bio,
    values.institution,
    values.department,
    values.position,
    values.primaryCollaborationInterest,
    values.timezone,
  ]

  const filledFields = fields.filter(field => field && field.trim().length > 0).length
  return Math.round((filledFields / fields.length) * 100)
}

function ProfilePageSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8 max-w-4xl mx-auto pb-24">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96" />
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileCompletionIndicator({ completion }: { completion: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Profile completion</span>
        <span className="font-medium">{completion}%</span>
      </div>
      <Progress value={completion} className="h-2" />
    </div>
  )
}

function AvatarUpload({
  avatarPreview,
  resolvedName,
  initials,
  onSelectFile,
  onRemoveFile,
  fileInputRef,
  hasFile
}: {
  avatarPreview: string | null
  resolvedName: string
  initials: string
  onSelectFile: () => void
  onRemoveFile: () => void
  fileInputRef: React.RefObject<HTMLInputElement>
  hasFile: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
      <div className="relative group">
        <Avatar className="h-24 w-24 ring-4 ring-background shadow-lg">
          <AvatarImage src={avatarPreview ?? undefined} alt={resolvedName} />
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Camera className="h-6 w-6 text-white" />
        </div>
      </div>

      <div className="flex flex-col gap-2 text-center sm:text-left">
        <h3 className="font-semibold text-lg">{resolvedName}</h3>
        <p className="text-sm text-muted-foreground">
          Upload a profile picture to help others recognize you
        </p>
        <div className="flex gap-2 justify-center sm:justify-start">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSelectFile}
            className="gap-2"
          >
            <Upload className="h-4 w-4" />
            Upload photo
          </Button>
          {hasFile && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRemoveFile}
              className="gap-2 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </Button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={() => { }}
        />
      </div>
    </div>
  )
}

function StickyFormFooter({
  hasChanges,
  isSubmitting,
  formErrors,
  onReset,
  onSubmit,
}: {
  hasChanges: boolean
  isSubmitting: boolean
  formErrors: boolean
  onReset: () => void
  onSubmit: () => void
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container max-w-4xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {formErrors ? (
              <>
                <X className="h-4 w-4 text-destructive" />
                Please fix the errors above
              </>
            ) : hasChanges ? (
              <>
                <Clock className="h-4 w-4 text-amber-500" />
                You have unsaved changes
              </>
            ) : (
              <>
                <Check className="h-4 w-4 text-green-500" />
                All changes saved
              </>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              disabled={!hasChanges || isSubmitting}
              size="sm"
            >
              Reset
            </Button>
            <Button
              onClick={onSubmit}
              disabled={!hasChanges || isSubmitting || formErrors}
              size="sm"
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, fetchMe, updateProfile, isLoading: isAuthLoading } = useAuthStore()
  const { roles, fetchRoles, isLoading: rolesLoading } = useRolesStore()

  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const resolvedName = useMemo(() => {
    const parts = [user?.first_name, user?.last_name].filter(Boolean).join(" ")
    return parts.length > 0 ? parts : user?.email ?? ""
  }, [user])

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: buildInitialValues(user),
    mode: "onChange",
  })

  const watchedValues = form.watch()
  const profileCompletion = useMemo(() =>
    calculateProfileCompletion(watchedValues), [watchedValues]
  )

  useEffect(() => {
    if (user && !rolesLoading) {
      form.reset(buildInitialValues(user))
      setAvatarPreview(user.profile_image_url ?? null)
    }
  }, [user, form, rolesLoading])

  useEffect(() => {
    if (!roles || roles.length === 0) {
      fetchRoles()
    }
  }, [roles, fetchRoles])

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await updateProfile({
        first_name: values.firstName,
        last_name: values.lastName,
        headline: toNullableString(values.headline),
        bio: toNullableString(values.bio),
        institution: toNullableString(values.institution),
        department: toNullableString(values.department),
        position: toNullableString(values.position),
        role_id: values.roleId ? parseInt(values.roleId, 10) : null,
        primary_collaboration_interest: toNullableString(values.primaryCollaborationInterest),
        timezone: toNullableString(values.timezone),
        profile_visibility: values.profileVisibility || "public",
        open_to_contact: values.openToContact,
        orcid_id: toNullableString(values.orcidId),
        orcid_publication_count: toNullableNumber(values.orcidPublicationCount),
        profile_image: avatarFile,
      })

      setAvatarFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }

      toast.success("Profile updated successfully", {
        description: "Your changes have been saved and are now visible to others.",
      })
    } catch (error: unknown) {
      console.error("Profile update error:", error)
      toast.error("Failed to update profile", {
        description: error instanceof Error ? error.message : "Please try again later.",
      })
    }
  }

  const handleReset = () => {
    form.reset(buildInitialValues(user))
    setAvatarFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    setAvatarPreview(user?.profile_image_url ?? null)
  }

  const handleSelectFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File too large", {
          description: "Please select an image smaller than 5MB.",
        })
        return
      }

      setAvatarFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveFile = () => {
    setAvatarFile(null)
    setAvatarPreview(user?.profile_image_url ?? null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const initials = useMemo(() =>
    getInitials(resolvedName, user?.email ?? ""), [resolvedName, user?.email]
  )

  if (!user) {
    return <ProfilePageSkeleton />
  }

  const isSubmitting = form.formState.isSubmitting || isAuthLoading
  const hasChanges = form.formState.isDirty || avatarFile !== null
  const formErrors = Object.keys(form.formState.errors).length > 0

  const handleSubmitWrapper = () => {
    form.handleSubmit(onSubmit)()
  }

  return (
    <TooltipProvider>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
                  <p className="text-muted-foreground">
                    Manage your account information and preferences
                  </p>
                </div>
                <Badge variant={profileCompletion === 100 ? "default" : "secondary"} className="gap-1">
                  {profileCompletion === 100 ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <User className="h-3 w-3" />
                  )}
                  {profileCompletion}% Complete
                </Badge>
              </div>
              <ProfileCompletionIndicator completion={profileCompletion} />
            </div>
  
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card className="border-2">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" />
                      <CardTitle>Public Profile</CardTitle>
                    </div>
                    <CardDescription>
                      This information will be visible to other members of the platform
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <AvatarUpload
                      avatarPreview={avatarPreview}
                      resolvedName={resolvedName}
                      initials={initials}
                      onSelectFile={handleSelectFile}
                      onRemoveFile={handleRemoveFile}
                      fileInputRef={fileInputRef}
                      hasFile={avatarFile !== null || avatarPreview !== null}
                    />
  
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
  
                    <Separator />
  
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <User className="h-4 w-4 text-muted-foreground" />
                              First name
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter your first name"
                                {...field}
                                className="h-11"
                              />
                            </FormControl>
                            <FormDescription className="text-xs">Your given name</FormDescription>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <User className="h-4 w-4 text-muted-foreground" />
                              Last name
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter your last name"
                                {...field}
                                className="h-11"
                              />
                            </FormControl>
                            <FormDescription className="text-xs">Your family name</FormDescription>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
  
                    <FormField
                      control={form.control}
                      name="headline"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Professional headline
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Senior Research Scientist at MIT"
                              {...field}
                              className="h-11"
                              maxLength={120}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            A brief title that describes your professional identity (120 characters max)
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Bio
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Share your research interests, expertise, and what drives your work..."
                              className="min-h-[120px] resize-none"
                              maxLength={500}
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Tell others about yourself, your research interests, and background (500 characters max)
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
  
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Building className="h-5 w-5 text-primary" />
                      <CardTitle>Professional Details</CardTitle>
                    </div>
                    <CardDescription>
                      Information about your professional background and research interests
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="institution"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            Institution
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Massachusetts Institute of Technology"
                              {...field}
                              className="h-11"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Your affiliated university or organization
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="department"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Department/Faculty
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Computer Science"
                              {...field}
                              className="h-11"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Your department or faculty
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="position"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Position
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Associate Professor"
                              {...field}
                              className="h-11"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Your current role or title
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="primaryCollaborationInterest"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Collaboration Interest
                          </FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11">
                                <SelectValue placeholder="Select your primary interest" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="mentorship">Mentorship</SelectItem>
                              <SelectItem value="co-authoring">Co-authoring</SelectItem>
                              <SelectItem value="industry-projects">Industry Projects</SelectItem>
                              <SelectItem value="research-collaboration">Research Collaboration</SelectItem>
                              <SelectItem value="funding-opportunities">Funding Opportunities</SelectItem>
                              <SelectItem value="peer-review">Peer Review</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription className="text-xs">
                            What type of collaborations are you most interested in?
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="orcidId"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            ORCID ID
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="0000-0000-0000-0000"
                              {...field}
                              className="h-11"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Your Open Researcher and Contributor ID
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
  
                    <FormField
                      control={form.control}
                      name="orcidPublicationCount"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            Publication Count
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0"
                              {...field}
                              className="h-11"
                              min="0"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Number of publications linked to your ORCID
                          </FormDescription>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
  
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5 text-primary" />
                      <CardTitle>Privacy & Settings</CardTitle>
                    </div>
                    <CardDescription>
                      Control your account preferences and visibility settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-3">
                        <FormLabel className="flex items-center gap-2 text-sm font-medium">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          Email address
                        </FormLabel>
                        <Input
                          value={user.email}
                          disabled
                          readOnly
                          className="bg-muted h-11"
                        />
                        <FormDescription className="text-xs">
                          Email cannot be changed from this form
                        </FormDescription>
                      </div>
  
                      {roles && roles.length > 0 && (
                        <FormField
                          control={form.control}
                          name="roleId"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                Role
                              </FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || undefined}>
                                <FormControl>
                                  <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select your role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {roles.map((role) => (
                                    <SelectItem key={role.id} value={role.id.toString()}>
                                      {role.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormDescription className="text-xs">
                                Your role on the platform
                              </FormDescription>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                      )}
  
                      <FormField
                        control={form.control}
                        name="timezone"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              Time zone
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., America/New_York"
                                {...field}
                                className="h-11"
                              />
                            </FormControl>
                            <FormDescription className="text-xs">
                              Your local time zone for scheduling
                            </FormDescription>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
  
                      <FormField
                        control={form.control}
                        name="profileVisibility"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                              Profile visibility
                            </FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-11">
                                  <SelectValue placeholder="Select visibility" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="public">
                                  <div className="flex items-center gap-2">
                                    <Eye className="h-4 w-4" />
                                    Public - Visible to everyone
                                  </div>
                                </SelectItem>
                                <SelectItem value="members">
                                  <div className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Members - Visible to platform members only
                                  </div>
                                </SelectItem>
                                <SelectItem value="private">
                                  <div className="flex items-center gap-2">
                                    <EyeOff className="h-4 w-4" />
                                    Private - Only visible to you
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription className="text-xs">
                              Control who can view your profile
                            </FormDescription>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
  
                    <Separator />
  
                    <FormField
                      control={form.control}
                      name="openToContact"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-6 shadow-sm">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <FormLabel className="text-base font-medium">
                                Open to contact
                              </FormLabel>
                            </div>
                            <FormDescription className="text-sm">
                              Allow other members to send you collaboration requests and messages
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              aria-label="Toggle contact availability"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </form>
            </Form>
          </div>
        </div>
  
        {(hasChanges || formErrors) && (
          <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky bottom-0">
            <div className="max-w-4xl mx-auto px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {formErrors ? (
                    <>
                      <X className="h-4 w-4 text-destructive" />
                      Please fix the errors above
                    </>
                  ) : hasChanges ? (
                    <>
                      <Clock className="h-4 w-4 text-amber-500" />
                      You have unsaved changes
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 text-green-500" />
                      All changes saved
                    </>
                  )}
                </div>
  
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    disabled={!hasChanges || isSubmitting}
                    size="sm"
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={form.handleSubmit(onSubmit)}
                    disabled={!hasChanges || isSubmitting || formErrors}
                    size="sm"
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Save changes
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
  
}
