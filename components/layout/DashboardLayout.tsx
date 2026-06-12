"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FileText,
  User,
  Briefcase,
  Bell,
  CreditCard,
  Settings,
  LogOut,
  Users,
  BarChart3,
  Tag,
  StickyNote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

const candidateNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/application", label: "My Application", icon: FileText },
  { href: "/dashboard/journey", label: "My Journey", icon: BarChart3 },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/deliverables", label: "Deliverables", icon: FileText },
  { href: "/dashboard/jobs", label: "Job Assessments", icon: Briefcase },
  { href: "/dashboard/membership", label: "Membership", icon: CreditCard },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
];

const specialistNav = [
  { href: "/specialist", label: "Dashboard", icon: LayoutDashboard },
  { href: "/specialist/candidates", label: "Candidates", icon: Users },
  { href: "/specialist/pricing", label: "Pricing", icon: Settings },
  { href: "/specialist/discounts", label: "Discounts", icon: Tag },
  { href: "/specialist/notes", label: "Notes", icon: StickyNote },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const isSpecialist = session?.user.role === "specialist" || session?.user.role === "admin";
  const nav = isSpecialist ? specialistNav : candidateNav;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r bg-card flex flex-col">
        <div className="p-6 border-b">
          <span className="text-xl font-bold text-primary">CareerForge</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname === href || pathname.startsWith(href + "/")
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
              {getInitials(session?.user.name ?? "U")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session?.user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{session?.user.role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
