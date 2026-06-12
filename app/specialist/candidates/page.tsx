import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import Journey from "@/models/Journey";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "info" | "destructive" | "outline"> = {
  submitted: "warning",
  accepted: "info",
  rejected: "destructive",
  archived: "outline",
};

export default async function CandidatesPage() {
  await connectDB();

  const applications = await Application.find()
    .populate("candidate", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const journeyMap = new Map<string, { status: string; journeyNumber: number }>();
  const journeys = await Journey.find().sort({ createdAt: -1 }).lean();
  for (const j of journeys) {
    const key = j.candidate.toString();
    if (!journeyMap.has(key)) {
      journeyMap.set(key, { status: j.status, journeyNumber: j.journeyNumber });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Candidate Pipeline</h1>

      <Card>
        <CardHeader>
          <CardTitle>All Candidates ({applications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <p className="text-muted-foreground text-sm">No applications yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground">Name</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground">Role</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground">Goal</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 pr-4 font-medium text-muted-foreground">Applied</th>
                    <th className="text-left py-3 font-medium text-muted-foreground">Journey</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => {
                    const journey = journeyMap.get(app.candidate._id?.toString() ?? "");
                    return (
                      <tr key={app._id.toString()} className="border-b hover:bg-accent/50">
                        <td className="py-3 pr-4">
                          <Link href={`/specialist/candidates/${app._id}`} className="font-medium hover:text-primary">
                            {app.fullName}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{app.currentJobTitle}</td>
                        <td className="py-3 pr-4 text-muted-foreground truncate max-w-[200px]">{app.careerGoal}</td>
                        <td className="py-3 pr-4">
                          <Badge variant={STATUS_VARIANT[app.status] ?? "default"}>
                            {app.status}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{formatDate(app.createdAt)}</td>
                        <td className="py-3">
                          {journey ? (
                            <Badge variant="info">{journey.status.replace(/_/g, " ")}</Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
