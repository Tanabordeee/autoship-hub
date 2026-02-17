import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Car, AlertCircle, FileOutput } from 'lucide-react';
import { useEffect, useState } from 'react';
import { VehicleRegisterType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import Swal from 'sweetalert2';
export default function VehicleRegister() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<VehicleRegisterType | null>(null);
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const [pdfScale, setPdfScale] = useState(1.0);
  const [VehicleRegisterID, setVehicleRegisterID] = useState<number | null>(null)
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const handleNext = () => {
    setActiveProcess('si_generation');
    navigate('/si-generation');
  };
  const [selectedChassis, setSelectedChassis] = useState<string>("");
  const [chassis, setChassis] = useState<string[]>([])
  const handleChassis = async () => {
    const pi_ids = JSON.parse(localStorage.getItem("proforma_id") || "")
    if (!pi_ids) {
      return
    }
    const res = await api.post("/proforma_invoices/chassis", {
      pi_ids
    })
    // Ensure chassis numbers are unique to avoid duplicate key warnings
    const uniqueChassis = Array.isArray(res.data) ? Array.from(new Set(res.data as string[])) : [];
    setChassis(uniqueChassis)
  }
  useEffect(() => {
    handleChassis()
  }, [])
  const handleExtract = async () => {
    try {
      const transaction_id = localStorage.getItem("transaction_id") || "";
      const token = localStorage.getItem("token") || "";
      if (!file) return;
      const formData = new FormData();
      formData.append("transaction_id", transaction_id);
      formData.append("file", file);
      const res = await api.post(
        "/extract-vehicle-register",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          }

        }
      );
      setExtractedData(res.data)
      try {
        setocrLoading(true)
        const resocr = await api.post<any[]>(
          "/boundingbox",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        ).catch(err => {
          console.error("Bounding box extraction failed:", err);
          return { data: null };
        })
        setOcrData(resocr.data)
      } catch (err) {
        console.log(err)
      } finally {
        setocrLoading(false)
      }
    } catch (err) {
      console.log(err)
    }
  };
  const handleConfirm = async () => {
    try {
      const transactionIdRaw = localStorage.getItem("transaction_id");
      const lcIdRaw = localStorage.getItem("lc_id");

      const transaction_id = transactionIdRaw ? parseInt(transactionIdRaw) : null;
      const lc_id = lcIdRaw ? parseInt(lcIdRaw) : null;

      const res = await api.post("/vehicle-register", {
        payload: {
          ...extractedData,
          chassis: selectedChassis,
          lc_id: lc_id,
          transaction_id: transaction_id,
        },
      });
      setVehicleRegisterID(res.data.id)
      localStorage.setItem("vehicle_register_id", res.data.id);
      Swal.fire({
        icon: "success",
        title: "Vehicle Register created successfully",
      });
    } catch (err) {
      console.log(err)
      Swal.fire({
        icon: "error",
        title: "Vehicle Register failed",
      });
    }
  }
  const handleExcel = async () => {
    const transactionId = localStorage.getItem("transaction_id");
    await api.get(`/vehicle-register-excel/${VehicleRegisterID}`, {
      params: { transaction_id: transactionId },
      responseType: "blob",
    })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'vehicle-register.xlsx');
        document.body.appendChild(link);
        link.click();
      })
      .catch((error) => {
        console.error('Error downloading Excel file:', error);
      });
  }
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vehicle Registration</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร Vehicle Registration" : "Extract information from vehicle registration documents"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร Vehicle Registration" : "Upload Vehicle Registration"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อแยกและตรวจสอบข้อมูล Vehicle Registration" : "Upload a PDF file to extract vehicle information"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="chassis-select">{lang === "th" ? "เลือก Chassis" : "Select Chassis"}</Label>
              <select
                id="chassis-select"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={selectedChassis}
                onChange={(e) => setSelectedChassis(e.target.value)}
              >
                <option value="">{lang === "th" ? "-- กรุณาเลือก Chassis --" : "-- Please Select Chassis --"}</option>
                {chassis.map((chassis) => (
                  <option key={chassis} value={chassis}>
                    {chassis}
                  </option>
                ))}
              </select>
            </div>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="vehicle-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="vehicle-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  disabled={!selectedChassis}
                />
                <p className="text-xs text-muted-foreground">PDF files only</p>
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Car className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button onClick={handleExtract}>{lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data"}</Button>
              </div>
            )}

            {extractedData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full flex-1">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registration_no">registration_no</Label>
                      <Input id="registration_no" value={extractedData.registration_no} onChange={(e) => setExtractedData({ ...extractedData, registration_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="model_year">model_year</Label>
                      <Input id="model_year" value={extractedData.model_year} onChange={(e) => setExtractedData({ ...extractedData, model_year: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="characteristics">characteristics</Label>
                      <Input id="characteristics" value={extractedData.characteristics} onChange={(e) => setExtractedData({ ...extractedData, characteristics: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="car_engine">car_engine</Label>
                      <Input id="car_engine" value={extractedData.car_engine} onChange={(e) => setExtractedData({ ...extractedData, car_engine: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="chassisNo">chassisNo</Label>
                      <Input id="chassisNo" value={extractedData.chassis_no} onChange={(e) => setExtractedData({ ...extractedData, chassis_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="color">color</Label>
                      <Input id="color" value={extractedData.colour} onChange={(e) => setExtractedData({ ...extractedData, colour: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="total_weight">total_weight</Label>
                      <Input id="total_weight" value={extractedData.total_weight} onChange={(e) => setExtractedData({ ...extractedData, total_weight: Number(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vehicle_weight">vehicle_weight</Label>
                      <Input id="vehicle_weight" value={extractedData.vehicle_weight} onChange={(e) => setExtractedData({ ...extractedData, vehicle_weight: Number(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date_of_registration">date_of_registration</Label>
                      <Input
                        id="date_of_registration"
                        value={extractedData.date_of_registration}
                        onChange={(e) => setExtractedData({ ...extractedData, date_of_registration: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">type</Label>
                      <Input id="type" value={extractedData.type_car} onChange={(e) => setExtractedData({ ...extractedData, type_car: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registration_no">registration_no</Label>
                      <Input id="registration_no" value={extractedData.registration_no} onChange={(e) => setExtractedData({ ...extractedData, registration_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vehicle_make">vehicle_make</Label>
                      <Input id="vehicle_make" value={extractedData.vehicle_make} onChange={(e) => setExtractedData({ ...extractedData, vehicle_make: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="province">province</Label>
                      <Input id="province" value={extractedData.province} onChange={(e) => setExtractedData({ ...extractedData, province: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="model">model</Label>
                      <Input id="model" value={extractedData.model} onChange={(e) => setExtractedData({ ...extractedData, model: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fuel_type">fuel_type</Label>
                      <Input id="fuel_type" value={extractedData.fuel_type} onChange={(e) => setExtractedData({ ...extractedData, fuel_type: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seat">seat</Label>
                      <Input id="seat" value={extractedData.seat} onChange={(e) => setExtractedData({ ...extractedData, seat: Number(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="engineNo">engineNo</Label>
                      <Input id="engineNo" value={extractedData.engine_no} onChange={(e) => setExtractedData({ ...extractedData, engine_no: e.target.value })} />
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>Vehicle Registration</CardTitle>
                    <CardDescription>{ocrLoading ? "กำลังตีกรอบ..." : ""}</CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px]">
                    <PDFScopeViewer
                      pdfFile={file}
                      scale={pdfScale}
                      onScaleChange={setPdfScale}
                      ocrData={ocrData}
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <Button className='w-full' disabled={!extractedData} onClick={handleConfirm}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
            <div className='flex justify-end'>
              <Button className='w-[30%]' disabled={!extractedData} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"}</Button>
            </div>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "Note : กรุณาตรวจสอบก่อนกดยืนยัน" : "Note : Please check before clicking confirm"}
                </p>
              </div>
              <Button className='w-[30%] bg-green-500 hover:bg-green-600' disabled={!extractedData} onClick={handleExcel}>EXPORT EXCEL <FileOutput className="h-5 w-5" /></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
