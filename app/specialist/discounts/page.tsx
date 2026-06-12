"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface Discount {
  _id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  applicableTo: string;
  expiryDate?: string;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
}

const EMPTY_FORM = { code: "", type: "percentage", value: "", applicableTo: "transformation", expiryDate: "", usageLimit: "" };

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/discounts");
    const data = await res.json();
    setDiscounts(data.discounts ?? []);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        value: Number(form.value),
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        expiryDate: form.expiryDate || undefined,
      }),
    });
    setLoading(false);
    setForm(EMPTY_FORM);
    load();
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-3xl font-bold">Discount Codes</h1>

      <Card>
        <CardHeader><CardTitle>Create Discount Code</CardTitle></CardHeader>
        <form onSubmit={handleCreate}>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Code</Label>
              <Input placeholder="SAVE20" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (ZAR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input type="number" min="0" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Applicable To</Label>
              <Select value={form.applicableTo} onValueChange={(v) => setForm({ ...form, applicableTo: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="transformation">Transformation</SelectItem>
                  <SelectItem value="membership">Membership</SelectItem>
                  <SelectItem value="both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Expiry Date (optional)</Label>
              <Input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Usage Limit (optional)</Label>
              <Input type="number" min="1" placeholder="Unlimited" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={loading}>{loading ? "Creating…" : "Create Code"}</Button>
            </div>
          </CardContent>
        </form>
      </Card>

      <Card>
        <CardHeader><CardTitle>Active Codes ({discounts.length})</CardTitle></CardHeader>
        <CardContent>
          {discounts.length === 0 ? (
            <p className="text-muted-foreground text-sm">No discount codes yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {["Code", "Type", "Value", "For", "Used", "Expires", "Status"].map((h) => (
                      <th key={h} className="text-left py-2 pr-4 font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {discounts.map((d) => (
                    <tr key={d._id} className="border-b">
                      <td className="py-2 pr-4 font-mono font-bold">{d.code}</td>
                      <td className="py-2 pr-4">{d.type}</td>
                      <td className="py-2 pr-4">{d.type === "percentage" ? `${d.value}%` : `R${d.value}`}</td>
                      <td className="py-2 pr-4">{d.applicableTo}</td>
                      <td className="py-2 pr-4">{d.usageCount}/{d.usageLimit ?? "∞"}</td>
                      <td className="py-2 pr-4">{d.expiryDate ? formatDate(d.expiryDate) : "Never"}</td>
                      <td className="py-2">
                        <Badge variant={d.isActive ? "success" : "outline"}>{d.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
