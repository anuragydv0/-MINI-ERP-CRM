export type FollowUpStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface FollowUp {
  id: string;
  customerId: string;
  note: string;
  followUpAt?: string | null;
  status: FollowUpStatus;
  assignedToId?: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: {
    id: string;
    name: string;
    businessName?: string | null;
  };
  assignedTo?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
}

export interface CreateFollowUpInput {
  note: string;
  followUpAt?: string | null;
  assignedToId?: string | null;
}

export interface UpdateFollowUpInput {
  note?: string;
  followUpAt?: string | null;
  assignedToId?: string | null;
}

export interface UpdateFollowUpStatusInput {
  status: FollowUpStatus;
}
