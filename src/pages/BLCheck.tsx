import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X, CheckCheck } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { BLType, OCRPage } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import { Textarea } from '@/components/ui/textarea';
import Swal from 'sweetalert2';
import EditableField from '@/components/lc-check/Editable';
import ChassisStatus from '@/components/ChassisStatus';
export default function BLCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BLType | null>(null);
  const { lang } = useChangeLanguage();
  const [loading, setLoading] = useState(false)
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  // Versioning State
  const [history, setHistory] = useState<BLType[]>([]);
  const [checkData, setcheckData] = useState<any>();
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);
  const [hasConfirmed, setHasConfirmed] = useState(false)
  const [fileInputKey, setFileInputKey] = useState(0);
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const [fieldSearch, setFieldSearch] = useState<string | null>(null);
  const [markAllCorrectTrigger, setMarkAllCorrectTrigger] = useState(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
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
    handleChassis()
  }, []);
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
    if (!selectedItem || selectedItem.bl_id == null) {
      setHistory([]);
      setExtractedData(null);
      setOcrData(null);
      setActiveVersion(0);
      setHasConfirmed(false);
      setFile(null);
      setFileInputKey(prev => prev + 1); // รีเซ็ต input file
      return;
    }
    localStorage.setItem("bl_id", JSON.stringify(selectedItem.bl_id));
    setFile(null);
    setExtractedData(null);
    setOcrData(null);
    // ฟังก์ชันดึง BL versions ใหม่
    const fetchBLVersions = async () => {
      try {
        // ส่ง request ไป backend
        const res = await api.post("/bl-all-version", { id: selectedItem.bl_id });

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

    fetchBLVersions();
  }, [selectedChassis]);
  const openRejectEmail = (to: string) => {
    const subject = encodeURIComponent(`BL ${extractedData?.bl_number} Rejected`)
    const body = encodeURIComponent(`
  Dear Customer,

  Your BL No: ${extractedData?.bl_number} has been rejected.

  Reason:
  - Please review the document and resubmit.

  Best regards,
  PAP Team
    `)

    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
  }

  const handleAction = async (status: 'confirm' | 'reject') => {
    try {
      setLoading(true)
      const user_id = JSON.parse(localStorage.getItem("pap_user") || "{}")?.id
      const res = await api.post("/create-bl", {
        user_id: user_id,
        bl_number: extractedData?.bl_number,
        jo_number: extractedData?.jo_number,
        shipper: extractedData?.shipper,
        consignee: extractedData?.consignee,
        notify_party: extractedData?.notify_party,
        place_of_receipt: extractedData?.place_of_receipt,
        place_of_delivery: extractedData?.place_of_delivery,
        port_of_loading: extractedData?.port_of_loading,
        port_of_discharge: extractedData?.port_of_discharge,
        ocean_vessel: extractedData?.ocean_vessel,
        freight_payable_at: extractedData?.freight_payable_at,
        number_of_original_bs: extractedData?.number_of_original_bs,
        gross_weight: extractedData?.gross_weight,
        measurement: extractedData?.measurement,
        cy_cf: extractedData?.cy_cf,
        description_of_good: extractedData?.description_of_good,
        container: extractedData?.container,
        seal_no: extractedData?.seal_no,
        size_no: extractedData?.size_no,
        version_bl: activeVersion,
        action_status: status,// Optional: if backend needs to know it was a rejection
        chassis: selectedChassis
      })
      localStorage.setItem("bl_id", res.data.id);
      if (status === "confirm") {
        try {
          const transaction_id = localStorage.getItem("transaction_id")
          await api.post("/confirm-bl", {
            transaction_id: parseInt(transaction_id || "0"),
            bl_id: parseInt(localStorage.getItem("bl_id") || "0"),
          })
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to confirm BL",
            icon: "error",
            confirmButtonText: "OK",
          })
        }
      }
      else if (status === "reject") {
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
          const bl_id = localStorage.getItem("bl_id")
          await api.post("/reject-bl", {
            transaction_id: parseInt(transaction_id || "0"),
            bl_id: parseInt(bl_id || "0"),
          })
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to reject BL",
            icon: "error",
            confirmButtonText: "OK",
          })
        }
        openRejectEmail(email)
      }
      Swal.fire({
        title: "Success",
        text: `BL ${status === 'confirm' ? 'confirmed' : 'rejected'} successfully`,
        icon: "success",
        confirmButtonText: "OK",
      })

      // Move to history and clear current state for next version
      if (extractedData) {
        const newHistory = [...history, extractedData];
        setHistory(newHistory)
        setExtractedData(null)
        setFile(null)
        setFileInputKey(prev => prev + 1)
        setHasConfirmed(true)
        setActiveVersion(newHistory.length - 1)
      }

    } catch (e) {
      Swal.fire({
        title: "Error",
        text: `BL ${status === 'confirm' ? 'confirmation' : 'rejection'} failed`,
        icon: "error",
        confirmButtonText: "OK",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = () => handleAction('confirm');
  const handleReject = () => handleAction('reject');

  // โหลด BL versions ที่เคยยืนยันแล้วเมื่อมี bl_id ใน localStorage
  useEffect(() => {
    const raw = localStorage.getItem('bl_id');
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
    api.post('/bl-all-version', { id })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        const list = Array.isArray(data) ? data : data ? [data] : [];
        if (list.length > 0) {
          setHistory(list);
          setExtractedData(null);
          setActiveVersion(list.length - 1);
          setHasConfirmed(true);
          return api.post("/get-check-bl", {
            pi_id: getLocalStorageId("proforma_id"),
            lc_id: getLocalStorageId("lc_id"),
            vehicle_register_id: getLocalStorageId("vehicle_register_id"),
            booking_id: getLocalStorageId("booking_id"),
            si_id: getLocalStorageId("si_id"),
          });
        }
      })
      .then((res) => {
        if (cancelled || !res) return;
        setcheckData(res.data);
      })
      .catch((err) => console.error('Load BL versions failed:', err));
    return () => { cancelled = true; };
  }, []);

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-bl-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setLoading(false);

        setExtractedData(result);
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

        const pi_id = getLocalStorageId("proforma_id");
        const lc_id = getLocalStorageId("lc_id");
        const vehicle_register_id = getLocalStorageId("vehicle_register_id");
        const si_id = getLocalStorageId("si_id");
        const booking_id = getLocalStorageId("booking_id");
        const checkRes = await api.post("/get-check-bl", {
          pi_id,
          lc_id,
          vehicle_register_id,
          booking_id,
          si_id,
        });
        setcheckData(checkRes.data);
        setActiveVersion(history.length);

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

  const handleExtract = async () => {
    const transaction_id = localStorage.getItem("transaction_id")
    const formData = new FormData();
    if (!file) return;
    formData.append('file', file);
    formData.append("transaction_id", transaction_id || "")
    try {
      setLoading(true)
      const res = await api.post<{ job_id: string; status: string }>('/extract-bl', formData, {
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
    setActiveProcess('bv_check');
    navigate('/bv-check');
  };

  const checkMatch = (val1: any, val2: any) => {
    if (val2 == null || val2 == undefined || val2 == "") return true;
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
            <h1 className="text-2xl font-bold text-foreground">BL Check</h1>
            <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร BL" : "Upload and verify BL documents"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร BL" : "Upload BL Document"}</CardTitle>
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
                <Label htmlFor="bl-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  disabled={!selectedChassis}
                  key={fileInputKey}
                  id="bl-file"
                  type="file"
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
                {loading ? <Button disabled>Loading...</Button> : <Button onClick={handleExtract}>{lang === "th" ? "ตรวจสอบเอกสาร BL" : "Verify"}</Button>}
              </div>
            )}
            {currentVersionData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="w-[80%] min-w-0 max-h-[95vh] overflow-y-auto">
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
                          label="bl_number"
                          value={currentVersionData.bl_number || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, bl_number: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <EditableField
                          label="jo_number"
                          value={currentVersionData.jo_number || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, jo_number: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="shipper">Shipper</Label>
                          {checkMatch(currentVersionData.shipper, checkData?.booking?.shipper) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.shipper}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          multiline={true}
                          rows={4}
                          onChange={(value) => setExtractedData({ ...currentVersionData, shipper: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          value={currentVersionData.shipper || ''}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="consignee">Consignee</Label>
                          {checkMatch(currentVersionData.consignee, checkData?.lc?.applicant_50) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.lc?.applicant_50}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.consignee || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, consignee: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="notify_party">Notify Party</Label>
                          {checkMatch(currentVersionData.notify_party, checkData?.lc?.applicant_50) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.lc?.applicant_50}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.notify_party || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, notify_party: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          multiline={true}
                          rows={4}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="place_of_receipt">Place of Receipt</Label>
                          {checkMatch(currentVersionData.place_of_receipt, checkData?.booking?.place_of_rec) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.place_of_rec}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.place_of_receipt || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, place_of_receipt: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="port_of_loading">Port of Loading</Label>
                          {checkMatch(currentVersionData.port_of_loading, checkData?.booking?.port_of_loading) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_loading}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.port_of_loading || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, port_of_loading: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                          {checkMatch(currentVersionData.port_of_discharge, checkData?.booking?.port_of_disch) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_disch}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.port_of_discharge || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, port_of_discharge: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="ocean_vessel">Ocean Vessel</Label>
                          {checkMatch(currentVersionData.ocean_vessel, checkData?.booking?.feeder) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.feeder}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.ocean_vessel || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, ocean_vessel: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="place_of_delivery">Place of Delivery</Label>
                          {checkMatch(currentVersionData.place_of_delivery, checkData?.booking?.port_of_del) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_del}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.place_of_delivery || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, place_of_delivery: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="freight_payable_at">Freight Payable At</Label>
                          {currentVersionData.freight_payable_at ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.freight_payable_at}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.freight_payable_at || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, freight_payable_at: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="number_of_original_bs">Number of Original Bs</Label>
                          {checkMatch(currentVersionData.number_of_original_bs, checkData?.number_of_original_bs) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.number_of_original_bs}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.number_of_original_bs || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, number_of_original_bs: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="gross_weight">Gross Weight</Label>
                          {checkMatch(currentVersionData.gross_weight, checkData?.si?.gross_weight) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.gross_weight}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.gross_weight || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, gross_weight: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="measurement">Measurement</Label>
                          {checkMatch(currentVersionData.measurement, checkData?.si?.measurement) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.measurement}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.measurement || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, measurement: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="cy_cf">CY CF</Label>
                          {checkMatch(currentVersionData.cy_cf, checkData?.booking?.cy_at) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.cy_at}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.cy_cf || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, cy_cf: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                          multiline={true}
                          rows={4}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="description_of_good">Description of Goods</Label>
                          {checkMatch(currentVersionData.description_of_good, checkData?.lc?.description_of_good_45a_45b?.full_text) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.description_of_good || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, description_of_good: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                          multiline={true}
                          rows={4}
                        />
                        {checkMatch(currentVersionData.description_of_good, checkData?.lc?.description_of_good_45a_45b?.full_text) ? null : <p className='text-xs text-red-500'>{checkData?.lc?.description_of_good_45a_45b?.full_text}</p>}
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="container">Container</Label>
                          {currentVersionData.container ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.container_no}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.container || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, container: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="seal_no">Seal No</Label>
                          {checkMatch(currentVersionData.seal_no, checkData?.si?.seal_no) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.seal_no}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.seal_no || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, seal_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="size">Size</Label>
                          {currentVersionData.size_no ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.size_no}</p>
                            </div>
                          )}
                        </div>
                        <EditableField
                          value={currentVersionData.size_no || ''}
                          onChange={(value) => setExtractedData({ ...currentVersionData, size_no: value })}
                          onFocusSearch={(value) => setFieldSearch(value)}
                          markAllCorrectTrigger={markAllCorrectTrigger}
                          checked={false}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] min-w-0 flex flex-col">
                  <CardHeader>
                    <CardTitle>ORGINAL BL {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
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
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData || isHistory} onClick={handleReject}>{lang === "th" ? "ไม่อนุมัติ" : "Reject"}</Button>
            </div>
            <Button className='w-full' disabled={!hasConfirmed} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"}</Button>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please verify before clicking confirm"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
