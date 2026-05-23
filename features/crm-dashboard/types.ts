export type CrmDashboardSummary = {
  totalContacts: number;
  activeDeals: number;
  pipelineValue: number;
  conversionRate: number;
  followUpsDue: number;
};

export type CrmPipelineStage = {
  stage: string;
  value: number;
  deals: number;
};

export type CrmLeadSource = {
  source: string;
  leads: number;
  color: string;
};

export type CrmRelationshipHealth = {
  label: string;
  count: number;
  color: string;
};

export type CrmPriorityAccount = {
  id: string;
  company: string;
  contactName: string;
  status: string;
  value: number;
  nextAction: string;
  owner: string;
};

export type CrmActivity = {
  id: string;
  title: string;
  description: string;
  type: string;
  occurredAtUtc: string;
};

export type CrmDashboardOverview = {
  summary: CrmDashboardSummary;
  pipeline: CrmPipelineStage[];
  leadSources: CrmLeadSource[];
  relationshipHealth: CrmRelationshipHealth[];
  priorityAccounts: CrmPriorityAccount[];
  recentActivities: CrmActivity[];
};
