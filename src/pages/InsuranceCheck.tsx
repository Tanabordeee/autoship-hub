import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Shield, AlertCircle, Check, X, FileSearch, CheckCheck } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { InsuranceType, OCRPage } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import { Textarea } from '@/components/ui/textarea';
import Swal from 'sweetalert2';
import EditableField from '@/components/lc-check/Editable';
import ChassisStatus from '@/components/ChassisStatus';
export default function InsuranceCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<InsuranceType | null>(null);
  const { lang } = useChangeLanguage();
  const [loading, setLoading] = useState(false);
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();

  // Versioning State
  const [history, setHistory] = useState<InsuranceType[]>([]);
  const [checkData, setcheckData] = useState<any>();
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [ocrData, setOcrData] = useState<OCRPage[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const [fieldSearch, setFieldSearch] = useState<string | null>(null);
  const [markAllCorrectTrigger, setMarkAllCorrectTrigger] = useState(0);
  const [chassis, setChassis] = useState<any[]>([])
  const [selectedChassis, setSelectedChassis] = useState("");
  const handleChassis = async () => {
    const pi_ids = JSON.parse(localStorage.getItem("proforma_id") || "")
    if (!pi_ids) {
      return
    }
    const res = await api.get(`/pi_items/${pi_ids}`)
    setChassis(res.data)
  }
  useEffect(() => {
    if (!selectedChassis) return;
    const selectedItem = chassis.find(item => item.description === selectedChassis)
    if (!selectedItem || selectedItem.insurance_id == null) {
      setHistory([]);
      setExtractedData(null);
      setOcrData(null);
      setActiveVersion(0);
      setHasConfirmed(false);
      setFile(null);
      setFileInputKey(prev => prev + 1); // รีเซ็ต input file
      return;
    }
    localStorage.setItem("insurance_id", JSON.stringify(selectedItem.insurance_id));
    setFile(null);
    setExtractedData(null);
    setOcrData(null);
    // ฟังก์ชันดึง BL versions ใหม่
    const fetchInsuranceVersions = async () => {
      try {
        // ส่ง request ไป backend
        const res = await api.post("/insurance-all-version", { id: selectedItem.insurance_id });

        const data = res.data;
        const list = Array.isArray(data) ? data : data ? [data] : [];

        setHistory(list);
        setExtractedData(null);
        setActiveVersion(list.length > 0 ? list.length - 1 : 0);
        setHasConfirmed(list.length > 0);
      } catch (err) {
        console.error("Fetch BL versions failed:", err);
      }
    };

    fetchInsuranceVersions();
  }, [selectedChassis]);
  useEffect(() => {
    handleChassis()
  }, []);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);
  const getInsuranceInstructions = () => {
    if (!checkData?.lc?.document_require_46a?.items) return "";
    const insuranceDoc = checkData.lc.document_require_46a.items.find(
      (item: any) => item.doc_type === "INSURANCE"
    );
    return insuranceDoc?.conditions || "";
  };

  const openRejectEmail = (to: string) => {
    const subject = encodeURIComponent(`Insurance Certificate ${extractedData?.certificate_no} Rejected`);
    const body = encodeURIComponent(`
Dear Customer,

Your Insurance Certificate No: ${extractedData?.certificate_no} has been rejected.

Reason:
- Please review the document and resubmit.

Best regards,
PAP Team
    `);

    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const handleAction = async (status: 'confirm' | 'reject') => {
    try {
      setLoading(true);
      const user_id = JSON.parse(localStorage.getItem("pap_user") || "{}")?.id;
      const transaction_id = localStorage.getItem("transaction_id");
      // Call create-insurance API (Mocking payload structure based on fields)
      const res = await api.post("/create-insurance", {
        user_id: user_id,
        ...extractedData,
        transaction_id: parseInt(transaction_id || "0"),
        version_insurance: activeVersion,
        chassis_no: selectedChassis
      });
      localStorage.setItem("insurance_id", res.data.id);
      if (status === "confirm") {
        try {
          await api.post("/confirm-insurance", {
            transaction_id: parseInt(transaction_id || "0"),
            insurance_id: parseInt(localStorage.getItem("insurance_id") || "0"),
          });
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to confirm Insurance",
            icon: "error",
            confirmButtonText: "OK",
          });
        }
      } else if (status === "reject") {
        const { value: email } = await Swal.fire({
          title: "Send rejection email",
          input: "email",
          inputLabel: "To",
          inputValue: "",
          inputPlaceholder: "customer@email.com",
          showCancelButton: true,
          confirmButtonText: "Open Email",
          inputValidator: (value) => {
            if (!value) return "Email is required";
            return null;
          }
        });

        if (!email) {
          setLoading(false);
          return;
        }

        try {
          const transaction_id = localStorage.getItem("transaction_id");
          await api.post("/reject-insurance", {
            transaction_id: parseInt(transaction_id || "0"),
            insurance_id: parseInt(localStorage.getItem("insurance_id") || "0"),
          });
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to reject Insurance",
            icon: "error",
            confirmButtonText: "OK",
          });
        }
        openRejectEmail(email);
      }

      Swal.fire({
        title: "Success",
        text: `Insurance ${status === 'confirm' ? 'confirmed' : 'rejected'} successfully`,
        icon: "success",
        confirmButtonText: "OK",
      });

      if (extractedData) {
        const newHistory = [...history, extractedData];
        setHistory(newHistory);
        setExtractedData(null);
        setFile(null);
        setFileInputKey(prev => prev + 1);
        setHasConfirmed(true);
        setActiveVersion(newHistory.length - 1);
      }
    } catch (e) {
      Swal.fire({
        title: "Error",
        text: `Insurance ${status === 'confirm' ? 'confirmation' : 'rejection'} failed`,
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => handleAction('confirm');
  const handleReject = () => handleAction('reject');

  // โหลด Insurance (หลาย version หรือ single) เมื่อมี insurance_id ใน localStorage
  useEffect(() => {
    const raw = localStorage.getItem('insurance_id');
    if (!raw) return;
    const id = parseInt(raw, 10);
    if (Number.isNaN(id)) return;
    const getLocalStorageId = (key: string): number | null => {
      const item = localStorage.getItem(key);
      if (!item) return null;
      try {
        const parsed = JSON.parse(item);
        if (Array.isArray(parsed)) return parsed.length > 0 ? parseInt(parsed[parsed.length - 1]) : null;
        return parseInt(item);
      } catch {
        return parseInt(item);
      }
    };
    let cancelled = false;
    api.post('/insurance-all-version', { id })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        const list = Array.isArray(data) ? data : data ? [data] : [];
        if (list.length > 0) {
          setHistory(list);
          setExtractedData(null);
          setActiveVersion(list.length - 1);
          setHasConfirmed(true);
          return api.post("/check-insurance", {
            lc_id: getLocalStorageId("lc_id"),
            pi_id: getLocalStorageId("proforma_id"),
            vr_id: getLocalStorageId("vehicle_register_id"),
            booking_id: getLocalStorageId("booking_id"),
            bl_id: getLocalStorageId("bl_id"),
          });
        }
      })
      .then((res) => {
        if (cancelled || !res) return;
        setcheckData(res.data);
      })
      .catch((err) => console.error('Load insurance failed:', err));
    return () => { cancelled = true; };
  }, []);

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-insurance-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setExtractedData(result);
        setLoading(false);

        const getLocalStorageId = (key: string): number | null => {
          const item = localStorage.getItem(key);
          if (!item) return null;
          try {
            const parsed = JSON.parse(item);
            if (Array.isArray(parsed)) {
              return parsed.length > 0 ? parseInt(parsed[parsed.length - 1]) : null;
            }
            return parseInt(item);
          } catch {
            return parseInt(item);
          }
        };

        const lc_id = getLocalStorageId("lc_id");
        const pi_id = getLocalStorageId("proforma_id")
        const vr_id = getLocalStorageId("vehicle_register_id")
        const booking_id = getLocalStorageId("booking_id")
        const bl_id = getLocalStorageId("bl_id")
        const resCheck = await api.post("/check-insurance", {
          lc_id,
          pi_id,
          vr_id,
          booking_id,
          bl_id
        });
        setcheckData(resCheck.data);
        setActiveVersion(history.length); // Set active version to the newly extracted data

        // NEW: Call boundingbox after extraction is completed
        try {
          setocrLoading(true);
          const formData = new FormData();
          if (file) {
            formData.append('file', file);
            const resocr = await api.post<OCRPage[]>(
              "/boundingbox",
              formData,
              { headers: { "Content-Type": "multipart/form-data" } }
            );
            setOcrData(resocr.data);
          }
        } catch (err) {
          console.error("Bounding box extraction failed:", err);
        } finally {
          setocrLoading(false);
        }
      } else if (status === "failed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setLoading(false);
        console.error("Extraction failed:", error);
        Swal.fire({
          icon: "error",
          title: "Extraction Failed",
          text: error || "An error occurred during extraction",
        });
      }
    } catch (err) {
      console.error("Polling error:", err);
    }
  };

  const handleExtract = async () => {
    const transaction_id = localStorage.getItem("transaction_id")
    const formData = new FormData();
    if (!file) return;
    formData.append('file', file);
    formData.append("transaction_id", transaction_id || "")
    try {
      setLoading(true)
      const res = await api.post<{ job_id: string; status: string }>('/extract-insurance', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const jobId = res.data.job_id;
      if (jobId) {
        pollingIntervalRef.current = setInterval(() => {
          pollExtractionStatus(jobId);
        }, 2000);
      } else {
        setLoading(false);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to start extraction job",
        });
      }
    } catch (e) {
      console.log(e);
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to extraction service",
      });
    }
  };

  const getDisplayData = () => {
    if (activeVersion >= history.length) {
      return extractedData;
    }
    return history[activeVersion];
  };

  const currentVersionData = getDisplayData();
  const isHistory = activeVersion < history.length;

  const handleNext = () => {
    setActiveProcess('commercial_invoice');
    navigate('/commercial-invoice');
  };

  const checkMatch = (val1: any, val2: any) => {
    if (val2 == null || val2 == undefined || val2 === "") return true;
    if (!val1 && !val2) return true;
    if (!val1 || !val2) return false;
    const s1 = String(val1).trim().toLowerCase().replace(/\s+/g, ' ');
    const s2 = String(val2).trim().toLowerCase().replace(/\s+/g, ' ');
    return s1.includes(s2) || s2.includes(s1);
  };

  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold  text-foreground">Insurance Check</h1>
            <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสารประกัน" : "Upload and verify insurance documents"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสารประกัน" : "Upload Insurance Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อตรวจสอบกับฐานข้อมูล" : "Upload a PDF file to verify against database records"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chassis-select">{lang === "th" ? "เลือก Chassis" : "Select Chassis"}</Label>
              <select
                id="chassis-select"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={selectedChassis}
                onChange={(e) => setSelectedChassis(e.target.value)}
              >
                <option value="">{lang === "th" ? "-- กรุณาเลือก Chassis --" : "-- Please Select Chassis --"}</option>
                {chassis.map((item) => {
                  const disabled = !item.booking_id || !item.vehicle_register_id || !item.si_id || !item.bl_id || !item.bv_id

                  return (
                    <option
                      key={item.id}
                      value={item.description}
                      disabled={disabled}
                    >
                      {item.description}
                    </option>
                  )
                })}
              </select>
            </div>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="insurance-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  disabled={!selectedChassis}
                  key={fileInputKey}
                  id="insurance-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0] || null;
                    setFile(selectedFile);
                    if (selectedFile) setActiveVersion(history.length);
                  }}
                />
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <FileSearch className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                {loading ? <Button disabled>Loading...</Button> : <Button onClick={handleExtract}>{lang === "th" ? "ตรวจสอบเอกสารประกัน" : "Verify"}</Button>}
              </div>
            )}

            {currentVersionData && (
              <div className="flex gap-5 justify-between items-stretch">
                <div className="w-full">
                  {/* Version Tabs */}
                  {(history.length > 0 || extractedData) && (
                    <div className="flex gap-2 mb-4">
                      {history.map((_, idx) => {
                        const isLatestInHistory = idx === history.length - 1;
                        const label = (isLatestInHistory && !extractedData)
                          ? `Current (V${idx + 1})`
                          : `Version ${idx + 1}`;

                        return (
                          <Button
                            key={idx}
                            variant={idx === activeVersion ? "default" : "outline"}
                            size="sm"
                            onClick={() => setActiveVersion(idx)}
                          >
                            {label}
                          </Button>
                        );
                      })}

                      {extractedData && (
                        <Button
                          variant={activeVersion === history.length ? "default" : "outline"}
                          size="sm"
                          onClick={() => setActiveVersion(history.length)}
                        >
                          Current (V{history.length + 1})
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                    <div className="flex items-center gap-2">
                      <div className='flex justify-between w-full'>
                        <h3 className="font-semibold text-lg">Extracted Information</h3>
                        <Button type="button" variant="outline" size="sm" onClick={() => setMarkAllCorrectTrigger((t) => t + 1)} disabled={isHistory}>
                          <CheckCheck className="w-4 h-4 mr-1" />
                          {lang === "th" ? "ติ๊กถูกทั้งหมด (ที่ยังไม่ติ๊ก)" : "Mark all correct (unmarked only)"}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
                      {/* Form Fields */}
                      <div className="space-y-2">
                        <EditableField
                          label="Name"
                          value={currentVersionData.name}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, name: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2">
                        <EditableField
                          label="Vessel"
                          value={currentVersionData.vessel}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, vessel: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="name_of_insured">Name of Insured</Label>
                          {checkMatch(currentVersionData.name_of_insured, checkData?.pi?.shipper) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.pi?.shipper}</p></div>}
                        </div>
                        <EditableField
                          value={currentVersionData.name_of_insured}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, name_of_insured: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          multiline={true}
                          checked={false}
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <EditableField
                          label="Certificate No"
                          value={currentVersionData.certificate_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, certificate_no: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2 col-span-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="subject_matter_insured">Subject Matter Insured</Label>
                          {checkMatch(currentVersionData.subject_matter_insured, checkData?.pi?.items?.map((item) => {
                            if (item.description != "Freight" && item.description != "Insurance") {
                              return item.description
                            }
                          }).join("\n")) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.pi?.items?.filter((item) => item.description != "Freight" && item.description != "Insurance").map((item) => item.description).join("\n")}</p></div>}
                        </div>
                        <EditableField
                          checked={false}
                          value={currentVersionData.subject_matter_insured}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, subject_matter_insured: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          multiline={true}
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="sailing_on_or_about">Sailing On or About</Label>
                          {checkMatch(currentVersionData.sailing_on_or_about, checkData?.booking?.etd) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.booking?.etd}</p></div>}
                        </div>
                        <EditableField
                          value={currentVersionData.sailing_on_or_about}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, sailing_on_or_about: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>

                      <div className="space-y-2">
                        <EditableField
                          label="Voyage"
                          value={currentVersionData.voyage}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, voyage: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="chassis_no">Chassis No</Label>
                          {checkMatch(currentVersionData.chassis_no, checkData?.vr?.chassis_no) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.vr?.chassis_no}</p></div>}
                        </div>
                        <EditableField
                          value={currentVersionData.chassis_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, chassis_no: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="engine">Engine</Label>
                          {checkMatch(currentVersionData.engine, checkData?.vr?.engine_no) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.vr?.engine_no}</p></div>}
                        </div>
                        <EditableField
                          value={currentVersionData.engine}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, engine: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="date_of_issue">Date of Issue</Label>
                          {checkMatch(currentVersionData.date_of_issue, checkData?.lc?.date_of_issue_31c) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.lc?.date_of_issue_31c}</p></div>}
                        </div>
                        <EditableField
                          value={currentVersionData.date_of_issue}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, date_of_issue: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>

                      <div className="space-y-2">
                        <EditableField
                          label="Date"
                          value={currentVersionData.date}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, date: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="invoice_no">Invoice No</Label>
                          {checkMatch(currentVersionData.invoice_no, checkData?.pi?.pi_id) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.pi?.pi_id}</p></div>}
                        </div>
                        <EditableField
                          checked={false}
                          value={currentVersionData.invoice_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, invoice_no: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2">
                        <EditableField
                          label="Commercial Invoice No"
                          value={currentVersionData.commercial_invoice_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, commercial_invoice_no: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="the_letter_of_credit_number">LC Number</Label>
                          {checkMatch(currentVersionData.the_letter_of_credit_number, checkData?.lc?.lc_no) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{checkData?.lc?.lc_no}</p></div>}
                        </div>
                        <EditableField
                          checked={false}
                          value={currentVersionData.the_letter_of_credit_number}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, the_letter_of_credit_number: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>

                      <div className="space-y-2 col-span-2">
                        <EditableField
                          label="Bank"
                          value={currentVersionData.bank}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, bank: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          multiline={true}
                          rows={4}
                        />
                      </div>

                      <div className="space-y-2 col-span-2">
                        <EditableField
                          label="Special Condition & Warranties"
                          checked={false}
                          value={currentVersionData.special_condition_and_warranties}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, special_condition_and_warranties: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          multiline={true}
                          rows={4}
                        />
                      </div>

                      <div className="space-y-2 col-span-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="additional_conditional">Additional Conditional</Label>
                          {checkMatch(currentVersionData.additional_conditional, getInsuranceInstructions()) ? <Check className="h-5 w-5 text-green-500" /> : <div className="flex items-center gap-2 text-red-500"><X className="h-5 w-5" /><p className="text-xs">{getInsuranceInstructions()}</p></div>}
                        </div>
                        <EditableField
                          checked={false}
                          value={currentVersionData.additional_conditional}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, additional_conditional: value })}
                          readOnly={isHistory}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          multiline={true}
                          rows={4}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>ORIGINAL Insurance Document {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                    <CardDescription>{ocrLoading ? "กำลังตีกรอบ..." : ""}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 flex-1 flex flex-col">
                    <PDFScopeViewer
                      pdfFile={file}
                      scale={pdfScale}
                      onScaleChange={setPdfScale}
                      ocrData={ocrData}
                      externalSearch={fieldSearch}
                    />
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="flex gap-2">
              <Button className="w-full" disabled={!extractedData || isHistory} onClick={handleConfirm}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className="w-full bg-red-500 hover:bg-red-600" disabled={!extractedData || isHistory} onClick={handleReject}>{lang === "th" ? "ปฏิเสธ" : "Reject"}</Button>
            </div>
            <Button className="w-full" disabled={!hasConfirmed} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"}</Button>

            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg p-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Note : {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
