import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { InventoryErpDashboardOverview } from "./types";

export const INVENTORY_ERP_DASHBOARD_OVERVIEW_ENDPOINT =
  "/api/dashboard/inventory-erp/overview";

const previewData: InventoryErpDashboardOverview = {
  summary: {
    totalStockValue: 684250,
    totalSkus: 936,
    lowStockItems: 28,
    openPurchaseOrders: 14,
    warehouseUtilization: 78.6,
  },
  categoryStock: [
    { category: "Raw materials", stockValue: 214000, items: 184 },
    { category: "Finished goods", stockValue: 286500, items: 342 },
    { category: "Packaging", stockValue: 74500, items: 126 },
    { category: "Spare parts", stockValue: 109250, items: 284 },
  ],
  fulfillmentStatus: [
    { status: "Ready", count: 42, color: "#10b981" },
    { status: "Picking", count: 31, color: "#3b82f6" },
    { status: "Packed", count: 24, color: "#6366f1" },
    { status: "Delayed", count: 7, color: "#f43f5e" },
  ],
  riskItems: [
    {
      id: "risk-1",
      itemName: "Industrial filter cartridge",
      sku: "IFC-2040",
      location: "Warehouse A",
      stockOnHand: 12,
      reorderPoint: 30,
      status: "Critical",
    },
    {
      id: "risk-2",
      itemName: "Control panel relay",
      sku: "CPR-118",
      location: "Warehouse B",
      stockOnHand: 21,
      reorderPoint: 35,
      status: "Low",
    },
    {
      id: "risk-3",
      itemName: "Protective carton set",
      sku: "PCS-510",
      location: "Warehouse A",
      stockOnHand: 64,
      reorderPoint: 90,
      status: "Low",
    },
    {
      id: "risk-4",
      itemName: "Motor assembly kit",
      sku: "MAK-703",
      location: "Warehouse C",
      stockOnHand: 8,
      reorderPoint: 20,
      status: "Critical",
    },
  ],
  purchaseOrders: [
    {
      id: "po-1",
      supplier: "Prime Components",
      reference: "PO-2026-0142",
      status: "In transit",
      expectedAtUtc: "2026-05-27T08:00:00Z",
      value: 46500,
    },
    {
      id: "po-2",
      supplier: "Northline Supply",
      reference: "PO-2026-0145",
      status: "Awaiting confirmation",
      expectedAtUtc: "2026-05-30T08:00:00Z",
      value: 38200,
    },
    {
      id: "po-3",
      supplier: "Metro Packaging",
      reference: "PO-2026-0148",
      status: "Confirmed",
      expectedAtUtc: "2026-06-02T08:00:00Z",
      value: 21900,
    },
  ],
  supplierPerformance: [
    { supplier: "Prime Components", onTimeRate: 96, openOrders: 4 },
    { supplier: "Northline Supply", onTimeRate: 89, openOrders: 6 },
    { supplier: "Metro Packaging", onTimeRate: 93, openOrders: 2 },
  ],
  recentActivities: [
    {
      id: "activity-1",
      title: "Stock transfer completed",
      description: "Finished goods moved from Warehouse A to Warehouse C.",
      type: "Transfer",
      occurredAtUtc: "2026-05-22T11:20:00Z",
    },
    {
      id: "activity-2",
      title: "Purchase order confirmed",
      description: "Metro Packaging confirmed PO-2026-0148.",
      type: "Purchasing",
      occurredAtUtc: "2026-05-22T07:45:00Z",
    },
    {
      id: "activity-3",
      title: "Reorder alert triggered",
      description: "Motor assembly kit dropped below reorder point.",
      type: "Inventory",
      occurredAtUtc: "2026-05-21T15:35:00Z",
    },
  ],
};

export async function getInventoryErpDashboardOverview() {
  if (!isApiEnabled()) {
    return previewData;
  }

  try {
    const response = await apiClient.get<InventoryErpDashboardOverview>(
      INVENTORY_ERP_DASHBOARD_OVERVIEW_ENDPOINT
    );

    return response.data;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      return previewData;
    }

    throw error;
  }
}
