"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, LogOut, ShieldCheck } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { ROLE_LABELS } from "@/lib/permissions";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
const profileSchema = z.object({
    display_name: z.string().min(1, "Display name is required").max(100),
    phone_number: z.string().max(30).optional().or(z.literal("")),
    preferred_language: z.enum(["en", "te", "hi"]),
});
export default function SettingsPage() {
    const { isAuthenticated, user, role, email, uid, logout, refreshProfile } = useAuth();
    const { setLanguage } = useLanguage();
    const [statusMessage, setStatusMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [fcmEnabled, setFcmEnabled] = useState(true);
    const [whatsappConsent, setWhatsappConsent] = useState(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            display_name: user?.display_name ?? "",
            phone_number: user?.phone_number ?? "",
            preferred_language: user?.preferred_language ?? "en",
        },
    });
    useEffect(() => {
        if (user) {
            reset({
                display_name: user.display_name ?? "",
                phone_number: user.phone_number ?? "",
                preferred_language: user.preferred_language ?? "en",
            });
        }
    }, [user, reset]);
    const onSubmit = async (values) => {
        setStatusMessage(null);
        setErrorMessage(null);
        try {
            const payload = {
                display_name: values.display_name,
                ...(values.phone_number ? { phone_number: values.phone_number } : {}),
                preferred_language: values.preferred_language,
            };
            if (user) {
                await apiClient.updateMyProfile(payload);
            }
            else {
                await apiClient.createMyProfile(payload);
            }
            setLanguage(values.preferred_language);
            await refreshProfile();
            setStatusMessage("Profile saved to Firestore via FastAPI /api/v1/users/me.");
        }
        catch (err) {
            setErrorMessage(err instanceof ApiError ? err.message : "Failed to update profile.");
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Profile & Settings" description="Manage your Firestore user profile, language preference, and private profile image storage." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }]} badge={<Badge variant={isAuthenticated ? "primary" : "warning"}>
            {isAuthenticated ? "Live FastAPI /users/me" : "Sign in to sync profile"}
          </Badge>} actions={isAuthenticated ? (<Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4"/>
              Sign out
            </Button>) : (<Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>)}/>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account Profile</CardTitle>
            <CardDescription>
              Updates persist to Firestore <code>users</code> with an entry in{" "}
              <code>audit_logs</code>. Role and status remain server-controlled.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusMessage && (<div className="flex items-center gap-2 rounded-[10px] border border-[#0A5030]/30 bg-[#DCEEE3] p-3 text-sm text-[#063820]">
                <CheckCircle2 className="h-4 w-4 shrink-0"/>
                <span>{statusMessage}</span>
              </div>)}
            {errorMessage && (<div className="flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-sm text-[#B42318]">
                <AlertCircle className="h-4 w-4 shrink-0"/>
                <span>{errorMessage}</span>
              </div>)}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="display_name">Display name</Label>
                  <Input id="display_name" disabled={!isAuthenticated} {...register("display_name")}/>
                  {errors.display_name && (<p className="text-xs text-[#B42318]">{errors.display_name.message}</p>)}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone_number">Phone number</Label>
                  <Input id="phone_number" placeholder="+91 98765 43210" disabled={!isAuthenticated} {...register("phone_number")}/>
                </div>
              </div>

              <div className="space-y-1.5 sm:max-w-xs">
                <Label htmlFor="preferred_language">Preferred language</Label>
                <Select id="preferred_language" disabled={!isAuthenticated} {...register("preferred_language")}>
                  <option value="en">English (EN)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </Select>
              </div>

              <Button type="submit" disabled={!isAuthenticated || isSubmitting}>
                {isSubmitting ? "Saving..." : "Save profile"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0A5030]"/>
                Identity &amp; Claims
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Role</span>
                <Badge>{ROLE_LABELS[role]}</Badge>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Email</span>
                <span className="font-medium truncate">{email ?? "Not signed in"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Firebase UID</span>
                <span className="font-mono text-xs truncate max-w-[160px]">
                  {uid ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Status</span>
                <span className="font-medium">{user?.status ?? "preview"}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alert Channels</CardTitle>
              <CardDescription>Notification delivery preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">Web Push (FCM)</p>
                  <p className="text-xs text-[#64748B]">Heat stress &amp; batch alerts</p>
                </div>
                <Switch checked={fcmEnabled} onCheckedChange={setFcmEnabled}/>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">WhatsApp Alerts</p>
                  <p className="text-xs text-[#64748B]">Critical intrusion events</p>
                </div>
                <Switch checked={whatsappConsent} onCheckedChange={setWhatsappConsent}/>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Photo Storage</CardTitle>
          <CardDescription>
            Uploads directly through FastAPI signed sessions into the{" "}
            <code>profile-images</code> Supabase bucket.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FileUploader bucket="profile-images" label="Upload profile avatar" onUploaded={async (file) => {
            if (isAuthenticated) {
                await apiClient.updateMyProfile({ photo_url: file.object_path });
                await refreshProfile();
            }
        }}/>
        </CardContent>
      </Card>
    </div>);
}
