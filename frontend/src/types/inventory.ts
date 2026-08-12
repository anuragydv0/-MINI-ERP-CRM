export type StockMovementType = "IN" | "OUT";

export interface StockMovement {
  id: string;
  productId: string;
  quantity: number;
  type: StockMovementType;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface StockInInput {
  quantity: number;
  reason: string;
}

export interface StockOutInput {
  quantity: number;
  reason: string;
}
