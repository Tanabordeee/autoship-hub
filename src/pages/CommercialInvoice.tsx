import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, Loader2 } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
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
  const createCommercialInvoice = async () => {
    const lc_id = localStorage.getItem("lc_id");
    const pi_id = localStorage.getItem("proforma_id");
    const si_id = localStorage.getItem("si_id");
    const bv_id = localStorage.getItem("bv_id");
    const transaction_id = localStorage.getItem("transaction_id");
    const booking_id = localStorage.getItem("booking_id");
    try {
      setLoading(true);
      const res = await api.post("/commercial_invoice", {
        director,
        bank,
        lc_id,
        pi_id,
        si_id,
        bv_id,
        transaction_id,
        booking_id
      }, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data]));
      setPdfUrl(url);
      // Validate download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `commercial_invoice_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      const res_excel = await api.post("/commercial_invoice_excel", {
        director,
        bank,
        lc_id,
        pi_id,
        si_id,
        bv_id,
        transaction_id,
        booking_id
      }, {
        responseType: 'blob'
      })
      const url_excel = window.URL.createObjectURL(new Blob([res_excel.data]));
      const link_excel = document.createElement('a');
      link_excel.href = url_excel;
      link_excel.setAttribute('download', `commercial_invoice_${Date.now()}.xlsx`);
      document.body.appendChild(link_excel);
      link_excel.click();
      document.body.removeChild(link_excel);
      SetCommercialInvoice(true);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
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
