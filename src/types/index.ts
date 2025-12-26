// User roles
export type UserRole = 'pi_creator' | 'audit' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Transaction status
export type TransactionStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export type ProcessStep = 
  | 'proforma_invoice'
  | 'lc_check'
  | 'booking'
  | 'vehicle_register'
  | 'si_generation'
  | 'bl_check'
  | 'bv_check'
  | 'insurance_check'
  | 'commercial_invoice'
  | 'bencer';

export interface Transaction {
  id: string;
  createdAt: string;
  status: TransactionStatus;
  currentProcess: ProcessStep;
  proformaInvoiceId?: string;
  assignedAuditId?: string;
  assignedPiCreatorId?: string;
}

// Pro-forma Invoice
export interface Product {
  id: string;
  description: string;
  unit: string;
  amountUSD: number;
  unitPrice: number;
}

export interface ProformaInvoice {
  id: string;
  date: string;
  consignee: string;
  notifyParty: string;
  shipper: string;
  totalPrice: number;
  products: Product[];
  status: 'pending' | 'accepted' | 'rejected';
  transactionId?: string;
}

// LC Document
export interface LCDocument {
  id: string;
  dateOfIssue: string;
  beneficiary: string;
  bankName: string;
  application: string;
  descriptionOfGoods: string;
  moreThan3Years: boolean;
  asPerProforma: string;
  documentNumber: string;
  documentsRequired: string;
  transactionId: string;
  status: 'pending' | 'accepted' | 'rejected';
}

// Booking
export interface Booking {
  id: string;
  carrier: string;
  placeOfReceipt: string;
  portOfLoading: string;
  feeder: string;
  etd: string;
}

// Vehicle Register
export interface VehicleRegister {
  id: string;
  chassisNo: string;
  seat: number;
  year: number;
  engineNo: string;
  vehicleWeight: number;
  transactionId: string;
}

// Audit Trail
export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  entityType: string;
  entityId: string;
}
