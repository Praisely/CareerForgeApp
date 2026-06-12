import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Membership from "@/models/Membership";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function MembershipPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  await connectDB();

  const membership = await Membership.findOne({
    candidate: session.user.id,
    status: { $in: ["active", "suspended"] },
  }).lean();

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold">Membership</h1>

      {!membership ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" /> No Active Membership
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground text-sm">
              Complete your transformation journey to unlock membership. Membership provides unlimited job assessments, additional coaching, and ongoing career support.
            </p>
            <div className="rounded-lg border p-4">
              <p className="font-semibold mb-2">Membership Benefits</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  "Unlimited job assessments",
                  "Additional interview coaching",
                  "Ongoing career guidance",
                  "Continued profile management",
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" /> {b}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" /> Membership
              </CardTitle>
              <Badge variant={membership.status === "active" ? "success" : "warning"}>
                {membership.status === "active" ? "Active" : "Suspended"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Monthly Amount</dt>
                <dd>{formatCurrency(membership.monthlyAmount)}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Current Period</dt>
                <dd>{formatDate(membership.currentPeriodStart)} – {formatDate(membership.currentPeriodEnd)}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Member Since</dt>
                <dd>{formatDate(membership.createdAt)}</dd>
              </div>
              {membership.status === "suspended" && membership.gracePeriodEnd && (
                <div>
                  <dt className="font-medium text-destructive">Grace Period Ends</dt>
                  <dd className="text-destructive">{formatDate(membership.gracePeriodEnd)}</dd>
                </div>
              )}
            </dl>

            <div className="rounded-lg border p-4">
              <p className="font-semibold mb-2 text-sm">Your Benefits</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  "Unlimited job assessments",
                  "Additional interview coaching",
                  "Ongoing career guidance",
                  "Continued profile management",
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" /> {b}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
