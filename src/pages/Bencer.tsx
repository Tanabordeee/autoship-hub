import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, AlertCircle, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import Swal from 'sweetalert2';
import ChassisStatus from '@/components/ChassisStatus';

export default function Bencer() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const [bencer_document, setBencerDocument] = useState(false);
  const [date, setDate] = useState('');
  const [director, setDirector] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1.0);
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
  const handleNext = async () => {
    try {
      const res = await api.post("/confirm_bencer", {
        transaction_id: localStorage.getItem("transaction_id"),
        date,
        director
      })
      if (res.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Bencer Document has been confirmed!',
        })
      }
    } catch (err) {
      console.log(err)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to confirm Bencer Document',
      })
    }
  };

  const createBencer = async () => {
    const lc_id = localStorage.getItem("lc_id")
    const vehicle_register_id = localStorage.getItem("vehicle_register_id")
    const transaction_id = localStorage.getItem("transaction_id")
    const commercial_invoice_id = localStorage.getItem("commercial_invoice_id")
    try {
      setLoading(true);
      const res = await api.post("/generate-bencer", {
        lc_id,
        vehicle_register_id,
        transaction_id,
        commercial_invoice_id,
        date,
        director,
        chassis_no: selectedChassis
      }, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data]));
      setPdfUrl(url);
      // Validate download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bencer_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setBencerDocument(true);
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Bencer Document generated successfully!',
      })
    } catch (e) {
      console.log(e);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to generate Bencer Document',
      })
    } finally {
      setLoading(false);
    }
  }
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bencer Generation</h1>
            <p className="text-muted-foreground">{lang === "th" ? "สร้าง Bencer จากข้อมูลธุรกรรม" : "Generate Bencer from transaction data"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้าง Bencer Document" : "Generate Bencer Document"}</CardTitle>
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
            <div className="space-y-2">
              <Label htmlFor="date">DATE</Label>
              <Input id="date" value={date} onChange={(e) => setDate(e.target.value)} type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="director">DIRECTOR</Label>
              <Input id="director" value={director} onChange={(e) => setDirector(e.target.value)} />
            </div>

            {bencer_document ? (
              <div style={{ height: '700px' }} className='h-[80vh] overflow-auto'>
                <PDFScopeViewer
                  pdfUrl={pdfUrl || undefined}
                  scale={scale}
                  onScaleChange={setScale}
                />
              </div>
            ) : (
              loading ? (
                <div className='flex items-center justify-center gap-4 p-20'>
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="font-medium">GENERATING BENCER DOCUMENT...</p>
                </div>
              ) : (
                <div className='flex items-center justify-center gap-4 border border-border rounded-lg p-8'>
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <p className="font-medium">PLEASE SELECT DATE FOR GENERATE BENCER</p>
                    <p className="text-sm text-muted-foreground">WAITING FOR GENERATE BENCER DOCUMENT</p>
                  </div>
                </div>
              )
            )}

            <Button className="w-full" disabled={!date || !director || loading || !selectedChassis} onClick={createBencer}>
              {lang === "th" ? "สร้าง Bencer" : "Generate Bencer"}
            </Button>
            <Button className='w-full' disabled={!bencer_document || loading} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
