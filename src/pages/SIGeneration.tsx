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
import { useEffect, useState } from 'react';
import { toWords } from "number-to-words"
import api from "@/lib/axios";
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import ChassisStatus from '@/components/ChassisStatus';
export default function SIGeneration() {
  const { lang } = useChangeLanguage();
  const { user } = useAuth();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [chassis, setChassis] = useState<any[]>([])
  const [container_no, SetContainerNo] = useState("");
  const handleNext = async () => {
    try {
      await api.post("/confirm_si", {
        transaction_id: parseInt(localStorage.getItem("transaction_id") || "0"),
        si_id: parseInt(localStorage.getItem("si_id") || "0"),
        image_base64: imageBase64,
      });
      setActiveProcess('bl_check');
      navigate('/bl-check');
    } catch (error) {
      console.log(error);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setImageFile(file);

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImageBase64(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    setImageBase64(null);
  };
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
        chassis_no: selectedChassis,
        output_path: "E:\\job\\autoship-hub-server\\app\\pdf",
        container_no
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
      const res_excel = await api.post('/si-excel', {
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
        chassis_no: selectedChassis,
        output_path: "E:\\job\\autoship-hub-server\\app\\pdf",
        container_no
      }, {
        responseType: 'blob'
      });
      const url_excel = window.URL.createObjectURL(res_excel.data);
      const link_excel = document.createElement('a');
      link_excel.href = url_excel;
      link_excel.setAttribute('download', `SI_${Date.now()}.xlsx`);
      document.body.appendChild(link_excel);
      link_excel.click();
      document.body.removeChild(link_excel);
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

  // Image upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [selectedChassis, setSelectedChassis] = useState("");
  const isFormValid =
    gross_weight.trim() !== '' &&
    measurements.trim() !== '' &&
    port_of_loading.trim() !== '' &&
    port_of_discharge.trim() !== '' &&
    number_of_original_bs > 0 &&
    no_of_packages.trim() !== '' &&
    seal_no.trim() !== '' &&
    selectedChassis !== '' &&
    imageFile !== null;
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">SI Generation</h1>
            <p className="text-muted-foreground">{lang === "th" ? "สร้างใบ Shipping Instructions" : "Generate Shipping Instructions from transaction data"} </p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="chassis-select">{lang === "th" ? "เลือก Chassis" : "Select Chassis"}</Label>
          <select
            id="chassis-select"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={selectedChassis}
            onChange={(e) => setSelectedChassis(e.target.value)}
          >
            <option value="">
              {lang === "th"
                ? "-- กรุณาเลือก Chassis --"
                : "-- Please Select Chassis --"}
            </option>

            {chassis.map((item) => {
              const disabled =
                !item.booking_id || !item.vehicle_register_id

              return (
                <option
                  key={item.id}
                  value={item.description}
                  disabled={disabled}
                >
                  {item.description}
                  {disabled ? " ( รอ booking หรือ vehicle )" : ""}
                </option>
              )
            })}
          </select>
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
              <div className="flex flex-col gap-2">
                <Label htmlFor="container_no">Container No</Label>
                <Input id="container_no" value={container_no} className='w-[100%]' type="text" placeholder="Enter Container No" onChange={(e) => SetContainerNo(e.target.value)} />
              </div>
            </div>

            {/* Image Upload Section */}
            <div className="flex flex-col gap-2 mt-4">
              <Label htmlFor="container_seal_image">
                {lang === "th" ? "รูปภาพหลักฐาน Container No + Seal No" : "Container No + Seal No Evidence Photo"}
              </Label>
              <Input
                id="container_seal_image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="cursor-pointer"
              />

              {imagePreview && (
                <div className="relative mt-2 border rounded-lg p-4 bg-slate-50">
                  <div className="flex items-start gap-4">
                    <img
                      src={imagePreview}
                      alt="Container/Seal Evidence"
                      className="w-48 h-48 object-cover rounded-lg border"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-700">
                        {imageFile?.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {(imageFile?.size || 0 / 1024).toFixed(2)} KB
                      </p>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleRemoveImage}
                        className="mt-2"
                      >
                        {lang === "th" ? "ลบรูปภาพ" : "Remove Image"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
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
            <Button className="w-full" disabled={!isFormValid} onClick={create_si}>
              {lang === "th" ? "สร้างใบ SI" : "Generate SI"}
            </Button>
            <Button className='w-full' disabled={!si_document} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout >
  );
}
