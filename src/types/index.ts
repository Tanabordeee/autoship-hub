// User roles
export type UserRole = 'pi_creator' | 'audit' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Transaction status
export type TransactionStatus = 'in_progress' | 'completed' | 'rejected';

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
  year:string;
  chassis:string;
  unit_price:number;
}
export interface PiItems{
  id:string;
  unit_price:number;
  amount_in_usd:number;
  description:string;
  item_no:number;
  unit:number;
  pi_id:string;
}
export interface ProformaInvoice {
  id: string;
  date: string;
  consignee: string;
  notifyParty: string;
  shipper: string;
  totalPrice: number;
  bank:string;
  port_of_discharge:string;
  payment_term:string;
  swift_code:string;
  term_condition:string;
  port_of_loading:string;
  pi_id:string;
  customer_confirm:string;
  pi_approver:string;
  user_id?:string;
  lc_id?:string;
  pi_items: PiItems[];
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
