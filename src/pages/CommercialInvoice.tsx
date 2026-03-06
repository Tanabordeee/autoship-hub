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
import ChassisStatus from '@/components/ChassisStatus';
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
  const [chassis, setChassis] = useState<any[]>([])
  const [selectedChassis, setSelectedChassis] = useState("");
  const handleChassis = async () => {
    const pi_ids = JSON.parse(localStorage.getItem("proforma_id") || "[]")

    if (!pi_ids) return

    const res = await api.get(`/pi_items/${pi_ids}`)

    setChassis(res.data)
  }
  useEffect(() => {
    handleChassis()
  }, []);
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
        bank,
        chassis_no: selectedChassis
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
      const { status, result } = res.data;

      if (status === "completed") {

        const filePath = result?.output_path

        if (type === "pdf" && filePath) {

          const file = await api.get("/download-file", {
            params: { path: filePath },
            responseType: "blob"
          })

          const url = URL.createObjectURL(file.data)

          setPdfUrl(url)   // ⭐ สำคัญ
          const a = document.createElement("a")
          a.href = url
          a.download = "commercial_invoice.pdf"
          a.click()
          if (pdfPollingRef.current) {
            clearInterval(pdfPollingRef.current)
            pdfPollingRef.current = null
          }

        }

        if (type === "excel" && filePath) {

          const file = await api.get("/download-file", {
            params: { path: filePath },
            responseType: "blob"
          })

          const url = window.URL.createObjectURL(file.data)

          const a = document.createElement("a")
          a.href = url
          a.download = "commercial_invoice.xlsx"
          a.click()

          if (excelPollingRef.current) {
            clearInterval(excelPollingRef.current)
            excelPollingRef.current = null
          }
        }

        if (!pdfPollingRef.current && !excelPollingRef.current) {
          setLoading(false)
          SetCommercialInvoice(true)
        }

      }

    } catch (err) {
      console.error(err)
    }
  }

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
      booking_id: parseInt(booking_id || "0"),
      chassis_no: selectedChassis,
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
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Commercial Invoice</h1>
            <p className="text-muted-foreground">{lang === "th" ? "สร้าง Commercial Invoice จากข้อมูลธุรกรรม" : "Generate Commercial Invoice from transaction data"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}</CardTitle>
            <br />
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
                  const disabled = !item.booking_id || !item.vehicle_register_id || !item.si_id || !item.bl_id || !item.bv_id || !item.insurance_id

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
            <Button className="w-full" disabled={!director || !bank || !selectedChassis} onClick={createCommercialInvoice}>
              {lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
