"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Download, CheckCircle, RotateCcw } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Deliverable {
  _id: string;
  type: string;
  versionNumber: number;
  fileName: string;
  fileUrl: string;
  status: string;
  revisionNote?: string;
  releasedAt?: string;
  createdAt: string;
}

const TYPE_LABELS: Record<string, string> = {
  cv: "Professional CV",
  linkedin: "LinkedIn Optimisation",
  branding: "Personal Branding Document",
  gap_analysis: "Gap Analysis",
  consultation_report: "Consultation Report",
  supporting: "Supporting Document",
};

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "info" | "destructive" | "outline"> = {
  approved: "success",
  released: "info",
  pending_approval: "warning",
  revision_requested: "outline",
  locked: "outline",
};

export default function DeliverablesPage() {
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [revisionNote, setRevisionNote] = useState<Record<string, string>>({});
  const [showRevision, setShowRevision] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/deliverables");
    const data = await res.json();
    setDeliverables(data.deliverables ?? []);
  }

  useEffect(() => { load(); }, []);

  async function handleReview(id: string, action: "approve" | "request_revision") {
    setLoading(id);
    await fetch(`/api/deliverables/${id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, revisionNote: revisionNote[id] }),
    });
    setLoading(null);
    setShowRevision(null);
    load();
  }

  const grouped = deliverables.reduce<Record<string, Deliverable[]>>((acc, d) => {
    if (!acc[d.type]) acc[d.type] = [];
    acc[d.type].push(d);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Deliverables</h1>
        <p className="text-muted-foreground mt-1">Your professional documents and transformation materials.</p>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No deliverables yet. They will appear here once your specialist uploads them.</p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([type, docs]) => (
          <Card key={type}>
            <CardHeader>
              <CardTitle>{TYPE_LABELS[type] ?? type}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {docs.map((d) => (
                <div key={d._id} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{d.fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          v{d.versionNumber} · {d.releasedAt ? formatDate(d.releasedAt) : formatDate(d.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={STATUS_VARIANT[d.status]}>{d.status.replace(/_/g, " ")}</Badge>
                      {d.status !== "locked" && (
                        <a href={d.fileUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* CV approval actions */}
                  {d.type === "cv" && d.status === "pending_approval" && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                      <Button
                        size="sm"
                        onClick={() => handleReview(d._id, "approve")}
                        disabled={loading === d._id}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Approve CV
                      </Button>
                      {showRevision !== d._id ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowRevision(d._id)}
                          className="flex items-center gap-2"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Request Revision
                        </Button>
                      ) : (
                        <div className="w-full space-y-2">
                          <Textarea
                            placeholder="Describe the changes needed…"
                            rows={3}
                            value={revisionNote[d._id] ?? ""}
                            onChange={(e) => setRevisionNote({ ...revisionNote, [d._id]: e.target.value })}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" variant="destructive" onClick={() => handleReview(d._id, "request_revision")} disabled={loading === d._id}>
                              Submit Request
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowRevision(null)}>Cancel</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {d.revisionNote && (
                    <div className="mt-2 p-2 bg-muted rounded text-xs text-muted-foreground">
                      Revision note: {d.revisionNote}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
