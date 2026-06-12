"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Briefcase, Award, BookOpen, Plus, CheckCircle, XCircle } from "lucide-react";

interface Profile {
  professionalSummary: string;
  skills: string[];
  certifications: Array<{ name: string; verified: boolean }>;
  qualifications: Array<{ name: string; institution: string; verified: boolean }>;
  careerGoal: string;
  primaryTargetRole: string;
  secondaryTargetRole?: string;
  tertiaryTargetRole?: string;
  targetIndustries: string[];
  salaryExpectation?: number;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/profile");
    if (res.ok) {
      const data = await res.json();
      setProfile(data.profile);
      setDraft(data.profile);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setLoading(true);
    await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setLoading(false);
    setEditing(false);
    load();
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Your profile will be available after your transformation journey begins.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <Button onClick={() => editing ? handleSave() : setEditing(true)} disabled={loading}>
          {editing ? (loading ? "Saving…" : "Save Changes") : "Edit Profile"}
        </Button>
      </div>

      {/* Career Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5" /> Career Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label>Career Goal</Label>
                <Textarea value={draft.careerGoal ?? ""} onChange={(e) => setDraft({ ...draft, careerGoal: e.target.value })} rows={2} />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  ["Primary Target Role", "primaryTargetRole"],
                  ["Secondary Target Role", "secondaryTargetRole"],
                  ["Tertiary Target Role (optional)", "tertiaryTargetRole"],
                ].map(([label, key]) => (
                  <div key={key} className="space-y-2">
                    <Label>{label}</Label>
                    <Input
                      value={(draft as Record<string, string>)[key] ?? ""}
                      onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <dl className="grid sm:grid-cols-2 gap-3 text-sm">
              <div><dt className="font-medium text-muted-foreground">Career Goal</dt><dd>{profile.careerGoal || "—"}</dd></div>
              <div><dt className="font-medium text-muted-foreground">Primary Role</dt><dd>{profile.primaryTargetRole || "—"}</dd></div>
              {profile.secondaryTargetRole && <div><dt className="font-medium text-muted-foreground">Secondary Role</dt><dd>{profile.secondaryTargetRole}</dd></div>}
              {profile.tertiaryTargetRole && <div><dt className="font-medium text-muted-foreground">Tertiary Role</dt><dd>{profile.tertiaryTargetRole}</dd></div>}
            </dl>
          )}
        </CardContent>
      </Card>

      {/* Professional Summary */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><User className="w-5 h-5" /> Professional Summary</CardTitle></CardHeader>
        <CardContent>
          {editing ? (
            <Textarea
              rows={5}
              value={draft.professionalSummary ?? ""}
              onChange={(e) => setDraft({ ...draft, professionalSummary: e.target.value })}
            />
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed">{profile.professionalSummary || "No summary yet."}</p>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
        <CardContent>
          {editing ? (
            <div className="space-y-2">
              <Label>Skills (comma-separated)</Label>
              <Textarea
                value={draft.skills?.join(", ") ?? ""}
                onChange={(e) => setDraft({ ...draft, skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                rows={3}
              />
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.skills?.length ? profile.skills.map((s) => (
                <Badge key={s} variant="secondary">{s}</Badge>
              )) : <p className="text-sm text-muted-foreground">No skills listed.</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Certifications */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Award className="w-5 h-5" /> Certifications</CardTitle></CardHeader>
        <CardContent>
          {profile.certifications?.length ? (
            <div className="space-y-2">
              {profile.certifications.map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded border text-sm">
                  {c.verified ? (
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span>{c.name}</span>
                  <Badge variant={c.verified ? "success" : "outline"} className="ml-auto">
                    {c.verified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No certifications listed.</p>
          )}
        </CardContent>
      </Card>

      {/* Qualifications */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" /> Qualifications</CardTitle></CardHeader>
        <CardContent>
          {profile.qualifications?.length ? (
            <div className="space-y-2">
              {profile.qualifications.map((q, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded border text-sm">
                  {q.verified ? (
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <div>
                    <span className="font-medium">{q.name}</span>
                    {q.institution && <span className="text-muted-foreground"> · {q.institution}</span>}
                  </div>
                  <Badge variant={q.verified ? "success" : "outline"} className="ml-auto">
                    {q.verified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No qualifications listed.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
