import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Journey from "@/models/Journey";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

const STAGES = [
  { key: "deposit_pending", label: "1. Payment", desc: "Deposit or full payment required" },
  { key: "assessment_pending", label: "2. Discovery Assessment", desc: "Complete your career assessment" },
  { key: "consultation_scheduled", label: "3. Consultation", desc: "1-on-1 session with your specialist" },
  { key: "phase2_in_progress", label: "4. Transformation", desc: "CV, LinkedIn & branding deliverables" },
  { key: "phase3_in_progress", label: "5. Market Readiness", desc: "Interview coaching & resources" },
  { key: "completed", label: "6. Complete", desc: "Your transformation is complete" },
];

const JOURNEY_STATUS_LABELS: Record<string, string> = {
  deposit_pending: "Deposit Pending",
  assessment_pending: "Assessment Pending",
  consultation_scheduled: "Consultation Scheduled",
  consultation_complete: "Consultation Complete",
  final_payment_pending: "Final Payment Pending",
  phase2_in_progress: "Transformation In Progress",
  phase2_review: "Under Review",
  phase3_in_progress: "Market Readiness",
  completed: "Completed",
  membership_active: "Membership Active",
  dormant: "Dormant",
  terminated: "Terminated",
};

function getStageIndex(status: string) {
  const map: Record<string, number> = {
    deposit_pending: 0,
    final_payment_pending: 0,
    assessment_pending: 1,
    consultation_scheduled: 2,
    consultation_complete: 2,
    phase2_in_progress: 3,
    phase2_review: 3,
    phase3_in_progress: 4,
    completed: 5,
    membership_active: 5,
  };
  return map[status] ?? 0;
}

export default async function JourneyPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  await connectDB();

  const journeys = await Journey.find({ candidate: session.user.id }).sort({ createdAt: -1 }).lean();
  const activeJourney = journeys.find((j) => !["completed", "terminated"].includes(j.status));

  if (!activeJourney && journeys.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">My Journey</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No journey started yet.</p>
            <Link href="/apply" className="text-primary hover:underline text-sm mt-2 block">
              Submit an application to get started →
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentJourney = activeJourney ?? journeys[0];
  const currentStage = getStageIndex(currentJourney.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Journey</h1>
        <Badge variant={currentJourney.status === "completed" ? "success" : "info"}>
          {JOURNEY_STATUS_LABELS[currentJourney.status]}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Journey #{currentJourney.journeyNumber} — {currentJourney.primaryTargetRole}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {STAGES.map((stage, idx) => {
              const isComplete = idx < currentStage;
              const isCurrent = idx === currentStage;
              return (
                <div
                  key={stage.key}
                  className={`flex items-start gap-4 p-4 rounded-lg border ${
                    isCurrent ? "border-primary bg-primary/5" : isComplete ? "border-green-200 bg-green-50" : "border-muted"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      isComplete ? "bg-green-500 text-white" : isCurrent ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isComplete ? "✓" : idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium text-sm ${isCurrent ? "text-primary" : ""}`}>{stage.label}</p>
                    <p className="text-xs text-muted-foreground">{stage.desc}</p>
                  </div>
                  {isCurrent && (
                    <span className="text-xs text-primary font-medium flex items-center gap-1">
                      Current <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Consultation info */}
      {currentJourney.consultation?.scheduledAt && (
        <Card>
          <CardHeader><CardTitle>Consultation Details</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><span className="font-medium">Date:</span> {formatDate(currentJourney.consultation.scheduledAt)}</div>
            {currentJourney.consultation.teamsLink && (
              <div>
                <span className="font-medium">Teams Link:</span>{" "}
                <a href={currentJourney.consultation.teamsLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Join Meeting
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Past journeys */}
      {journeys.length > 1 && (
        <Card>
          <CardHeader><CardTitle>Past Journeys</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {journeys.slice(1).map((j) => (
              <div key={j._id.toString()} className="flex items-center justify-between p-3 rounded border">
                <div>
                  <p className="text-sm font-medium">Journey #{j.journeyNumber} — {j.primaryTargetRole}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(j.createdAt)}</p>
                </div>
                <Badge variant={j.status === "completed" ? "success" : "outline"}>
                  {JOURNEY_STATUS_LABELS[j.status]}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
