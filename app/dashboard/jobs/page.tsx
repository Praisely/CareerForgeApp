"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrainCircuit, Plus } from "lucide-react";

interface Assessment {
  _id: string;
  jobTitle: string;
  jobUrl?: string;
  assessmentNumber: number;
  outcome: string;
  score?: {
    overallScore: number;
    skillsMatch: number;
    experienceMatch: number;
    certificationsMatch: number;
    roleAlignment: number;
    industryAlignment: number;
    strengths: string[];
    gaps: string[];
    recommendations: string[];
  };
  assessedAt?: string;
  createdAt: string;
}

const OUTCOME_LABELS: Record<string, string> = {
  pending: "Pending",
  applied: "Applied",
  no_response: "No Response",
  rejected: "Rejected",
  interview_invited: "Interview Invited",
  final_interview: "Final Interview",
  offer_received: "Offer Received",
  offer_accepted: "Offer Accepted",
};

const OUTCOME_VARIANT: Record<string, "default" | "success" | "warning" | "info" | "destructive" | "outline"> = {
  offer_accepted: "success",
  offer_received: "success",
  interview_invited: "info",
  final_interview: "info",
  rejected: "destructive",
  no_response: "outline",
  applied: "secondary",
  pending: "outline",
};

export default function JobAssessmentsPage() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ jobTitle: "", jobUrl: "", jobDescription: "" });
  const [selected, setSelected] = useState<Assessment | null>(null);

  async function load() {
    const res = await fetch("/api/jobs");
    const data = await res.json();
    setAssessments(data.assessments ?? []);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, journeyId: "current" }),
    });

    setLoading(false);

    if (res.status === 402) {
      setError("You have reached your assessment limit. Upgrade to membership for unlimited assessments.");
      return;
    }

    if (!res.ok) {
      setError("Failed to submit assessment");
      return;
    }

    setForm({ jobTitle: "", jobUrl: "", jobDescription: "" });
    setShowForm(false);
    load();
  }

  async function updateOutcome(id: string, outcome: string) {
    await fetch(`/api/jobs/${id}/outcome`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outcome }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Job Assessments</h1>
          <p className="text-muted-foreground mt-1">AI-powered analysis of how well you match job opportunities.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Assessment
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Submit a Job for Assessment</CardTitle></CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
              <div className="space-y-2">
                <Label>Job Title *</Label>
                <Input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Job URL (optional)</Label>
                <Input type="url" value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Job Description *</Label>
                <Textarea
                  rows={8}
                  placeholder="Paste the full job description here…"
                  value={form.jobDescription}
                  onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={loading}>
                  <BrainCircuit className="w-4 h-4 mr-2" />
                  {loading ? "Analysing…" : "Run Assessment"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </form>
        </Card>
      )}

      {/* Assessment list */}
      <div className="space-y-4">
        {assessments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <BrainCircuit className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No assessments yet. Submit a job to get started.</p>
            </CardContent>
          </Card>
        ) : (
          assessments.map((a) => (
            <Card key={a._id} className="cursor-pointer" onClick={() => setSelected(selected?._id === a._id ? null : a)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{a.jobTitle}</p>
                    <p className="text-xs text-muted-foreground">Assessment #{a.assessmentNumber}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {a.score && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">{a.score.overallScore}%</div>
                        <div className="text-xs text-muted-foreground">match</div>
                      </div>
                    )}
                    <Badge variant={OUTCOME_VARIANT[a.outcome]}>{OUTCOME_LABELS[a.outcome]}</Badge>
                  </div>
                </div>

                {selected?._id === a._id && a.score && (
                  <div className="mt-6 space-y-4 border-t pt-4" onClick={(e) => e.stopPropagation()}>
                    {/* Score breakdown */}
                    <div>
                      <p className="text-sm font-semibold mb-3">Score Breakdown</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          ["Skills", a.score.skillsMatch],
                          ["Experience", a.score.experienceMatch],
                          ["Certifications", a.score.certificationsMatch],
                          ["Role Alignment", a.score.roleAlignment],
                          ["Industry", a.score.industryAlignment],
                        ].map(([label, score]) => (
                          <div key={label as string} className="text-center p-3 rounded-lg bg-muted">
                            <div className="text-lg font-bold">{score}%</div>
                            <div className="text-xs text-muted-foreground">{label}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="font-medium mb-2 text-green-700">Strengths</p>
                        <ul className="space-y-1">
                          {a.score.strengths.map((s, i) => <li key={i} className="text-muted-foreground">• {s}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium mb-2 text-red-700">Gaps</p>
                        <ul className="space-y-1">
                          {a.score.gaps.map((g, i) => <li key={i} className="text-muted-foreground">• {g}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium mb-2 text-blue-700">Recommendations</p>
                        <ul className="space-y-1">
                          {a.score.recommendations.map((r, i) => <li key={i} className="text-muted-foreground">• {r}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Outcome tracker */}
                    <div>
                      <Label className="text-sm">Update Application Status</Label>
                      <Select value={a.outcome} onValueChange={(v) => updateOutcome(a._id, v)}>
                        <SelectTrigger className="w-56 mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(OUTCOME_LABELS).map(([v, l]) => (
                            <SelectItem key={v} value={v}>{l}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
