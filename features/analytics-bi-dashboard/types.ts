export type AnalyticsBiDashboardOverview = {
  summary: {
    revenue: number;
    grossMargin: number;
    customerRetention: number;
    forecastAccuracy: number;
    anomalies: number;
  };
  kpiTrend: Array<{ period: string; revenue: number; margin: number }>;
  segmentMix: Array<{ segment: string; value: number; color: string }>;
  insights: Array<{
    id: string;
    title: string;
    description: string;
    impact: string;
    owner: string;
  }>;
  recentActivities: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    occurredAtUtc: string;
  }>;
};
