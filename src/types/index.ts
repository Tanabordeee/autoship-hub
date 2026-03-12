// User roles
export type UserRole = 'employee' | 'admin';

export interface User {
  id: string;
  email: string;
  password?:string;
  role: UserRole;
  name:string;
}

// Transaction status
export type TransactionStatus = 'pending' | 'in_progress' | 'completed' | 'rejected' | 'approved';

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
  id: number;
  status: TransactionStatus;
  current_process: ProcessStep;
  createdAt?: string;
  lc_id?: number | null;
  si_id?: number | null;
  bl_id?: number | null;
  insurance_id?: number | null;
  commercial_invoice_id?: number | null;
  bencer_id?: number | null;
  booking_id?: number | null;
  vehicle_register_id?: number | null;
  bv_id?: number | null;
  proforma_invoice_id?: number | null;
  assignedEmployeeId?: string;
  pi_id?: string;
  proforma_invoice?: ProformaInvoice;
}

// Pro-forma Invoice
export interface Product {
  id: string;
  year:string;
  chassis:string;
  unit_price:number;
}
export interface PiItems {
  id: string;
  unit_price: number;
  amount_in_usd: number;
  description: string;
  item_no: number;
  unit: number;
  pi_id: string;
  year_of_manufacture: string;
  chassis: string;
  hs_code: string;
  parent_items?: number; // Plural as per user preference
  item_type?: string;

  // Detailed fields to match PiItemForm and ExampleInvoice usage
  freight_desc?: string;
  freight_unit?: number;
  freight_unit_price?: number;
  freight_amount?: number;

  insurance_desc?: string;
  insurance_unit?: number;
  insurance_unit_price?: number;
  insurance_amount?: number;
}

export interface OCRBox {
  text: string;
  score: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OCRPage {
  page: number;
  page_width: number;
  page_height: number;
  boxes: OCRBox[];
}
export interface ProformaInvoice {
  id: string; // Internal frontend ID or mapping to pi_id
  pi_id: string;
  date: string;
  consignee: string; // Display name
  consignee_name?: string; // Backend name
  notifyParty: string; // Display name
  notify_party_name?: string; // Backend name
  shipper: string;
  totalPrice: number; // Display name
  total_price?: number; // Backend name
  bank: string;
  port_of_discharge: string;
  payment_term: string;
  account_number: string;
  swift_code: string;
  term_condition: string;
  port_of_loading: string;
  customer_confirm: string;
  pi_approver: string;
  user_id?: string;
  lc_id?: string;
  pi_items: PiItems[];
  status: "pending" | "approved" | "rejected";
  transaction_id?: string;
  current_process?: string;
  // Added to match backend list DTO keys from ProformaInvoice.get_all
  invoice_id?: string;
  customer?: string;
  location?: string;
  total?: number;
}

// Backend Payload Types
export interface PiItemCreate {
  description: string;
  item_no: number;
  unit: number;
  unit_price: number;
  amount_in_usd: number;
  parent_items?: number;
  item_type?: string;
}

export interface CreateProformaInvoicePayload {
  pi_id: string;
  date: string;
  shipper: string;
  consignee_name: string;
  notify_party_name: string;
  port_of_loading: string;
  port_of_discharge: string;
  payment_term: string;
  term_condition: string;
  bank: string;
  account_number: string;
  swift_code: string;
  total_price: number;
  pi_approver: string;
  items: PiItemCreate[];
}

export interface ApproveProformaInvoicePayload {
  approver: string;
}

// LC Document
// LC Document
export interface LCItem {
  item_no: number;
  description: string;
}

export interface LCGoodsDescription {
  full_text: string;
  items: LCItem[];
}

export interface LCAnnexure {
  code?: string;
  text: string;
}

export interface LCDocumentItem {
  item_no: number;
  doc_type: string;
  conditions: string;
  annexures?: LCAnnexure[];
}

export interface LCDocumentRequired {
  items: LCDocumentItem[];
}


export interface LCDocument {
  id?: string;
  lc_no: string;
  beneficiary_59: string;
  applicant_50: string;
  date_of_issue_31c: string;
  date_and_place_of_expiry_31d: string;
  docmentary_credit_number_20: string;
  sequence_of_total_27: string;
  form_of_documentary_credit_40a: string;
  applicable_rules_40e: string;
  currency_code_32b: string;
  available_with_41d: string;
  partial_shipments_43p: string;
  transhipment_43t: string;
  port_of_loading_of_departure_44e: string;
  port_of_discharge_44f: string;
  latest_date_of_shipment_44c: string;
  description_of_good_45a_45b: LCGoodsDescription;
  document_require_46a: LCDocumentRequired;
  additional_conditions_47a: string;
  charges_71d: string;
  period_for_presentation_in_days_48: string;
  confirmation_instructions_49: string;
  instructions_to_the_paying_accepting_negotiating_bank_78: string;
  
  pdf_path?: string;
  pdf_url?: string;
  version?: number;
  user_id?: string;

  // Additional fields that might be used
  sender_reference_20?: string;
  receiver_reference_21?: string;
  issuing_bank_reference_23?: string;
  issuing_bank_52a?: string;
  number_of_amendment_26e?: string;
  date_of_amendment_30?: string;
  purpose_of_message_22a?: string;
  applicant_bank_51d?: string;
  drafts_at_42c?: string;
  drawee_42a?: string;
}

// Booking
export interface BookingType {
  id: string;
  at_before:string;
  booking_no:string;
  date:string;
  user_id?:string;
  cut_off_vgm:string;
  cut_off_si:string;
  name:string;
  etd:string;
  fob_at_quantities:string;
  consignee:string;
  return_date:string;
  cy_date:string;
  cy_at:string;
  carrier:string;
  closing_date:string;
  port_of_disch:string;
  shipper:string;
  port_of_del:string;
  return_yard:string;
  port_of_loading:string;
  eta_dest:string;
  feeder:string;
  place_of_rec:string;
  paperless_code:string;
  lc_id:string;
  carrier_booking_no?: string;
  fob_at?: string;
  quantity?: string;
  vessel?: string;
  ts_port?: string;
  final_destn?: string;
  first_date_return?: string;
  booking_name?: string;
}

// Vehicle Register
export interface VehicleRegisterType {
  model_year:string;
  characteristics:string;
  car_engine:string;
  chassis_no: string;
  colour:string;
  total_weight:number;
  vehicle_weight:number;
  date_of_registration:string;
  type_car:string;
  registration_no:string;
  vehicle_make:string;
  province:string;
  model:string;
  fuel_type:string;
  seat: number;
  engine_no: string;
  lc_id?:string;
  user_id?:string;
  chassis?:string;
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

export interface BLType{
  bl_number:string;
  jo_number:string;
  shipper:string;
  consignee:string;
  notify_party:string;
  place_of_receipt:string;
  port_of_loading:string;
  port_of_discharge:string;
  ocean_vessel:string;
  place_of_delivery:string;
  freight_payable_at:string;
  number_of_original_bs:string;
  gross_weight:string;
  measurement:string;
  cy_cf:string;
  description_of_good:string;
  container:string;
  seal_no:string;
  size_no:string;
}
export interface bv_mismatch {
  page:number;
  found:string;
  expected:string;
}
export interface BVType{
  type_of_vehicle:string;
  make:string;
  model:string;
  seat:string;
  commonly_called:string;
  manufacture_grade:string;
  body_colour:string;
  fuel_type:string;
  year_of_manufacture:string;
  inspection_mileage:string;
  engine_capacity:string;
  engine_no:string;
  driving_system:string;
  marks_of_accident_on_chassis:string;
  condition_of_chassis:string;
  country_of_origin:string;
  lc_no?:string;
  year_month_of_first_registration:string;
  code_no:string;
  date:string;
  bv_ref_no:string;
  lc_id?:string;
  version_bv:number;
  chassis_no:string;
  bv_mismatch_pages: bv_mismatch[];
}

export interface InsuranceType {
  date_of_issue: string;
  additional_conditional: string;
  the_letter_of_credit_number: string;
  voyage: string;
  engine: string;
  date: string;
  commercial_invoice_no: string;
  sailing_on_or_about: string;
  bank: string;
  vessel: string;
  chassis_no: string;
  certificate_no: string;
  special_condition_and_warranties: string;
  subject_matter_insured: string;
  invoice_no: string;
  name: string;
  name_of_insured: string;
}

export type PiItemForm = {
  description: string;
  unit: number;
  unit_price: number;
  amount_in_usd: number;

  year_of_manufacture: string;
  chassis: string;
  hs_code: string;

  freight_desc?: string;
  freight_unit?: number;
  freight_unit_price?: number;
  freight_amount?: number;

  insurance_desc?: string;
  insurance_unit?: number;
  insurance_unit_price?: number;
  insurance_amount?: number;
};