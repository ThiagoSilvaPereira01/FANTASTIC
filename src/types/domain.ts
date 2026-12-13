export type UserRole =
  | 'dona'
  | 'monitor'
  | 'recreador'
  | 'cozinha'
  | 'montagem'
  | 'limpeza';

export type AccessMode = 'dona' | 'funcionario' | 'portal_pais';

export type PartyStatus =
  | 'orcamento'
  | 'confirmada'
  | 'em_montagem'
  | 'em_andamento'
  | 'finalizada'
  | 'cancelada';

export type PaymentStatus = 'pendente' | 'sinal_pago' | 'quitado' | 'atrasado';

export type ChecklistPhase = 'pre_festa' | 'durante' | 'pos_festa';

export type AssetCategory = 'decoracao' | 'brinquedo' | 'mobiliario' | 'equipamento';

export type KitchenMovementType =
  | 'entrada_insumo'
  | 'producao'
  | 'saida_salao'
  | 'sobra'
  | 'desperdicio';

export type ScheduleConfirmation =
  | 'pendente'
  | 'confirmado'
  | 'substituicao_solicitada'
  | 'substituido';

export interface StaffMember {
  id: string;
  fullName: string;
  role: UserRole;
  phone: string;
  pastelTone: 'pink' | 'mint' | 'lavender' | 'butter' | 'sky' | 'peach';
}

export interface ChecklistItem {
  id: string;
  partyId: string;
  phase: ChecklistPhase;
  title: string;
  assignedRole: UserRole;
  isDone: boolean;
  completedBy?: string;
}

export interface InventoryAsset {
  id: string;
  name: string;
  category: AssetCategory;
  totalQuantity: number;
}

export interface AssetAllocation {
  id: string;
  partyId: string;
  assetId: string;
  quantity: number;
}

export interface PartyEvent {
  id: string;
  clientId: string;
  title: string;
  theme: string;
  eventDate: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  address: string;
  guestCount: number;
  childrenCount: number;
  guardianName: string;
  guardianPhone: string;
  dietaryRestrictions: string;
  observations: string;
  packageName: string;
  totalValue: number;
  paidValue: number;
  paymentStatus: PaymentStatus;
  status: PartyStatus;
  portalCode: string;
}

export interface KitchenItem {
  id: string;
  name: string;
  category: 'salgados' | 'doces' | 'bebidas' | 'descartaveis' | 'insumos';
  unit: string;
  currentStock: number;
  minStock: number;
  expirationDate: string; // YYYY-MM-DD
  supplierName: string;
}

export interface KitchenMovement {
  id: string;
  itemId: string;
  itemName: string;
  partyId?: string;
  partyTitle?: string;
  type: KitchenMovementType;
  quantity: number;
  unit: string;
  batchLabel: string;
  recordedBy: string;
  timestamp: string;
  notes?: string;
}

export interface StaffSchedule {
  id: string;
  partyId: string;
  staffId: string;
  assignedRole: UserRole;
  taskSummary: string;
  confirmation: ScheduleConfirmation;
  substitutionNote?: string;
}

export interface TeamNotice {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  author: string;
}

export interface ClientProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
}

export interface ParentRsvp {
  id: string;
  partyId: string;
  guestName: string;
  adults: number;
  children: number;
  allergies: string;
  confirmedAt: string;
}
