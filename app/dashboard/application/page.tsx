import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function ApplicationPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  await connectDB();

  const application = await Application.findOne({ candidate: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  if (!application) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">My Application</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">You haven&apos;t applied yet.</p>
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
            >
              Apply Now <ArrowRight className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "info" | "destructive" | "outline"> = {
    submitted: "warning",
    accepted: "success",
    rejected: "destructive",
    archived: "outline",
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Application</h1>
        <Badge variant={STATUS_VARIANT[application.status]}>{application.status.toUpperCase()}</Badge>
      </div>

      <Card>
        <CardHeader><CardTitle>Application Details</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              ["Full Name", application.fullName],
              ["Email", application.email],
              ["Phone", application.phone],
              ["Current Role", application.currentJobTitle],
              ["Experience", `${application.yearsOfExperience} years`],
              ["Country", application.countryOfResidence],
              ["Submitted", formatDate(application.createdAt)],
            ].map(([label, value]) => (
              <div key={label as string}>
                <dt className="font-medium text-muted-foreground">{label}</dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="font-medium text-muted-foreground">Career Goal</dt>
              <dd className="mt-0.5">{application.careerGoal}</dd>
            </div>
          </dl>

          {application.cvUrl && (
            <a
              href={application.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-4 text-sm text-primary hover:underline"
            >
              <FileText className="w-4 h-4" /> View CV ({application.cvFileName})
            </a>
          )}
        </CardContent>
      </Card>

      {application.status === "rejected" && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="py-4">
            <p className="text-sm text-destructive">
              Unfortunately we are unable to consider your application at this stage. We will keep your application for future consideration.
            </p>
          </CardContent>
        </Card>
      )}

      {application.status === "accepted" && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="py-4">
            <p className="text-sm text-green-700">
              Congratulations! Your application has been accepted. Please proceed to payment to begin your transformation journey.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
