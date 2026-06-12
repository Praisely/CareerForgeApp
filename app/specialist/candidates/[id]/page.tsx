import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import Journey from "@/models/Journey";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import ApplicationReviewActions from "@/components/specialist/ApplicationReviewActions";

export default async function CandidateDetailPage({ params }: { params: { id: string } }) {
  await connectDB();

  const application = await Application.findById(params.id)
    .populate("candidate", "name email phone")
    .lean();

  if (!application) notFound();

  const journeys = await Journey.find({ candidate: application.candidate._id }).sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{application.fullName}</h1>
          <p className="text-muted-foreground">{application.email} · {application.phone}</p>
        </div>
        <Badge
          variant={
            application.status === "accepted" ? "success" :
            application.status === "rejected" ? "destructive" :
            application.status === "submitted" ? "warning" : "outline"
          }
          className="text-sm"
        >
          {application.status}
        </Badge>
      </div>

      {/* AI Summary */}
      {application.aiSummary && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader>
            <CardTitle className="text-base">AI Candidate Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-1">Professional Summary</p>
              <p className="text-sm text-muted-foreground">{application.aiSummary.professionalSummary}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Strengths</p>
                <ul className="space-y-1">
                  {application.aiSummary.strengths?.map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Risks</p>
                <ul className="space-y-1">
                  {application.aiSummary.risks?.map((r, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-yellow-500 mt-0.5">⚠</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Career Goal Alignment</p>
              <p className="text-sm text-muted-foreground">{application.aiSummary.careerGoalAlignment}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Application Details */}
      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              ["Current Role", application.currentJobTitle],
              ["Years of Experience", String(application.yearsOfExperience)],
              ["Identity Type", application.identityType === "sa_id" ? "SA ID" : "Passport"],
              ["Country", application.countryOfResidence],
              ["Career Goal", application.careerGoal],
              ["Submitted", formatDate(application.createdAt)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-medium text-muted-foreground">{label}</dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
          {application.cvUrl && (
            <a href={application.cvUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-4 text-sm text-primary hover:underline">
              View CV ({application.cvFileName}) →
            </a>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      {application.status === "submitted" && (
        <ApplicationReviewActions applicationId={params.id} />
      )}

      {/* Journeys */}
      {journeys.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Journeys</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {journeys.map((j) => (
              <div key={j._id.toString()} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium text-sm">Journey #{j.journeyNumber} — {j.primaryTargetRole}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(j.createdAt)}</p>
                </div>
                <Badge variant="info">{j.status.replace(/_/g, " ")}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
