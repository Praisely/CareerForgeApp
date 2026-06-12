"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle } from "lucide-react";

export default function ApplicationReviewActions({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function handleAction(action: "accept" | "reject") {
    setLoading(action);
    setError("");

    const res = await fetch(`/api/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });

    setLoading(null);

    if (!res.ok) {
      setError("Action failed. Please try again.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex gap-3">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        onClick={() => handleAction("accept")}
        disabled={loading !== null}
        className="flex items-center gap-2"
      >
        <CheckCircle className="w-4 h-4" />
        {loading === "accept" ? "Accepting…" : "Accept Application"}
      </Button>
      <Button
        variant="destructive"
        onClick={() => handleAction("reject")}
        disabled={loading !== null}
        className="flex items-center gap-2"
      >
        <XCircle className="w-4 h-4" />
        {loading === "reject" ? "Rejecting…" : "Reject Application"}
      </Button>
    </div>
  );
}
