"use client";

import { AlertCircle, CheckCircle2, Clock3, LifeBuoy, RefreshCcw, ShieldCheck, TicketCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatNumber } from "@/features/sales-dashboard/formatters";
import { cn } from "@/lib/utils";
import { useHelpdeskSupportDashboardOverview } from "./helpdesk-support-dashboard-queries";

const priorityColors: Record<string, string> = {
  Urgent: "border-rose-300 text-rose-700",
  High: "border-amber-300 text-amber-700",
  Normal: "border-blue-300 text-blue-700",
};

export function HelpdeskSupportDashboardOverview() {
  const { data, error, isFetching, isLoading, refetch } =
    useHelpdeskSupportDashboardOverview();

  if (isLoading) return <DashboardLoading />;
  if (error || !data) return <DashboardError onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>Helpdesk / Support</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Service desk</span>
          </div>
          <h1 className="text-2xl font-semibold">Helpdesk / Support dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Track open tickets, SLA health, response time, escalations, and support queue pressure.
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => { refetch(); toast.info("Refreshing Helpdesk / Support dashboard"); }} disabled={isFetching}>
          <RefreshCcw className={cn("size-4", isFetching && "animate-spin")} />
          Refresh
        </Button>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Open tickets" value={formatNumber(data.summary.openTickets)} helper="Active support load" icon={LifeBuoy} color="text-blue-600" border="border-l-blue-500" />
        <Metric label="Resolved today" value={formatNumber(data.summary.resolvedToday)} helper="Closed tickets" icon={CheckCircle2} color="text-emerald-600" border="border-l-emerald-500" />
        <Metric label="First response" value={`${data.summary.firstResponseMinutes}m`} helper="Median response time" icon={Clock3} color="text-indigo-600" border="border-l-indigo-500" />
        <Metric label="SLA compliance" value={`${data.summary.slaCompliance.toFixed(1)}%`} helper="Within target" icon={ShieldCheck} color="text-amber-600" border="border-l-amber-500" />
        <Metric label="Escalations" value={formatNumber(data.summary.escalations)} helper="Needs senior review" icon={AlertCircle} color="text-rose-600" border="border-l-rose-500" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="card-hover">
          <CardHeader><CardTitle>Queue performance</CardTitle><CardDescription>Open and resolved tickets by queue.</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.ticketTrend} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="queue" fontSize={12} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <YAxis axisLine={false} fontSize={12} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
                  <Bar dataKey="open" fill="#f59e0b" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="resolved" fill="var(--primary)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardHeader><CardTitle>Ticket channels</CardTitle><CardDescription>Support requests by source.</CardDescription></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.ticketChannels} dataKey="count" innerRadius={52} outerRadius={86} paddingAngle={3} stroke="var(--card)" strokeWidth={3}>
                  {data.ticketChannels.map((item) => <Cell key={item.channel} fill={item.color} />)}
                </Pie>
                <Tooltip formatter={(value) => formatNumber(Number(value))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      <Card className="card-hover">
        <CardHeader><CardTitle>Priority tickets</CardTitle><CardDescription>Customer issues that need active attention.</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead className="hidden lg:table-cell">Updated</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.priorityTickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell><p className="font-medium">{ticket.customer}</p><p className="text-xs text-muted-foreground">{ticket.subject} - {ticket.assignee}</p></TableCell>
                  <TableCell><Badge variant="outline" className={cn("border bg-transparent", priorityColors[ticket.priority])}>{ticket.priority}</Badge></TableCell>
                  <TableCell>{ticket.status}</TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDateTime(ticket.updatedAtUtc)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value, helper, icon: Icon, color, border }: { label: string; value: string; helper: string; icon: React.ComponentType<{ className?: string }>; color: string; border: string }) {
  return <Card className={cn("card-hover border-l-4 shadow-sm shadow-black/[0.02]", border)}><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle><Icon className={cn("size-4", color)} /></CardHeader><CardContent><div className="text-2xl font-semibold">{value}</div><p className="mt-1 text-xs text-muted-foreground">{helper}</p></CardContent></Card>;
}

function DashboardLoading() {
  return <div className="space-y-6"><Skeleton className="h-24" /><section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-32" />)}</section><Skeleton className="h-96" /></div>;
}

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return <div className="flex min-h-[60vh] items-center justify-center"><Card className="w-full max-w-md"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600"><TicketCheck className="size-5" /></div><CardTitle>Helpdesk / Support dashboard unavailable</CardTitle><CardDescription>Confirm the API route is available.</CardDescription></CardHeader><CardContent><Button onClick={onRetry} className="gap-2"><RefreshCcw className="size-4" />Retry</Button></CardContent></Card></div>;
}
