import {
  Bell,
  DatabaseZap,
  KeyRound,
  Palette,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const settingSections = [
  {
    title: "Dashboard catalog",
    description: "Choose which dashboard categories are enabled for a client.",
    icon: Settings,
    status: "Planned",
  },
  {
    title: "Branding",
    description: "Configure client name, logo, accent color, and dashboard labels.",
    icon: Palette,
    status: "Planned",
  },
  {
    title: "Data sources",
    description: "Connect API endpoints, databases, exports, or scheduled imports.",
    icon: DatabaseZap,
    status: "API ready",
  },
  {
    title: "Access control",
    description: "Manage admin access, protected routes, and API authentication.",
    icon: KeyRound,
    status: "API ready",
  },
  {
    title: "Alerts",
    description: "Configure threshold alerts for KPIs, tasks, and exceptions.",
    icon: Bell,
    status: "Planned",
  },
  {
    title: "Security",
    description: "Review session handling, deployment mode, and client environment setup.",
    icon: ShieldCheck,
    status: "Planned",
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <header className="border-b pb-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
          <span>System</span>
          <span className="size-1 rounded-full bg-muted-foreground/40" />
          <span>Settings</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold">Settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Configuration placeholder for client-specific dashboard setup,
          integrations, branding, access, and alerts.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {settingSections.map((section) => (
          <Card key={section.title} className="card-hover">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-10 items-center justify-center rounded-md border text-primary">
                  <section.icon className="size-5" />
                </div>
                <Badge variant="outline" className="border bg-transparent">
                  {section.status}
                </Badge>
              </div>
              <CardTitle>{section.title}</CardTitle>
              <CardDescription>{section.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-1.5 rounded-full bg-muted">
                <div className="h-full w-1/3 rounded-full bg-primary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
