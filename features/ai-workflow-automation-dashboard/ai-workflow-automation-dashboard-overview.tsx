"use client";

import { AlertTriangle, Bot, Clock3, PlayCircle, RefreshCcw, Workflow, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatNumber } from "@/features/sales-dashboard/formatters";
import { cn } from "@/lib/utils";
import { useAiWorkflowAutomationDashboardOverview } from "./ai-workflow-automation-dashboard-queries";

const severityColors: Record<string, string> = {
  High: "border-rose-300 text-rose-700",
  Medium: "border-amber-300 text-amber-700",
};

export function AiWorkflowAutomationDashboardOverview() {
  const { data, error, isFetching, isLoading, refetch } =
    useAiWorkflowAutomationDashboardOverview();

  if (isLoading) return <DashboardLoading />;
  if (error || !data) return <DashboardError onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>AI workflow automation</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Operations</span>
          </div>
          <h1 className="text-2xl font-semibold">AI workflow automation dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Monitor automation runs, success rates, time saved, channel usage, and exception handling.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => {
            refetch();
            toast.info("Refreshing AI workflow automation dashboard");
          }}
          disabled={isFetching}
        >
          <RefreshCcw className={cn("size-4", isFetching && "animate-spin")} />
          Refresh
        </Button>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Active workflows" value={formatNumber(data.summary.activeWorkflows)} helper="Production automations" icon={Workflow} color="text-blue-600" border="border-l-blue-500" />
        <Metric label="Runs today" value={formatNumber(data.summary.runsToday)} helper="Processed jobs" icon={PlayCircle} color="text-indigo-600" border="border-l-indigo-500" />
        <Metric label="Success rate" value={`${data.summary.successRate.toFixed(1)}%`} helper="Completed without review" icon={Zap} color="text-emerald-600" border="border-l-emerald-500" />
        <Metric label="Time saved" value={`${formatNumber(data.summary.timeSavedHours)}h`} helper="Estimated team capacity" icon={Clock3} color="text-amber-600" border="border-l-amber-500" />
        <Metric label="Exceptions" value={formatNumber(data.summary.exceptions)} helper="Needs human review" icon={AlertTriangle} color="text-rose-600" border="border-l-rose-500" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Workflow run quality</CardTitle>
            <CardDescription>Successful and failed runs by automation.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.workflowRuns} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="workflow" fontSize={12} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <YAxis axisLine={false} fontSize={12} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
                  <Bar dataKey="successful" fill="var(--primary)" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="failed" fill="#f43f5e" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Input channels</CardTitle>
            <CardDescription>Where workflow runs originate.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.channelUsage.map((item) => (
              <div key={item.channel} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.channel}</span>
                  <span className="text-muted-foreground">{formatNumber(item.count)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(item.count / 7, 100)}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Exception queue</CardTitle>
          <CardDescription>Automation failures requiring human review.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workflow</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="hidden lg:table-cell">Last failed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.exceptions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell><p className="font-medium">{item.workflow}</p><p className="text-xs text-muted-foreground">{item.issue}</p></TableCell>
                  <TableCell><Badge variant="outline" className={cn("border bg-transparent", severityColors[item.severity])}>{item.severity}</Badge></TableCell>
                  <TableCell>{item.owner}</TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDateTime(item.lastFailedAtUtc)}</TableCell>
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
  return (
    <Card className={cn("card-hover border-l-4 shadow-sm shadow-black/[0.02]", border)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className={cn("size-4", color)} />
      </CardHeader>
      <CardContent><div className="text-2xl font-semibold">{value}</div><p className="mt-1 text-xs text-muted-foreground">{helper}</p></CardContent>
    </Card>
  );
}

function DashboardLoading() {
  return <div className="space-y-6"><Skeleton className="h-24" /><section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-32" />)}</section><Skeleton className="h-96" /></div>;
}

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return <div className="flex min-h-[60vh] items-center justify-center"><Card className="w-full max-w-md"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600"><Bot className="size-5" /></div><CardTitle>AI workflow dashboard unavailable</CardTitle><CardDescription>Confirm the API route is available.</CardDescription></CardHeader><CardContent><Button onClick={onRetry} className="gap-2"><RefreshCcw className="size-4" />Retry</Button></CardContent></Card></div>;
}
