import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import Journey from "@/models/Journey";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Users, Clock, CheckCircle, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function SpecialistDashboard() {
  await connectDB();

  const [
    totalApplications,
    pendingApplications,
    activeJourneys,
    recentApplications,
  ] = await Promise.all([
    Application.countDocuments(),
    Application.countDocuments({ status: "submitted" }),
    Journey.countDocuments({ status: { $nin: ["completed", "terminated"] } }),
    Application.find({ status: "submitted" })
      .populate("candidate", "name email")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Specialist Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplications}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApplications}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Journeys</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJourneys}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Actions Required</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApplications}</div>
            <p className="text-xs text-muted-foreground">applications to review</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Applications Awaiting Review</CardTitle>
        </CardHeader>
        <CardContent>
          {recentApplications.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending applications.</p>
          ) : (
            <div className="space-y-2">
              {recentApplications.map((app) => (
                <Link
                  key={app._id.toString()}
                  href={`/specialist/candidates/${app._id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition"
                >
                  <div>
                    <p className="font-medium text-sm">{app.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {app.currentJobTitle} · {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <Badge variant="warning">Pending</Badge>
                </Link>
              ))}
            </div>
          )}
          <Link href="/specialist/candidates" className="text-sm text-primary hover:underline block mt-4">
            View all candidates →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
