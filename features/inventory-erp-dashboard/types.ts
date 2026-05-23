export type InventoryErpSummary = {
  totalStockValue: number;
  totalSkus: number;
  lowStockItems: number;
  openPurchaseOrders: number;
  warehouseUtilization: number;
};

export type InventoryCategoryStock = {
  category: string;
  stockValue: number;
  items: number;
};

export type InventoryFulfillmentStatus = {
  status: string;
  count: number;
  color: string;
};

export type InventoryRiskItem = {
  id: string;
  itemName: string;
  sku: string;
  location: string;
  stockOnHand: number;
  reorderPoint: number;
  status: string;
};

export type InventoryPurchaseOrder = {
  id: string;
  supplier: string;
  reference: string;
  status: string;
  expectedAtUtc: string;
  value: number;
};

export type InventorySupplierPerformance = {
  supplier: string;
  onTimeRate: number;
  openOrders: number;
};

export type InventoryErpActivity = {
  id: string;
  title: string;
  description: string;
  type: string;
  occurredAtUtc: string;
};

export type InventoryErpDashboardOverview = {
  summary: InventoryErpSummary;
  categoryStock: InventoryCategoryStock[];
  fulfillmentStatus: InventoryFulfillmentStatus[];
  riskItems: InventoryRiskItem[];
  purchaseOrders: InventoryPurchaseOrder[];
  supplierPerformance: InventorySupplierPerformance[];
  recentActivities: InventoryErpActivity[];
};
