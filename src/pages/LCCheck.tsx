import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileCheck, AlertCircle, FileOutput, ArrowBigRight } from 'lucide-react';
import { useState } from 'react';
import { LCDocument } from '@/types';
import lc1Pdf from "@/assets/lc_1.pdf"
import lc2Pdf from "@/assets/lc_2.pdf"
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { LCForm } from '@/components/lc-check/LCForm';

interface LinkedPI {
  pi_no: string;
  remark?: string;
}
const MOCK_PI_OPTIONS = [
  { pi_no: 'PI-2024-001', customer: 'Customer A' },
  { pi_no: 'PI-2024-002', customer: 'Customer B' },
  { pi_no: 'PI-2024-003', customer: 'Customer C' },
];

export default function LCCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<LCDocument | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const [docs, setDocs] = useState([lc1Pdf, lc2Pdf])
  const { setActiveProcess } = useProcess();
  const [linkedPIs, setLinkedPIs] = useState<LinkedPI[]>([]);
  const [newPiNo, setNewPiNo] = useState("");

  // Versioning State
  const [history, setHistory] = useState<LCDocument[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0); // 0 means current/latest if history is empty, or the index in history + latest

  //... (skip unchanged lines)



  const addLinkedPI = () => {
    if (!newPiNo.trim()) return;
    if (linkedPIs.some((pi) => pi.pi_no === newPiNo)) return;
    setLinkedPIs([...linkedPIs, { pi_no: newPiNo }]);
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
    if (extractedData) {
      // Mock re-upload / new version
      // Save current extractedData to history
      const newHistory = [...history, extractedData];
      setHistory(newHistory);

      const nextVersion = newHistory.length + 1;

      // Mock different data for the new version
      // We'll base it on the previous but change some fields to simulate "new extraction" or updates
      setExtractedData({
        ...extractedData,
        version: nextVersion + 1,
        lc_no: `LC-2024-8899-V${nextVersion + 1}`,
        beneficiary_59: 'GLOBAL EXPORT SYSTEMS INC. (UPDATED)',
        date_of_issue_32C: '2024-01-20',
        a_description_of_good_45A: {
          ...extractedData.a_description_of_good_45A,
          items: extractedData.a_description_of_good_45A.items?.map(item => ({
            ...item,
            description: item.description.replace("19,283", "19,500")
          })) || []
        }
      });
      // Automatically switch to the new "current" version
      setActiveVersion(newHistory.length);
    } else {
      // First extraction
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
      setActiveVersion(0);
    }
  };

  // Helper to get the data to display based on activeVersion
  const getDisplayData = () => {
    // If activeVersion equals history.length, it means we are viewing the latest/current extractedData
    if (activeVersion === history.length) {
      return extractedData;
    }
    // Otherwise, we are viewing a historical version
    return history[activeVersion];
  };

  const currentVersionData = getDisplayData();
  const isHistory = activeVersion < history.length;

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

            {currentVersionData && (
              <div className="flex gap-5 justify-between items-start">
                <div className="w-full">
                  {/* Version Tabs */}
                  {(history.length > 0) && (
                    <div className="flex gap-2 mb-4">
                      {history.map((_, idx) => (
                        <Button
                          key={idx}
                          variant={idx === activeVersion ? "default" : "outline"}
                          size="sm"
                          onClick={() => setActiveVersion(idx)}
                        >
                          Version {idx + 1}
                        </Button>
                      ))}
                      <Button
                        variant={activeVersion === history.length ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveVersion(history.length)}
                      >
                        Current (V{history.length + 1})
                      </Button>
                    </div>
                  )}

                  <LCForm
                    data={currentVersionData}
                    onUpdate={(updated) => {
                      // Only update if we are editing the current version
                      if (!isHistory) {
                        setExtractedData(updated);
                      }
                    }}
                    readOnly={isHistory}
                  />
                </div>

                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORIGINAL LC {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5">
                    <iframe
                      src={docs[activeVersion % docs.length]}
                      title={`LC Document V${activeVersion + 1}`}
                      className="w-full h-[600px] border-none"
                    />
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

            <Button className='w-full' disabled={!extractedData || isHistory}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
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
