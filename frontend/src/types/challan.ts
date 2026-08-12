export type ChallanStatus = "DRAFT" | "CONFIRMED" | "CANCELLED";

export interface ChallanItem {
  id: string;
  challanId: string;
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  totalQuantity: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  items: ChallanItem[];
}

export interface CreateChallanItemInput {
  productId: string;
  quantity: number;
}

export interface CreateChallanInput {
  customerId: string;
  items: CreateChallanItemInput[];
}

export interface ChallanListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ChallanStatus;
}

export interface ChallanSummary {
  total: number;
  draft: number;
  confirmed: number;
  cancelled: number;
}
