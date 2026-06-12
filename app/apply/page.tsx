"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

export default function ApplyPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    fullName: session?.user.name ?? "",
    email: session?.user.email ?? "",
    phone: "",
    currentJobTitle: "",
    yearsOfExperience: "",
    careerGoal: "",
    cvUrl: "",
    cvFileName: "",
    identityType: "sa_id",
    identityNumber: "",
    countryOfResidence: "South Africa",
    linkedinUrl: "",
  });

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!form.cvUrl) {
      setError("Please upload your CV before submitting");
      setLoading(false);
      return;
    }

    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        yearsOfExperience: parseFloat(form.yearsOfExperience),
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Submission failed");
      return;
    }

    setStep("success");
  }

  if (step === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-8">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
            <p className="text-muted-foreground mb-6">
              Your application is under review. A career specialist will assess your profile and you&apos;ll receive a notification once a decision has been made.
            </p>
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary">CareerForge</Link>
          <h1 className="text-3xl font-bold mt-4">Apply for Career Transformation</h1>
          <p className="text-muted-foreground mt-2">Complete your application to get started with a career specialist.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Application</CardTitle>
            <CardDescription>All fields marked * are required.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
              )}

              {/* Personal Information */}
              <div>
                <h3 className="font-semibold mb-4">Personal Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input id="fullName" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Mobile Number *</Label>
                    <Input id="phone" type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl">LinkedIn Profile (optional)</Label>
                    <Input id="linkedinUrl" type="url" placeholder="https://linkedin.com/in/..." value={form.linkedinUrl} onChange={(e) => update("linkedinUrl", e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Identity */}
              <div>
                <h3 className="font-semibold mb-4">Identity</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Identity Type *</Label>
                    <Select value={form.identityType} onValueChange={(v) => update("identityType", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sa_id">South African ID</SelectItem>
                        <SelectItem value="passport">Passport</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="identityNumber">
                      {form.identityType === "sa_id" ? "ID Number" : "Passport Number"} *
                    </Label>
                    <Input id="identityNumber" value={form.identityNumber} onChange={(e) => update("identityNumber", e.target.value)} required />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="countryOfResidence">Country of Residence *</Label>
                    <Input id="countryOfResidence" value={form.countryOfResidence} onChange={(e) => update("countryOfResidence", e.target.value)} required />
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="font-semibold mb-4">Professional Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="currentJobTitle">Current Job Title *</Label>
                    <Input id="currentJobTitle" value={form.currentJobTitle} onChange={(e) => update("currentJobTitle", e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yearsOfExperience">Years of Experience *</Label>
                    <Input id="yearsOfExperience" type="number" min="0" step="0.5" value={form.yearsOfExperience} onChange={(e) => update("yearsOfExperience", e.target.value)} required />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="careerGoal">Primary Career Goal *</Label>
                    <Textarea
                      id="careerGoal"
                      placeholder="e.g. Transition into a Delivery Manager role at a fintech company within 12 months"
                      value={form.careerGoal}
                      onChange={(e) => update("careerGoal", e.target.value)}
                      required
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* CV Upload placeholder */}
              <div>
                <h3 className="font-semibold mb-4">CV Upload *</h3>
                <div className="rounded-lg border-2 border-dashed border-muted-foreground/25 p-8 text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload your current CV (PDF, DOCX — max 10MB)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    CV upload via UploadThing will be configured with your API keys.
                  </p>
                  {/* UploadButton from @uploadthing/react goes here once keys are configured */}
                  <Input
                    placeholder="Paste CV file URL (for testing)"
                    className="mt-4 max-w-sm mx-auto"
                    value={form.cvUrl}
                    onChange={(e) => update("cvUrl", e.target.value)}
                  />
                  {form.cvUrl && (
                    <Input
                      placeholder="File name"
                      className="mt-2 max-w-sm mx-auto"
                      value={form.cvFileName}
                      onChange={(e) => update("cvFileName", e.target.value)}
                    />
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Submitting…" : "Submit Application"}
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>
    </div>
  );
}
