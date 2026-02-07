import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { toWords } from "number-to-words"
import api from "@/lib/axios";
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
export default function SIGeneration() {
  const { lang } = useChangeLanguage();
  const { user } = useAuth();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const handleNext = async () => {
    try {
      await api.post("/confirm_si", {
        transaction_id: parseInt(localStorage.getItem("transaction_id") || "0"),
        si_id: parseInt(localStorage.getItem("si_id") || "0"),
      });
      setActiveProcess('bl_check');
      navigate('/bl-check');
    } catch (error) {
      console.log(error);
    }
  };
  const create_si = async () => {
    try {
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
      const booking_id = getLocalStorageId("booking_id");
      const user_id = JSON.parse(localStorage.getItem("pap_user") || "{}")?.id
      const transaction_id = getLocalStorageId("transaction_id");

      const res = await api.post('/si', {
        gross_weight,
        measurement: measurements,
        port_of_loading,
        port_of_discharge,
        number_of_original_bs: number_of_original_bs.toString(),
        no_of_packages,
        user_id: parseInt(user_id),
        pi_id,
        lc_id,
        seal_no,
        vehicle_register_id,
        booking_id,
        transaction_id,
        output_path: "E:\\job\\autoship-hub-server\\app\\pdf"
      }, {
        responseType: 'blob'
      });
      const siId = res.headers['x-si-id'];
      localStorage.setItem("si_id", siId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      setPdfUrl(url);

      // Validate download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SI_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Still set truthy to show "generated" state, or we could redirect
      SetSiDocument(true);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }
  const [si_document, SetSiDocument] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1.0);
  const [gross_weight, SetGrossWeight] = useState('1,2500.00');
  const [measurements, SetMeasurements] = useState('15.00');
  const [seal_no, Setseal_no] = useState("");
  const [port_of_loading, SetPortOfLoading] = useState('LAEM CHABANG, PORT IN THAILAND');
  const [port_of_discharge, SetPortOfDischarge] = useState('COLOMBO, SRI LANKA');
  const [number_of_original_bs, SetNumberOfOriginalBs] = useState(3);
  const [no_of_packages, SetNoOfPackages] = useState('01');
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">SI Generation</h1>
          <p className="text-muted-foreground">{lang === "th" ? "สร้างใบ Shipping Instructions" : "Generate Shipping Instructions from transaction data"} </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้างใบ SI DOCUMENT" : "Generate Shipping Instructions"}</CardTitle>
            <CardDescription>{lang === "th" ? "กรอกรายละเอียดเพื่อสร้างใบ SI DOCUMENT" : "Fill in the details to generate SI document"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className='grid grid-cols-2 gap-4'>
              <div className="flex flex-col gap-2">
                <Label htmlFor="gross_weight">Gross_Weight</Label>
                <Input id="gross_weight" value={gross_weight} className='w-[100%]' type="text" placeholder="Enter gross weight" onChange={(e) => SetGrossWeight(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="measurements">measurements</Label>
                <Input id="measurements" value={measurements} className='w-[100%]' type="text" placeholder="Enter measurements" onChange={(e) => SetMeasurements(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_loading">Port of Loading</Label>
                <Input id="port_of_loading" value={port_of_loading} className='w-[100%]' type="text" placeholder="Enter Port of Loading" onChange={(e) => SetPortOfLoading(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                <Input id="port_of_discharge" value={port_of_discharge} className='w-[100%]' type="text" placeholder="Enter Port of Discharge" onChange={(e) => SetPortOfDischarge(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">Number of Original Bs/L</Label>
                <Input id="post_of_discharge" value={number_of_original_bs} className='w-[100%]' type="number" placeholder="Enter Number of Original Bs/L" onChange={(e) => SetNumberOfOriginalBs(Number(e.target.value))} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">No of Packages</Label>
                <Input id="post_of_discharge" value={no_of_packages} className='w-[100%]' type="text" placeholder="Enter No of Packages" onChange={(e) => SetNoOfPackages(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="seal_no">Seal No</Label>
                <Input id="seal_no" value={seal_no} className='w-[100%]' type="text" placeholder="Enter Seal No" onChange={(e) => Setseal_no(e.target.value)} />
              </div>
            </div>

            {si_document ? (
              <div style={{ height: '900px' }}>
                <PDFScopeViewer
                  pdfUrl={pdfUrl || undefined}
                  scale={scale}
                  onScaleChange={setScale}
                />
              </div>
            ) :
              (<div className='flex items-center justify-center gap-4 m-15'>
                <FileOutput className="h-12 w-12 text-muted-foreground" />
                <p className="font-medium ">Ready for SI generation</p>
              </div>
              )}
            <Button className="w-full" disabled={!gross_weight && !measurements && !port_of_loading && !port_of_discharge && !number_of_original_bs && !no_of_packages} onClick={create_si}>
              {lang === "th" ? "สร้างใบ SI" : "Generate SI"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout >
  );
}
