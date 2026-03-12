import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X, Edit, CheckCheck } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { BVType } from '@/types';
import bvpdf from "@/assets/bv.pdf"
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import { Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import EditableField from '@/components/lc-check/Editable';
import ChassisStatus from '@/components/ChassisStatus';
export default function BVCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BVType | null>(null);
  const { lang } = useChangeLanguage();
  const [docs, setDocs] = useState([bvpdf])
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState("");
  const [chassis, setChassis] = useState<any[]>([])
  const [loading, setLoading] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  // Versioning State
  const [history, setHistory] = useState<BVType[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);
  const [checkData, setcheckData] = useState<any>();
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const [fieldSearch, setFieldSearch] = useState<string | null>(null);
  const [markAllCorrectTrigger, setMarkAllCorrectTrigger] = useState(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);
  // เพิ่ม useEffect หลังจาก setSelectedChassis
  useEffect(() => {
    if (!selectedChassis) return;
    const selectedItem = chassis.find(item => item.description === selectedChassis)
    if (!selectedItem || selectedItem.bv_id == null) {
      setHistory([]);
      setExtractedData(null);
      setOcrData(null);
      setActiveVersion(0);
      setHasConfirmed(false);
      setFile(null);
      return;
    }
    localStorage.setItem("bv_id", JSON.stringify(selectedItem.bv_id));
    setFile(null);
    setExtractedData(null);
    setOcrData(null);
    // ฟังก์ชันดึง BL versions ใหม่
    const fetchBVVersions = async () => {
      try {
        // ส่ง request ไป backend
        const res = await api.post("/bv-all-version", { id: selectedItem.bv_id });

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

    fetchBVVersions();
  }, [selectedChassis]);
  const openRejectEmail = (to: string) => {
    const subject = encodeURIComponent(`BV ${extractedData?.bv_ref_no} Rejected`)
    const body = encodeURIComponent(`
  Dear Customer,

  Your BV No: ${extractedData?.bv_ref_no} has been rejected.

  Reason:
  - Please review the document and resubmit.

  Best regards,
  PAP Team
    `)

    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
  }
  const handleChassis = async () => {
    const pi_ids = JSON.parse(localStorage.getItem("proforma_id") || "")
    if (!pi_ids) {
      return
    }
    const res = await api.get(`/pi_items/${pi_ids}`)
    setChassis(res.data)
  }
  useEffect(() => {
    handleChassis()
  }, []);

  // โหลด BV versions ที่เคยยืนยันแล้วเมื่อมี bv_id ใน localStorage
  useEffect(() => {
    const raw = localStorage.getItem('bv_id');
    if (!raw) return;
    const id = parseInt(raw, 10);
    if (Number.isNaN(id)) return;
    let cancelled = false;
    api.post('/bv-all-version', { id })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        const list = Array.isArray(data) ? data : data ? [data] : [];
        if (list.length > 0) {
          setHistory(list);
          setExtractedData(null);
          setActiveVersion(list.length - 1);
          setHasConfirmed(true);
          return api.post("/check-bv", { chassis: selectedChassis || '' });
        }
      })
      .then((res) => {
        if (cancelled || !res) return;
        setcheckData(res?.data);
      })
      .catch((err) => console.error('Load BV versions failed:', err));
    return () => { cancelled = true; };
  }, []);

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-bv-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setLoading(false);

        const newExtractedData = result;
        if (extractedData) {
          setHistory((prev) => [...prev, extractedData]);
        }
        setExtractedData(newExtractedData);

        setHistory((prev) => {
          setActiveVersion(prev.length);
          return prev;
        });

        const res_check = await api.post("/check-bv", {
          chassis: selectedChassis,
        });
        setcheckData(res_check.data);

        // NEW: Call boundingbox after extraction is completed
        try {
          setocrLoading(true);
          const formData = new FormData();
          if (file) {
            formData.append('file', file);
            const resocr = await api.post<any[]>(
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

  const handleNext = () => {
    setActiveProcess("insurance_check");
    navigate("/insurance-check");
  }

  const checkMatch = (val1: any, val2: any) => {
    if (val2 == null || val2 == undefined || val2 == "") return true;
    if (!val1 && !val2) return true;
    if (!val1 || !val2) return false;
    const s1 = String(val1).trim().toLowerCase().replace(/\s+/g, ' ');
    const s2 = String(val2).trim().toLowerCase().replace(/\s+/g, ' ');
    return s1.includes(s2) || s2.includes(s1);
  };
  const handleExtract = async () => {
    const transaction_id = localStorage.getItem("transaction_id")
    if (!transaction_id) {
      return
    }
    const formData = new FormData();
    formData.append("transaction_id", transaction_id)
    formData.append("file", file!)
    try {
      setLoading(true)
      const res = await api.post<{ job_id: string; status: string }>("/extract-bv", formData, {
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
      console.log(e)
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to extraction service",
      });
    }
  };

  const getDisplayData = () => {
    if (activeVersion === history.length) {
      return extractedData;
    }
    return history[activeVersion];
  };

  const currentVersionData = getDisplayData();
  const isHistory = activeVersion < history.length;
  const handleConfirm = () => handleAction("confirm")
  const handleReject = () => handleAction("reject")
  const handleAction = async (action: string) => {
    if (!extractedData) return
    try {
      const user_id = JSON.parse(localStorage.getItem("pap_user") || "{}")?.id
      const lc_id = localStorage.getItem("lc_id")
      const transaction_id = localStorage.getItem("transaction_id")
      const res = await api.post("/create-bv", {
        ...extractedData,
        user_id: user_id,
        lc_id: lc_id,
        chassis: selectedChassis,
        version_bv: activeVersion,
        transaction_id: transaction_id
      })
      localStorage.setItem("bv_id", res.data.id);
      if (res.status === 200 && action === "confirm") {
        setHasConfirmed(true)
      }
      if (action === "confirm") {
        try {
          await api.post("/confirm-bv", {
            transaction_id: transaction_id
          })
        } catch (err) {
          console.log(err)
        }
      }
      else if (action === "reject") {
        const { value: email } = await Swal.fire({
          title: "Send rejection email",
          input: "email",
          inputLabel: "To",
          inputValue: "",
          inputPlaceholder: "customer@email.com",
          showCancelButton: true,
          confirmButtonText: "Open Email",
          inputValidator: (value) => {
            if (!value) {
              return "Email is required"
            }
            return null
          }
        })

        if (!email) {
          setLoading(false)
          return
        }
        try {
          const transaction_id = localStorage.getItem("transaction_id")
          await api.post("/reject-bv", {
            transaction_id: parseInt(transaction_id || "0"),
          })
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to reject BV",
            icon: "error",
            confirmButtonText: "OK",
          })
        }
        openRejectEmail(email)
      }
      Swal.fire({
        title: "Success",
        text: `BV ${action === 'confirm' ? 'confirmed' : 'rejected'} successfully`,
        icon: "success",
        confirmButtonText: "OK",
      })
    } catch (err) {
      console.error(err.response?.data || err)
      Swal.fire({
        title: "Error",
        text: `BL ${action === 'confirm' ? 'confirmation' : 'rejection'} failed`,
        icon: "error",
        confirmButtonText: "OK",
      })
    } finally {
      setLoading(false)
    }
  }
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">BV Check</h1>
            <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร BV" : "Upload and verify BV documents"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร BV" : "Upload BV Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อตรวจสอบกับฐานข้อมูล" : "Upload and verify BV documents"}</CardDescription>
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
                  const disabled = !item.booking_id || !item.vehicle_register_id || !item.si_id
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
                <Label htmlFor="bv-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="bv-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  disabled={!selectedChassis}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-muted-foreground">PDF files only</p>
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <FileSearch className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                {loading ? <Button disabled><Loader2 className="h-4 w-4 animate-spin" /></Button> : <Button onClick={handleExtract} disabled={loading}>{lang === "th" ? "ตรวจสอบเอกสาร BV" : "Verify BV"}</Button>}
              </div>
            )}
            {currentVersionData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="w-full max-h-[95vh] overflow-y-auto">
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
                    <div className="flex flex-col gap-4">
                      <div className="space-y-2">
                        <EditableField
                          label="BV REF No"
                          value={currentVersionData.bv_ref_no || ''}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, bv_ref_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='TYPE OF VEHICLE'
                          value={currentVersionData.type_of_vehicle || ""}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, type_of_vehicle: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='MAKE'
                          value={currentVersionData.make}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, make: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='MODEL'
                          value={currentVersionData.model}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, model: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='SEAT'
                          value={currentVersionData.seat}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, seat: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='COMMONLY CALLED'
                          value={currentVersionData.commonly_called}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, commonly_called: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='MANUFACTURE GRADE'
                          value={currentVersionData.manufacture_grade}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, manufacture_grade: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='BODY COLOUR'
                          value={currentVersionData.body_colour}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, body_colour: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='FUEL TYPE'
                          value={currentVersionData.fuel_type}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, fuel_type: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='YEAR OF MANUFACTURE'
                          value={currentVersionData.year_of_manufacture}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, year_of_manufacture: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='INSPECTION MILEAGE'
                          value={currentVersionData.inspection_mileage}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, inspection_mileage: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='ENGINE CAPACITY'
                          value={currentVersionData.engine_capacity}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, engine_capacity: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='ENGINE NO'
                          value={currentVersionData.engine_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, engine_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='DRIVING SYSTEM'
                          value={currentVersionData.driving_system}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, driving_system: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='MARK OF ACCIDENT ON CHASSIS'
                          value={currentVersionData.marks_of_accident_on_chassis}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, marks_of_accident_on_chassis: value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='CONDITION OF CHASSIS'
                          value={currentVersionData.condition_of_chassis}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, condition_of_chassis: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='COUNTRY OF ORIGIN'
                          value={currentVersionData.country_of_origin}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, country_of_origin: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='YEAR MONTH OF FIRST REGISTRATION'
                          value={currentVersionData.year_month_of_first_registration}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, year_month_of_first_registration: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='CODE NO'
                          value={currentVersionData.code_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, code_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='DATE'
                          value={currentVersionData.date}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, date: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='LC NO'
                          value={currentVersionData.lc_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, lc_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label='CHASSIS NO'
                          value={currentVersionData.chassis_no}
                          onChange={(value) => !isHistory && setExtractedData({ ...currentVersionData, chassis_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 mt-4 border p-4 rounded-lg bg-card w-full">
                    <h3 className="font-semibold text-lg">BV REF NO <span className="text-red-500">MISMATCH</span></h3>
                    <div className="border rounded-md overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium">Page</th>
                            <th className="px-4 py-2 text-left font-medium">Found</th>
                            <th className="px-4 py-2 text-left font-medium">Expected</th>
                            <th className="px-4 py-2 text-center font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {currentVersionData?.bv_mismatch_pages?.length > 0 ? (
                            currentVersionData.bv_mismatch_pages.map((mismatch, idx) => (
                              <tr key={idx} className="hover:bg-muted/50 transition-colors">
                                <td className="px-4 py-2">{mismatch.page}</td>
                                <td className="px-4 py-2 font-mono text-xs"><Input value={mismatch.found} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bv_mismatch_pages: currentVersionData.bv_mismatch_pages.map((item, i) => i === idx ? { ...item, found: e.target.value } : item) })} disabled={isHistory} /></td>
                                <td className="px-4 py-2 font-mono text-xs"><Input value={mismatch.expected} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bv_mismatch_pages: currentVersionData.bv_mismatch_pages.map((item, i) => i === idx ? { ...item, expected: e.target.value } : item) })} disabled={isHistory} /></td>
                                <td className="px-4 py-2 text-center">
                                  {mismatch.found === mismatch.expected ? (
                                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                                  ) : (
                                    <X className="h-4 w-4 text-red-500 mx-auto" />
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground italic">
                                No mismatches found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>ORGINAL BV {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                    <CardDescription>{ocrLoading ? "กำลังตีกรอบ..." : ""}</CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px]">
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
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData || isHistory} onClick={handleConfirm}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData || isHistory} onClick={handleReject}>{lang === "th" ? "ปฏิเสธ" : "Reject"}</Button>
            </div>
            <Button className='w-full' disabled={!hasConfirmed} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"}</Button>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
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
