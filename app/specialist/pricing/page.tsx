"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface PricingConfig {
  transformationPrice: number;
  depositAmount: number;
  membershipMonthlyPrice: number;
  currency: string;
}

export default function PricingPage() {
  const [config, setConfig] = useState<PricingConfig>({
    transformationPrice: 3000,
    depositAmount: 1500,
    membershipMonthlyPrice: 500,
    currency: "ZAR",
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/pricing").then((r) => r.json()).then((d) => {
      if (d.transformationPrice) setConfig(d);
    });
  }, []);

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    await fetch("/api/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setLoading(false);
    setSaved(true);
  }

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-3xl font-bold">Pricing Management</h1>
      <p className="text-muted-foreground text-sm">
        Changes apply only to future purchases. Existing purchases retain original pricing.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Service Pricing</CardTitle>
          <CardDescription>Current: {formatCurrency(config.transformationPrice)} transformation / {formatCurrency(config.membershipMonthlyPrice)}/mo membership</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Transformation Price (ZAR)</Label>
            <Input
              type="number"
              value={config.transformationPrice}
              onChange={(e) => setConfig({ ...config, transformationPrice: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Deposit Amount (ZAR)</Label>
            <Input
              type="number"
              value={config.depositAmount}
              onChange={(e) => setConfig({ ...config, depositAmount: Number(e.target.value) })}
            />
            <p className="text-xs text-muted-foreground">
              Balance will be: {formatCurrency(config.transformationPrice - config.depositAmount)}
            </p>
          </div>
          <div className="space-y-2">
            <Label>Membership Monthly Price (ZAR)</Label>
            <Input
              type="number"
              value={config.membershipMonthlyPrice}
              onChange={(e) => setConfig({ ...config, membershipMonthlyPrice: Number(e.target.value) })}
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving…" : "Save Pricing"}
          </Button>
          {saved && <p className="text-sm text-green-600">Pricing saved successfully.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
