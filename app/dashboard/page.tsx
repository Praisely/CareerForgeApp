import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import Journey from "@/models/Journey";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowRight, FileText, BarChart3, Briefcase } from "lucide-react";
import { formatDate } from "@/lib/utils";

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

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "info" | "destructive"> = {
  completed: "success",
  membership_active: "success",
  deposit_pending: "warning",
  final_payment_pending: "warning",
  terminated: "destructive",
};

export default async function CandidateDashboard() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  await connectDB();

  const [application, journeys] = await Promise.all([
    Application.findOne({ candidate: session.user.id }).sort({ createdAt: -1 }).lean(),
    Journey.find({ candidate: session.user.id }).sort({ createdAt: -1 }).lean(),
  ]);

  const activeJourney = journeys.find(
    (j) => !["completed", "terminated"].includes(j.status)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {session.user.name?.split(" ")[0]}</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your career transformation journey.</p>
      </div>

      {/* Status cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Application</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {application ? (
              <>
                <Badge variant={application.status === "accepted" ? "success" : application.status === "rejected" ? "destructive" : "info"}>
                  {application.status.replace("_", " ").toUpperCase()}
                </Badge>
                <p className="text-xs text-muted-foreground mt-2">
                  Submitted {formatDate(application.createdAt)}
                </p>
              </>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground">No application yet</p>
                <Link href="/apply" className="text-sm text-primary hover:underline flex items-center gap-1 mt-2">
                  Apply now <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Journey Status</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {activeJourney ? (
              <>
                <Badge variant={STATUS_VARIANT[activeJourney.status] ?? "default"}>
                  {JOURNEY_STATUS_LABELS[activeJourney.status]}
                </Badge>
                <p className="text-xs text-muted-foreground mt-2">
                  Journey #{activeJourney.journeyNumber} — {activeJourney.primaryTargetRole}
                </p>
              </>
            ) : journeys.length > 0 ? (
              <Badge variant="success">All Journeys Completed</Badge>
            ) : (
              <p className="text-sm text-muted-foreground">No active journey</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Journeys</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{journeys.length}</div>
            <p className="text-xs text-muted-foreground">
              {journeys.filter((j) => j.status === "completed").length} completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      {!application && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle>Start Your Transformation</CardTitle>
            <CardDescription>
              Submit your application to begin working with a career specialist.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition"
            >
              Apply Now <ArrowRight className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Journey history */}
      {journeys.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Journey History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {journeys.map((j) => (
                <Link
                  key={j._id.toString()}
                  href={`/dashboard/journey/${j._id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition"
                >
                  <div>
                    <p className="font-medium text-sm">Journey #{j.journeyNumber} — {j.primaryTargetRole}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(j.createdAt)}</p>
                  </div>
                  <Badge variant={STATUS_VARIANT[j.status] ?? "default"}>
                    {JOURNEY_STATUS_LABELS[j.status]}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
