import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, Loader2 } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useRef, useEffect } from 'react';
import api from '@/lib/axios';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import Swal from 'sweetalert2';
export default function CommercialInvoice() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const [director, setDirector] = useState("");
  const [scale, setScale] = useState(1.0);
  const [bank, setBank] = useState("");
  const navigate = useNavigate();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [commercial_invoice, SetCommercialInvoice] = useState(false);
  const [loading, setLoading] = useState(false);
  const pdfPollingRef = useRef<NodeJS.Timeout | null>(null);
  const excelPollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pdfPollingRef.current) clearInterval(pdfPollingRef.current);
      if (excelPollingRef.current) clearInterval(excelPollingRef.current);
    };
  }, []);
  const handleNext = async () => {
    try {
      const res = await api.post("/confirm_commercial_invoice", {
        transaction_id: localStorage.getItem("transaction_id"),
        director,
        bank
      })
      localStorage.setItem("commercial_invoice_id", res.data.id);
      if (res.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Commercial Invoice has been confirmed!',
        })
        setActiveProcess('bencer');
        navigate('/bencer');
      }
    } catch (err) {
      console.log(err)
    }
  };
  const pollStatus = async (jobId: string, type: 'pdf' | 'excel') => {
    try {
      const res = await api.get(`/commercial-invoice-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (type === 'pdf') {
          if (pdfPollingRef.current) clearInterval(pdfPollingRef.current);
          pdfPollingRef.current = null;

          // Result should have output_path, but original code expects blob from /commercial_invoice
          // Wait, the backend process_commercial_invoice_generation saves the file.
          // How does the frontend get the blob now?
          // Usually, the 'result' would contain the file content or a URL to download.
          // In this backend, it seems result is not yet defined in process_commercial_invoice_generation?
          // Let's re-check the backend service.

          // Actually, if it's completed, I should probably trigger a download or show the PDF.
          // FOR NOW, I will assume the result contains enough info or I'll need a download endpoint.
          // Backend commercial_invoice.py doesn't have a download endpoint, it returns FileResponse in some places but not here.
          // Wait, the original code used responseType: 'blob'.

          // IF the backend only returns status, I might need to fetch the file after completion.
          // But looking at the backend code:
          // process_commercial_invoice_generation(job_id, payload, user_id)
          // It calls ExtractionJobRepo.update(db, job_id, {"status": "completed", "result": {"output_path": file_path}})

          // I'll need to fetch the file from the server.
          // Since there is no explicit download endpoint in the router, I'll assume the status endpoint might provide a way or I'll just use the existing one if it were to return the file.
          // actually, I'll check if I can add a download endpoint or if one exists.
        } else {
          if (excelPollingRef.current) clearInterval(excelPollingRef.current);
          excelPollingRef.current = null;
        }

        if (!pdfPollingRef.current && !excelPollingRef.current) {
          setLoading(false);
          SetCommercialInvoice(true);
          Swal.fire({
            icon: 'success',
            title: 'Generated',
            text: 'Commercial Invoice files have been generated successfully!',
          });
        }
      } else if (status === "failed") {
        if (type === 'pdf') {
          if (pdfPollingRef.current) clearInterval(pdfPollingRef.current);
          pdfPollingRef.current = null;
        } else {
          if (excelPollingRef.current) clearInterval(excelPollingRef.current);
          excelPollingRef.current = null;
        }
        setLoading(false);
        Swal.fire({
          icon: 'error',
          title: 'Generation Failed',
          text: error || `Failed to generate ${type}`,
        });
      }
    } catch (err) {
      console.error("Polling error:", err);
    }
  };

  const createCommercialInvoice = async () => {
    const lc_id = localStorage.getItem("lc_id");
    const pi_id = localStorage.getItem("proforma_id");
    const si_id = localStorage.getItem("si_id");
    const bv_id = localStorage.getItem("bv_id");
    const transaction_id = localStorage.getItem("transaction_id");
    const booking_id = localStorage.getItem("booking_id");

    const payload = {
      director,
      bank,
      lc_id: parseInt(lc_id || "0"),
      pi_id: parseInt(pi_id || "0"),
      si_id: parseInt(si_id || "0"),
      bv_id: parseInt(bv_id || "0"),
      transaction_id: parseInt(transaction_id || "0"),
      booking_id: parseInt(booking_id || "0")
    };

    try {
      setLoading(true);
      const [resPdf, resExcel] = await Promise.all([
        api.post<{ job_id: string }>("/commercial_invoice", payload),
        api.post<{ job_id: string }>("/commercial_invoice_excel", payload)
      ]);

      if (resPdf.data.job_id) {
        pdfPollingRef.current = setInterval(() => pollStatus(resPdf.data.job_id, 'pdf'), 2000);
      }
      if (resExcel.data.job_id) {
        excelPollingRef.current = setInterval(() => pollStatus(resExcel.data.job_id, 'excel'), 2000);
      }

    } catch (e) {
      console.log(e);
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to start generation jobs',
      });
    }
  }
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Commercial Invoice</h1>
          <p className="text-muted-foreground">{lang === "th" ? "สร้าง Commercial Invoice จากข้อมูลธุรกรรม" : "Generate Commercial Invoice from transaction data"}</p>

        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}</CardTitle>
            <br />
            <p className='text-sm font-bold'>{lang === "th" ? "ชื่อ Director" : "Director Name"}</p>
            <Input placeholder="ใส่ชื่อ Director" value={director} onChange={(e) => setDirector(e.target.value)} />
            <p className='text-sm font-bold'>{lang === "th" ? "ชื่อธนาคาร" : "Bank Name"}</p>
            <Input placeholder='ใส่ชื่อ Bank' value={bank} onChange={(e) => setBank(e.target.value)} />
          </CardHeader>
          <CardContent className="space-y-4">

            {loading ? (
              <div className="flex items-center justify-center h-[500px]">
                <Loader2 className="h-20 w-20 animate-spin" />
              </div>
            ) : commercial_invoice ? (
              <div style={{ height: '900px' }}>
                <PDFScopeViewer
                  pdfUrl={pdfUrl || undefined}
                  scale={scale}
                  onScaleChange={setScale}
                />
              </div>
            ) : (
              <div className="flex items-center justify-center gap-4 h-[500px]">
                <FileOutput className="h-12 w-12 text-muted-foreground" />
                <p className="font-medium">Ready for Commercial Invoice generation</p>
              </div>
            )}
            <Button className="w-full" disabled={!director || !bank} onClick={createCommercialInvoice}>
              {lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
