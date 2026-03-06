import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Car, AlertCircle, FileOutput, CheckCheck } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { VehicleRegisterType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import Swal from 'sweetalert2';
import EditableField from '@/components/lc-check/Editable';
import ChassisStatus from '@/components/ChassisStatus';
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
  const handleNext = () => {
    setActiveProcess('si_generation');
    navigate('/si-generation');
  };
  const [selectedChassis, setSelectedChassis] = useState<string>("");
  const [chassis, setChassis] = useState<any[]>([])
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
  // เพิ่ม useEffect หลังจาก setSelectedChassis
  useEffect(() => {
    if (!selectedChassis) return;
    const selectedItem = chassis.find(item => item.description === selectedChassis)
    if (!selectedItem || selectedItem.vehicle_register_id == null) {
      console.log(selectedItem.vehicle_register_id)
      setExtractedData(null);
      setOcrData(null);
      setFile(null);
      return;
    }
    localStorage.setItem("vehicle_register_id", JSON.stringify(selectedItem.vehicle_register_id));
    setFile(null);
    setExtractedData(null);
    setOcrData(null);
    const fetchVehicleRegisterVersion = async () => {
      try {
        // ส่ง request ไป backend
        const res = await api.post("/get-vehicle-register", { id: selectedItem.vehicle_register_id });

        const data = res.data;
        setExtractedData(data);
      } catch (err) {
        console.error("Fetch BL versions failed:", err);
      }
    };

    fetchVehicleRegisterVersion();
  }, [selectedChassis]);
  // โหลด Vehicle Register ที่เคยยืนยันแล้วเมื่อมี vehicle_register_id ใน localStorage
  useEffect(() => {
    const raw = localStorage.getItem('vehicle_register_id');
    if (!raw) return;
    const id = parseInt(raw, 10);
    if (Number.isNaN(id)) return;
    let cancelled = false;
    api.post('/get-vehicle-register', { id })
      .then((res) => {
        if (cancelled) return;
        if (res.data) {
          setExtractedData(res.data);
          setVehicleRegisterID(res.data.id);
        }
      })
      .catch((err) => console.error('Load vehicle register failed:', err));
    return () => { cancelled = true; };
  }, []);

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-vehicle-register-status/${jobId}`);
      const { status, result, error } = res.data;

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setExtractedData(result);
        setLoading(false);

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

  const [loading, setLoading] = useState(false);

  const handleExtract = async () => {
    try {
      const transaction_id = localStorage.getItem("transaction_id") || "";
      const token = localStorage.getItem("token") || "";
      if (!file) return;
      const formData = new FormData();
      formData.append("transaction_id", transaction_id);
      formData.append("file", file);
      setLoading(true);

      const res = await api.post<{ job_id: string; status: string }>(
        "/extract-vehicle-register",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          }
        }
      );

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
    } catch (err) {
      console.log(err);
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to extraction service",
      });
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
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Vehicle Registration</h1>
            <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร Vehicle Registration" : "Extract information from vehicle registration documents"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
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
                {chassis.map((item) => {
                  return (
                    <option
                      key={item.id}
                      value={item.description}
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
                <Button onClick={handleExtract} disabled={loading}>{loading ? "Loading..." : (lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data")}</Button>
              </div>
            )}

            {extractedData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full flex-1 min-w-0 max-h-[93vh] overflow-y-auto">
                  <div className="flex items-center gap-2">
                    <div className='flex justify-between w-full'>
                      <h3 className="font-semibold text-lg">Extracted Information</h3>
                      <Button type="button" variant="outline" size="sm" onClick={() => setMarkAllCorrectTrigger((t) => t + 1)}>
                        <CheckCheck className="w-4 h-4 mr-1" />
                        {lang === "th" ? "ติ๊กถูกทั้งหมด (ที่ยังไม่ติ๊ก)" : "Mark all correct (unmarked only)"}
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="space-y-2">
                      <EditableField
                        label="registration_no"
                        value={extractedData.registration_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, registration_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="model_year"
                        value={extractedData.model_year || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, model_year: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="characteristics"
                        value={extractedData.characteristics || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, characteristics: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="car_engine"
                        value={extractedData.car_engine || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, car_engine: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="chassisNo"
                        value={extractedData.chassis_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, chassis_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="color"
                        value={extractedData.colour || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, colour: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="total_weight"
                        value={extractedData.total_weight || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, total_weight: Number(value) })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="vehicle_weight"
                        value={extractedData.vehicle_weight || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, vehicle_weight: Number(value) })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="date_of_registration"
                        value={extractedData.date_of_registration || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, date_of_registration: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="type_car"
                        value={extractedData.type_car || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, type_car: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="registration_no"
                        value={extractedData.registration_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, registration_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="vehicle_make"
                        value={extractedData.vehicle_make || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, vehicle_make: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="province"
                        value={extractedData.province || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, province: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="model"
                        value={extractedData.model || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, model: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="fuel_type"
                        value={extractedData.fuel_type || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, fuel_type: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="seat"
                        value={extractedData.seat || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, seat: Number(value) })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="engineNo"
                        value={extractedData.engine_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, engine_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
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
                      externalSearch={fieldSearch}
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
