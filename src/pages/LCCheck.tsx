import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileCheck, AlertCircle, FileOutput, ArrowBigRight } from 'lucide-react';
import { useState } from 'react';
import { LCDocument } from '@/types';
import lc1 from "@/assets/lc1.jpg"
import lc2 from "@/assets/lc2.jpg"
import lc3 from "@/assets/lc3.jpg"
import { Textarea } from '@/components/ui/textarea';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
interface LinkedPI {
  pi_no: string;
  remark?: string;
}
const MOCK_PI_OPTIONS = [
  { pi_no: 'PI-2024-001', customer: 'Customer A' },
  { pi_no: 'PI-2024-002', customer: 'Customer B' },
  { pi_no: 'PI-2024-003', customer: 'Customer C' },
];

// Mock Data for Comparison
const MOCK_PI_COMPARISON = {
  shipper: 'GLOBAL EXPORT SYSTEMS INC.', // matches beneficiary_59
  consignee: 'MOCK IMPORT CO., LTD.', // matches applicant_61
  port_of_loading: 'SHANGHAI', // matches 44E
  port_of_discharge: 'BANGKOK', // matches 44F
  date: '2024-01-14', // matches 31C
  items: [
    `01 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`,
    `02 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`
  ]
};

export default function LCCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<LCDocument | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const [img, setImg] = useState([lc1, lc2, lc3])
  const { setActiveProcess } = useProcess();
  const [linkedPIs, setLinkedPIs] = useState<LinkedPI[]>([]);
  const [newPiNo, setNewPiNo] = useState("");

  const checkMatch = (value: string | undefined, expected: string) => {
    if (!value) return false;
    return value.trim() === expected.trim();
  };

  const addLinkedPI = () => {
    if (!newPiNo.trim()) return;

    // กันซ้ำ
    if (linkedPIs.some((pi) => pi.pi_no === newPiNo)) return;

    setLinkedPIs([
      ...linkedPIs,
      { pi_no: newPiNo }
    ]);

    setNewPiNo("");
  };

  const removeLinkedPI = (pi_no: string) => {
    setLinkedPIs(linkedPIs.filter((pi) => pi.pi_no !== pi_no));
  };
  const handleNext = () => {
    navigate("/booking")
    setActiveProcess("booking")
  }
  const handleExtract = () => {
    // Mock extraction
    setExtractedData({
      id: 'LC-MOCK-001',
      beneficiary_59: 'GLOBAL EXPORT SYSTEMS INC.',
      applicant_61: 'MOCK IMPORT CO., LTD.',
      a_description_of_good_45A: {
        items: [
          {
            item_no: 1,
            description: `01 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`
          },
          {
            item_no: 2,
            description: `02 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM 
LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
CHASSIS NO : MR2A78BF104070317
YEAR : 2025
CIF ANY PORT IN SRI LANKA
H.S. CODE. 8703.40.35
UNIT PRICE 19,283`
          }
        ]
      },
      version: 1,
      date_of_issue_32C: '2024-01-15',
      lc_no: 'LC-2024-8899',
      document_require_46A: {
        "raw": "DOCUMENTS REQUIRED ... (continued)",
        "items": [
          {
            "item_no": 1,
            "doc_type": "INVOICE",
            "conditions": "MANUALLY SIGNED INVOICES IN FOUR FOLD ..."
          },
          {
            "item_no": 2,
            "doc_type": "BILL_OF_LADING",
            "conditions": "FULL SET OF CLEAN ON-BOARD MARINE BILLS OF LADING ..."
          },
          {
            "item_no": 3,
            "doc_type": "INSURANCE",
            "conditions": "INSURANCE POLICIES OR CERTIFICATES IN TWO FOLD"
          },
          {
            "item_no": 4,
            "doc_type": "CERTIFICATE_OF_REGISTRATION",
            "conditions": "CERTIFICATE OF REGISTRATION WITHOUT ANY ALTERATIONS. THE STAMP OF THE NEGOTIATING/PRESENTING BANK IN THE COUNTRY OF EXPORT SHOULD BE PLACED ON THIS DOCUMENT."
          },
          {
            "item_no": 5,
            "doc_type": "TRANSLATION",
            "conditions": "CERTIFIED ENGLISH TRANSLATION OF THE ORIGINAL CERTIFICATE OF REGISTRATION (IF APPLICABLE). THE STAMP OF THE NEGOTIATING/PRESENTING BANK IN THE COUNTRY OF EXPORT SHOULD BE PLACED ON THIS DOCUMENT."
          },
          {
            "item_no": 6,
            "doc_type": "INSPECTION_CERTIFICATE",
            "issuer": "BUREAU VERITAS THAILAND",
            "conditions": "ORIGINAL CERTIFICATE OF PRE SHIPMENT INSPECTION / EXPORT INSPECTION CERTIFICATE INDICATING YEAR OF MANUFACTURE AND STATING THAT MOTOR VEHICLE COMPLY WITH THE EMISSIONS STANDARDS AND SAFETY MEASURES/STANDARDS GIVEN UNDER FIELD 46A.",
            "annexures": [
              "CERTIFIED COPY OF CERTIFICATE OF REGISTRATION",
              "CONDITION REPORT WITH COMPLETE DESCRIPTION OF VEHICLE",
              "AUTOMATIC TRANSMISSION (IF APPLICABLE)",
              "ANTI-LOCKING BRAKE SYSTEM",
              "STANDARD AIR BAGS",
              "THREE POINT SEAT BELTS",
              "ODOMETER READING"
            ]
          },
          {
            "item_no": 7,
            "doc_type": "INSPECTION_CERTIFICATE",
            "conditions": "CERTIFIED COPY OF PRE SHIPMENT INSPECTION / EXPORT INSPECTION CERTIFICATE."
          }
        ]
      },
      documentary_credit_number_20: 'DC-2024-8899',
      port_of_loading_of_departure_44E: 'SHANGHAI',
      sequence_of_total_27: '1/1',
      form_of_documentary_credit_40A: 'IRREVOCABLE',
      applicable_rules_40E: 'UCP 600',
      date_and_place_of_expiry_31D: '2024-07-15 CHINA',
      currency_code_32B: 'USD',
      avaliable_with_41D: 'ANY BANK',
      partial_shipments_43P: 'ALLOWED',
      transhipment_43T: 'ALLOWED',
      port_of_discharge_44F: 'BANGKOK',
      latest_date_of_shipment_44C: '2024-06-30',
      charges_71D: 'BENEFICIARY',
      additional_conditions_47A: 'NONE',
      period_for_presentation_in_days_48: '21',
      confirmation_instructions_49: 'WITHOUT',
      instructions_to_the_paying_accepting_negotiating_bank_78: 'PAY UPON RECEIPT',
      Date_of_issue_31C: '2024-01-14',
      sender_reference_20: 'REF-SENDER-001',
      receiver_reference_21: 'REF-RECEIVER-002',
      issuing_bank_reference_23: 'REF-BANK-003',
      issuing_bank_52A: 'BANK OF CHINA',
      number_of_amendment_26E: '1',
      date_of_amendment_30: '2024-02-01',
      purpose_of_message_22A: 'ISSUANCE',
      applicant_bank_51D: 'BANGKOK BANK',
      drafts_at_42C: 'AT SIGHT',
      drawee_42A: 'VICTORY BANK',
    });
  };

  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">LC Check</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร LC" : "Upload and verify Letter of Credit documents"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร LC" : "Upload LC Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อแยกและตรวจสอบข้อมูล LC" : "Upload a PDF file to extract and verify LC information"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="lc-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="lc-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-muted-foreground">PDF files only</p>
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <FileCheck className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button onClick={handleExtract}>{lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data"}</Button>
              </div>
            )}

            {extractedData && (
              <div className="flex gap-5  justify-between items-start">
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lc_no">LC No</Label>
                      <Input
                        id="lc_no"
                        value={extractedData.lc_no}
                        onChange={(e) => setExtractedData({ ...extractedData, lc_no: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="documentary_credit_number_20">Credit Number (20)</Label>
                      <Input
                        id="documentary_credit_number_20"
                        value={extractedData.documentary_credit_number_20}
                        onChange={(e) => setExtractedData({ ...extractedData, documentary_credit_number_20: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="date_of_issue_32C" className="flex items-center gap-2">
                        <span>Date of Issue (32C)</span>
                      </label>
                      <Input
                        id="date_of_issue_32C"
                        type="date"
                        value={extractedData.date_of_issue_32C}
                        onChange={(e) => setExtractedData({ ...extractedData, date_of_issue_32C: e.target.value })}
                        className={!checkMatch(extractedData.date_of_issue_32C, MOCK_PI_COMPARISON.date) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.date_of_issue_32C, MOCK_PI_COMPARISON.date) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.date}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date_and_place_of_expiry_31D">Date/Place Expiry (31D)</Label>
                      <Input
                        id="date_and_place_of_expiry_31D"
                        value={extractedData.date_and_place_of_expiry_31D}
                        onChange={(e) => setExtractedData({ ...extractedData, date_and_place_of_expiry_31D: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="applicant_61" className="flex items-center gap-2">
                        <span>Applicant (61)</span>
                      </label>
                      <Input
                        id="applicant_61"
                        value={extractedData.applicant_61}
                        onChange={(e) => setExtractedData({ ...extractedData, applicant_61: e.target.value })}
                        className={!checkMatch(extractedData.applicant_61, MOCK_PI_COMPARISON.consignee) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.applicant_61, MOCK_PI_COMPARISON.consignee) && (
                        <span className="text-xs text-red-500">From PI Consignee: {MOCK_PI_COMPARISON.consignee}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="beneficiary_59" className="flex items-center gap-2">
                        <span>Beneficiary (59)</span>
                      </label>
                      <Input
                        id="beneficiary_59"
                        value={extractedData.beneficiary_59}
                        onChange={(e) => setExtractedData({ ...extractedData, beneficiary_59: e.target.value })}
                        className={!checkMatch(extractedData.beneficiary_59, MOCK_PI_COMPARISON.shipper) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.beneficiary_59, MOCK_PI_COMPARISON.shipper) && (
                        <span className="text-xs text-red-500">From PI Shipper: {MOCK_PI_COMPARISON.shipper}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency_code_32B">Currency (32B)</Label>
                      <Input
                        id="currency_code_32B"
                        value={extractedData.currency_code_32B}
                        onChange={(e) => setExtractedData({ ...extractedData, currency_code_32B: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="latest_date_of_shipment_44C">Latest Date of Shipment (44C)</Label>
                      <Input
                        id="latest_date_of_shipment_44C"
                        value={extractedData.latest_date_of_shipment_44C}
                        onChange={(e) => setExtractedData({ ...extractedData, latest_date_of_shipment_44C: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="port_of_loading_of_departure_44E" className="flex items-center gap-2">
                        <span>Port of Loading (44E)</span>
                      </label>
                      <Input
                        id="port_of_loading_of_departure_44E"
                        value={extractedData.port_of_loading_of_departure_44E}
                        onChange={(e) => setExtractedData({ ...extractedData, port_of_loading_of_departure_44E: e.target.value })}
                        className={!checkMatch(extractedData.port_of_loading_of_departure_44E, MOCK_PI_COMPARISON.port_of_loading) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.port_of_loading_of_departure_44E, MOCK_PI_COMPARISON.port_of_loading) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.port_of_loading}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="port_of_discharge_44F" className="flex items-center gap-2">
                        <span>Port of Discharge (44F)</span>
                      </label>
                      <Input
                        id="port_of_discharge_44F"
                        value={extractedData.port_of_discharge_44F}
                        onChange={(e) => setExtractedData({ ...extractedData, port_of_discharge_44F: e.target.value })}
                        className={!checkMatch(extractedData.port_of_discharge_44F, MOCK_PI_COMPARISON.port_of_discharge) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.port_of_discharge_44F, MOCK_PI_COMPARISON.port_of_discharge) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.port_of_discharge}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="Date_of_issue_31C" className="flex items-center gap-2">
                        <span>Date of Issue (31C)</span>
                      </label>
                      <Input
                        id="Date_of_issue_31C"
                        type="date"
                        value={extractedData.Date_of_issue_31C || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, Date_of_issue_31C: e.target.value })}
                        className={!checkMatch(extractedData.Date_of_issue_31C, MOCK_PI_COMPARISON.date) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                      />
                      {!checkMatch(extractedData.Date_of_issue_31C, MOCK_PI_COMPARISON.date) && (
                        <span className="text-xs text-red-500">From PI: {MOCK_PI_COMPARISON.date}</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sender_reference_20">Sender Reference (20)</Label>
                      <Input
                        id="sender_reference_20"
                        value={extractedData.sender_reference_20 || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, sender_reference_20: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="receiver_reference_21">Receiver Reference (21)</Label>
                      <Input
                        id="receiver_reference_21"
                        value={extractedData.receiver_reference_21 || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, receiver_reference_21: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="issuing_bank_reference_23">Issuing Bank Ref (23)</Label>
                      <Input
                        id="issuing_bank_reference_23"
                        value={extractedData.issuing_bank_reference_23 || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, issuing_bank_reference_23: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="issuing_bank_52A">Issuing Bank (52A)</Label>
                      <Input
                        id="issuing_bank_52A"
                        value={extractedData.issuing_bank_52A || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, issuing_bank_52A: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="number_of_amendment_26E">Amenment No (26E)</Label>
                      <Input
                        id="number_of_amendment_26E"
                        value={extractedData.number_of_amendment_26E || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, number_of_amendment_26E: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date_of_amendment_30">Date of Amendment (30)</Label>
                      <Input
                        id="date_of_amendment_30"
                        type="date"
                        value={extractedData.date_of_amendment_30 || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, date_of_amendment_30: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="purpose_of_message_22A">Purpose (22A)</Label>
                      <Input
                        id="purpose_of_message_22A"
                        value={extractedData.purpose_of_message_22A || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, purpose_of_message_22A: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="applicant_bank_51D">Applicant Bank (51D)</Label>
                      <Input
                        id="applicant_bank_51D"
                        value={extractedData.applicant_bank_51D || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, applicant_bank_51D: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="drafts_at_42C">Drafts at (42C)</Label>
                      <Input
                        id="drafts_at_42C"
                        value={extractedData.drafts_at_42C || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, drafts_at_42C: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="drawee_42A">Drawee (42A)</Label>
                      <Input
                        id="drawee_42A"
                        value={extractedData.drawee_42A || ''}
                        onChange={(e) => setExtractedData({ ...extractedData, drawee_42A: e.target.value })}
                      />
                    </div>
                    {/* Missing fields as TextAreas */}
                    <div className="space-y-2">
                      <Label htmlFor="sequence_of_total_27">Sequence of Total (27)</Label>
                      <Textarea
                        id="sequence_of_total_27"
                        value={extractedData.sequence_of_total_27}
                        onChange={(e) => setExtractedData({ ...extractedData, sequence_of_total_27: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="form_of_documentary_credit_40A">Form of Documentary Credit (40A)</Label>
                      <Textarea
                        id="form_of_documentary_credit_40A"
                        value={extractedData.form_of_documentary_credit_40A}
                        onChange={(e) => setExtractedData({ ...extractedData, form_of_documentary_credit_40A: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="applicable_rules_40E">Applicable Rules (40E)</Label>
                      <Textarea
                        id="applicable_rules_40E"
                        value={extractedData.applicable_rules_40E}
                        onChange={(e) => setExtractedData({ ...extractedData, applicable_rules_40E: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="avaliable_with_41D">Available With (41D)</Label>
                      <Textarea
                        id="avaliable_with_41D"
                        value={extractedData.avaliable_with_41D}
                        onChange={(e) => setExtractedData({ ...extractedData, avaliable_with_41D: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="partial_shipments_43P">Partial Shipments (43P)</Label>
                      <Textarea
                        id="partial_shipments_43P"
                        value={extractedData.partial_shipments_43P}
                        onChange={(e) => setExtractedData({ ...extractedData, partial_shipments_43P: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="transhipment_43T">Transhipment (43T)</Label>
                      <Textarea
                        id="transhipment_43T"
                        value={extractedData.transhipment_43T}
                        onChange={(e) => setExtractedData({ ...extractedData, transhipment_43T: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="charges_71D">Charges (71D)</Label>
                      <Textarea
                        id="charges_71D"
                        value={extractedData.charges_71D}
                        onChange={(e) => setExtractedData({ ...extractedData, charges_71D: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="period_for_presentation_in_days_48">Period for Presentation (48)</Label>
                      <Textarea
                        id="period_for_presentation_in_days_48"
                        value={extractedData.period_for_presentation_in_days_48}
                        onChange={(e) => setExtractedData({ ...extractedData, period_for_presentation_in_days_48: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="confirmation_instructions_49">Confirmation Instructions (49)</Label>
                      <Textarea
                        id="confirmation_instructions_49"
                        value={extractedData.confirmation_instructions_49}
                        onChange={(e) => setExtractedData({ ...extractedData, confirmation_instructions_49: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="instructions_to_the_paying_accepting_negotiating_bank_78">Instructions to Bank (78)</Label>
                      <Textarea
                        id="instructions_to_the_paying_accepting_negotiating_bank_78"
                        value={extractedData.instructions_to_the_paying_accepting_negotiating_bank_78}
                        onChange={(e) => setExtractedData({ ...extractedData, instructions_to_the_paying_accepting_negotiating_bank_78: e.target.value })}
                        className="resize-none"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="additional_conditions_47A">Additional Conditions (47A)</Label>
                      </div>
                      <Textarea
                        id="additional_conditions_47A"
                        value={extractedData.additional_conditions_47A}
                        onChange={(e) => setExtractedData({ ...extractedData, additional_conditions_47A: e.target.value })}
                        className="resize-none h-32"
                      />
                    </div>
                    <div className="space-y-4 col-span-2">
                      <Label>Description of Goods (45A)</Label>
                      <div className="space-y-4">
                        {extractedData.a_description_of_good_45A.items?.map((item, index) => (
                          <div key={index} className="space-y-2 p-4 border rounded-md">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-base">Item {item.item_no}</span>
                            </div>
                            <Textarea
                              value={item.description}
                              onChange={(e) => {
                                const newItems = [...extractedData.a_description_of_good_45A.items];
                                newItems[index] = { ...newItems[index], description: e.target.value };
                                setExtractedData({
                                  ...extractedData,
                                  a_description_of_good_45A: { items: newItems }
                                });
                              }}
                              className={`resize-none h-32 font-mono text-sm ${!checkMatch(item.description, MOCK_PI_COMPARISON.items[index])
                                ? "border-red-500 bg-red-50"
                                : "border-green-500 bg-green-50"
                                }`}
                            />
                            {!checkMatch(item.description, MOCK_PI_COMPARISON.items[index]) && (
                              <div className="text-xs text-red-500 mt-1 p-2 bg-white rounded border border-red-200">
                                <p className="font-bold underline mb-1">Mismatch with PI:</p>
                                <pre className="whitespace-pre-wrap font-mono relative">
                                  {MOCK_PI_COMPARISON.items[index] || "No corresponding item in PI"}
                                </pre>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4 col-span-2">
                      <Label>Documents Required (46A)</Label>
                      <div className="space-y-4">
                        {extractedData.document_require_46A.items?.map((item, index) => (
                          <div key={index} className="space-y-4 p-4">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-base">
                                {item.doc_type.replace(/_/g, ' ')}
                              </span>
                              {item.item_no && (
                                <span className="text-xs px-2 py-1 bg-muted rounded">
                                  Item {item.item_no}
                                </span>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Textarea
                                id="conditions"
                                value={item.conditions}
                                onChange={(e) => setExtractedData({ ...extractedData, document_require_46A: { ...extractedData.document_require_46A, items: extractedData.document_require_46A.items.map((i, idx) => idx === index ? { ...i, conditions: e.target.value } : i) } })}
                                className="resize-none h-32"
                              />

                              {item.issuer && (
                                <div>
                                  <span className="font-medium text-sm">Issuer</span>
                                  <Textarea
                                    id="issuer"
                                    value={item.issuer}
                                    onChange={(e) => setExtractedData({ ...extractedData, document_require_46A: { ...extractedData.document_require_46A, items: extractedData.document_require_46A.items.map((i, idx) => idx === index ? { ...i, issuer: e.target.value } : i) } })}
                                    className="resize-none h-32 mt-2"
                                  />
                                </div>
                              )}
                              {item.annexures && item.annexures.length > 0 && (
                                <div>
                                  <span className="font-medium text-sm">Annexures:</span>
                                  <Textarea
                                    id="annexures"
                                    value={item.annexures ? item.annexures.join('\n') : ''}
                                    onChange={(e) => setExtractedData({ ...extractedData, document_require_46A: { ...extractedData.document_require_46A, items: extractedData.document_require_46A.items.map((i, idx) => idx === index ? { ...i, annexures: e.target.value.split('\n') } : i) } })}
                                    className="resize-none h-32 mt-2"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORIGINAL LC</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5">
                    {img.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt="PI Example"
                        className="w-full h-full object-contain"
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}
            {/* ADD PI */}
            <div className="flex gap-2">
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={newPiNo}
                onChange={(e) => setNewPiNo(e.target.value)}
              >
                <option value="">{lang === "th" ? "เลือก PI เพิ่มเติมที่เกี่ยวข้อง (ถ้ามี)" : "Select additional PI (if any)"}</option>
                {MOCK_PI_OPTIONS.map((pi) => (
                  <option key={pi.pi_no} value={pi.pi_no}>
                    {pi.pi_no} — {pi.customer}
                  </option>
                ))}
              </select>

              <Button onClick={addLinkedPI} disabled={!newPiNo}>
                {lang === "th" ? "เพิ่ม" : "Add"}
              </Button>
            </div>

            {/* LIST PI */}
            {linkedPIs.length > 0 && (
              <div className="space-y-2">
                {linkedPIs.map((pi) => (
                  <div
                    key={pi.pi_no}
                    className="flex items-center justify-between border rounded-md p-3"
                  >
                    <span className="font-medium">{pi.pi_no}</span>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeLinkedPI(pi.pi_no)}
                    >
                      {lang === "th" ? "ลบ" : "Remove"}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Button className='w-full' disabled={!extractedData}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
                </p>
              </div>
              <Button className='w-[30%] bg-green-500 hover:bg-green-600' disabled={!extractedData}>EXPORT EXCEL <FileOutput className="h-5 w-5" /></Button>
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <Button className="w-[30%]" disabled={!extractedData} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"} <ArrowBigRight className="ml-2 h-4 w-4" /></Button>
        </div>
      </div>
    </AppLayout >
  );
}
