import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileCheck, AlertCircle, FileOutput, ArrowBigRight, CheckCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import { LCDocument } from '@/types';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { LCForm } from '@/components/lc-check/LCForm';
import api from '@/lib/axios';
import { useRef } from "react";
import { Spinner } from '@/components/ui/shadcn-io/spinner';
import Swal from 'sweetalert2';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';

interface PIOption {
  id: string;
  invoice_id: string;
  customer: string;
}

export default function LCCheck() {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [extractedData, setExtractedData] = useState<LCDocument | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [linkedPIs, setLinkedPIs] = useState<PIOption[]>([]);
  const [piOptions, setPiOptions] = useState<PIOption[]>([]);
  const [newPiId, setNewPiId] = useState("");
  const [loading, setLoading] = useState(false);
  const [isConfirm, setIsConfirm] = useState(true);
  const [LcLatestId, setLcLatestId] = useState("");
  const [hasConfirmed, setHasConfirmed] = useState(false);
  // Versioning State
  const [history, setHistory] = useState<LCDocument[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [scale, setScale] = useState(1.0);

  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const [fieldSearch, setFieldSearch] = useState('');
  const [markAllCorrectTrigger, setMarkAllCorrectTrigger] = useState(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);
  useEffect(() => {
    fetchPIs();
  }, []);

  // โหลด LC ที่เคยยืนยันแล้วจาก API เมื่อมี lc_id ใน localStorage (กลับเข้ามาหน้า LC)
  useEffect(() => {
    const lcIdRaw = localStorage.getItem('lc_id');
    if (!lcIdRaw) return;
    const lcId = parseInt(lcIdRaw, 10);
    if (Number.isNaN(lcId)) return;
    let cancelled = false;
    api.post('/lc-all-version', { id: lcId })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        const list = Array.isArray(data) ? data : data ? [data] : [];
        if (list.length > 0) {
          setHistory(list);
          setActiveVersion(0);
          setHasConfirmed(true);
          setExtractedData(null);
          setLcLatestId(String(list[0]?.id ?? lcId));
        }
      })
      .catch((err) => console.error('Load LC versions failed:', err));
    return () => { cancelled = true; };
  }, []);

  const fetchPIs = async () => {
    try {
      const res = await api.get("/proforma_invoices");
      setPiOptions(res.data);
      const raw = localStorage.getItem("proforma_id");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          // Normalize to strings for comparison
          const savedPiIds = (Array.isArray(parsed) ? parsed : [parsed]).map(id => id.toString());

          if (savedPiIds.length > 0) {
            const linked = res.data.filter((p: PIOption) =>
              savedPiIds.includes(p.id.toString())
            );
            setLinkedPIs(linked);
          }
        } catch (e) {
          // Fallback if not JSON
          const pi = res.data.find((p: PIOption) => p.id.toString() === raw);
          if (pi) setLinkedPIs([pi]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch PIs:", err);
    }
  };

  const addLinkedPI = () => {
    if (!newPiId) return;
    const pi = piOptions.find(p => p.id.toString() === newPiId);
    if (!pi || linkedPIs.some((p) => p.id.toString() === newPiId)) return;
    setLinkedPIs([...linkedPIs, pi]);
    setNewPiId("");
  };

  const removeLinkedPI = (id: string) => {
    setLinkedPIs(linkedPIs.filter((pi) => pi.id.toString() !== id.toString()));
  };

  const getDisplayData = () => {
    if (activeVersion === history.length) {
      return extractedData;
    }
    return history[activeVersion];
  };

  const currentVersionData = getDisplayData();
  const isHistory = activeVersion < history.length;

  const handleConfirm = async () => {
    if (!currentVersionData) return;
    try {
      setLoading(true);
      const res = await api.post("/create-lc", {
        payload: currentVersionData,
        pi_id: linkedPIs.map(pi => parseInt(pi.id))
      });
      setLcLatestId(res.data.id);
      localStorage.setItem("lc_id", res.data.id);
      // Store the full saved document in history (includes DB ID)
      const confirmedVersion = { ...res.data, version: history.length + 1 };
      setHistory(prev => [...prev, confirmedVersion]);

      setActiveVersion(history.length);
      setHasConfirmed(true);
      Swal.fire({
        icon: "success",
        title: "success",
        text: "สร้าง LC สำเร็จ",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "สร้าง LC ไม่สำเร็จ",
      });
    } finally {
      setLoading(false);
      setIsConfirm(true);
    }
  };

  const handleNext = () => {
    navigate("/booking");
    setActiveProcess("booking");
  };

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-lc-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setLoading(false);

        const pdf_url = file ? URL.createObjectURL(file) : "";
        const newVersion = history.length + 1;

        setExtractedData({
          ...result,
          version: newVersion,
          pdf_url: pdf_url
        });

        setActiveVersion(history.length);
        setIsConfirm(false);
        setHasConfirmed(false);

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
      // We don't stop polling on a single network error, 
      // but you might want to add a retry limit.
    }
  };

  const handleExtract = async () => {
    try {
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("transaction_id", localStorage.getItem("transaction_id") || "");
      setLoading(true);

      const res = await api.post<{ job_id: string; status: string }>(
        "/extract-lc",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const jobId = res.data.job_id;
      if (jobId) {
        // Start polling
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
    } catch (err) {
      console.error("Extract LC failed:", err);
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to extraction service",
      });
    }
  };
  const handleExportExcel = async () => {
    const exportId = currentVersionData?.id || LcLatestId;
    const transactionId = localStorage.getItem("transaction_id");

    if (!exportId) {
      Swal.fire({
        icon: "warning",
        title: "Warning",
        text: "โปรดยืนยันข้อมูลก่อนทำการ Export",
      });
      return;
    }

    try {
      const res = await api.get(`/lc-excel/${exportId}`, {
        params: { transaction_id: transactionId },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `lc_${exportId}.xlsx`);
      document.body.appendChild(link);
      link.click();

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Export Excel สำเร็จ",
      });
    } catch (err) {
      console.error("Export Excel failed:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Export Excel ไม่สำเร็จ",
      });
    }
  }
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
                  ref={fileInputRef}
                  id="lc-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  disabled={loading || !isConfirm}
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
                <Button onClick={handleExtract} disabled={loading}>
                  {loading ? <Spinner /> : (lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data")}
                </Button>
              </div>
            )}

            {loading && !currentVersionData && (
              <div className="flex items-center justify-center p-4">
                <Spinner />
              </div>
            )}

            {!loading && currentVersionData && (
              <div className="flex gap-5 justify-between items-stretch">
                <div className="w-full min-w-0">
                  {history.length > 0 && (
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

                  <div className="flex items-center gap-2 mb-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setMarkAllCorrectTrigger((t) => t + 1)}
                      disabled={isHistory}
                    >
                      <CheckCheck className="w-4 h-4 mr-1" />
                      {lang === "th" ? "ติ๊กถูกทั้งหมด (ที่ยังไม่ติ๊ก)" : "Mark all correct (unmarked only)"}
                    </Button>
                  </div>
                  <LCForm
                    data={currentVersionData}
                    onUpdate={(updated) => {
                      if (!isHistory) {
                        setExtractedData(updated);
                      }
                    }}
                    pi={linkedPIs.map((pi) => pi.id)}
                    readOnly={isHistory}
                    markAllCorrectTrigger={markAllCorrectTrigger}
                    onFieldSearch={(jsonStr) => {
                      console.log("Field focus:", jsonStr); // ตัวนี้คือ JSON ของ field focus
                      setFieldSearch(jsonStr);               // ใช้ต่อกับ PDFScopeViewer
                    }}
                    onFieldBlur={(field, value) => {
                      console.log("Field blur:", JSON.stringify({ field, value }));
                    }}
                  />
                </div>

                <Card className="w-[55%] min-w-0 flex flex-col">
                  <CardHeader>
                    <CardTitle>ORIGINAL LC {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 flex-1 min-h-[600px] flex flex-col relative overflow-hidden">
                    {ocrLoading && (
                      <div className="flex items-center justify-center h-[600px] bg-muted rounded-md text-muted-foreground transition-all duration-300">
                        {lang === "th" ? "กำลังโหลด" : "Loading"}
                      </div>
                    )}
                    {currentVersionData?.pdf_url || file ? (
                      <PDFScopeViewer
                        pdfFile={file}
                        pdfUrl={currentVersionData?.pdf_url}
                        scale={scale}
                        onScaleChange={setScale}
                        ocrData={ocrData}
                        externalSearch={fieldSearch}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-[600px] bg-muted rounded-md text-muted-foreground transition-all duration-300">
                        {lang === "th" ? "ไม่มีเอกสาร PDF สำหรับเวอร์ชันนี้" : "No PDF available for this version"}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="flex gap-2">
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={newPiId}
                onChange={(e) => setNewPiId(e.target.value)}
              >
                <option value="">{lang === "th" ? "เลือก PI เพิ่มเติมที่เกี่ยวข้อง (ถ้ามี)" : "Select additional PI (if any)"}</option>
                {piOptions.map((pi) => (
                  <option key={pi.id} value={pi.id}>
                    {pi.invoice_id} — {pi.customer}
                  </option>
                ))}
              </select>
              <Button onClick={addLinkedPI} disabled={!newPiId}>
                {lang === "th" ? "เพิ่ม" : "Add"}
              </Button>
            </div>

            {linkedPIs.length > 0 && (
              <div className="space-y-2">
                {linkedPIs.map((pi) => (
                  <div
                    key={pi.id}
                    className="flex items-center justify-between border rounded-md p-3"
                  >
                    <span className="font-medium">{pi.invoice_id}</span>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeLinkedPI(pi.id)}
                    >
                      {lang === "th" ? "ลบ" : "Remove"}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Button
              onClick={handleConfirm}
              className='w-full'
              disabled={isHistory || loading || hasConfirmed}
            >
              {loading ? <Spinner /> : (lang === "th" ? "บันทึกลงฐานข้อมูล" : "Save to database")}
            </Button>

            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
                </p>
              </div>
              <Button
                className='w-[30%] bg-green-500 hover:bg-green-600'
                onClick={handleExportExcel}
                disabled={!currentVersionData?.id && !LcLatestId}
              >
                EXPORT EXCEL <FileOutput className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            className="w-[30%]"
            disabled={!hasConfirmed}
            onClick={handleNext}
          >
            {lang === "th" ? "ถัดไป" : "Next"} <ArrowBigRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}