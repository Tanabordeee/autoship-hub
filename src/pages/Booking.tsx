import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Ship, AlertCircle, FileOutput, CheckCheck } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { BookingType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import bookingpdf from "@/assets/booking.pdf"
import api from '@/lib/axios';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import Swal from 'sweetalert2';
import EditableField from '@/components/lc-check/Editable';
import ChassisStatus from '@/components/ChassisStatus';
export default function Booking() {
  const [chassis, setChassis] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BookingType | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState<string>("");
  const [docs, setDocs] = useState([bookingpdf])
  const [pdfScale, setPdfScale] = useState(1.0);
  const [bookingId, setBookingId] = useState<Number>(0);
  const [loading, setLoading] = useState(false);
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const [fieldSearch, setFieldSearch] = useState<string | null>(null);
  const [markAllCorrectTrigger, setMarkAllCorrectTrigger] = useState(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  // เพิ่ม useEffect หลังจาก setSelectedChassis
  useEffect(() => {
    if (!selectedChassis) return;
    const selectedItem = chassis.find(item => item.description === selectedChassis)
    if (!selectedItem || selectedItem.booking_id == null) {
      console.log(selectedItem.booking_id)
      setExtractedData(null);
      setOcrData(null);
      setFile(null);
      return;
    }
    localStorage.setItem("booking_id", JSON.stringify(selectedItem.booking_id));
    setFile(null);
    setExtractedData(null);
    setOcrData(null);
    const fetchBookingVersions = async () => {
      try {
        // ส่ง request ไป backend
        const res = await api.post("/get-booking", { id: selectedItem.booking_id });

        const data = res.data;
        setExtractedData(data);
      } catch (err) {
        console.error("Fetch BL versions failed:", err);
      }
    };

    fetchBookingVersions();
  }, [selectedChassis]);
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);
  const handleNext = () => {
    setActiveProcess('vehicle_register');
    navigate('/vehicle-register');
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

  // โหลด Booking ที่เคยยืนยันแล้วเมื่อมี booking_id ใน localStorage
  useEffect(() => {
    const raw = localStorage.getItem('booking_id');
    if (!raw) return;
    const id = parseInt(raw, 10);
    if (Number.isNaN(id)) return;
    let cancelled = false;
    api.post('/get-booking', { id })
      .then((res) => {
        if (cancelled) return;
        if (res.data) {
          setExtractedData(res.data);
          setBookingId(res.data.id);
        }
      })
      .catch((err) => console.error('Load booking failed:', err));
    return () => { cancelled = true; };
  }, []);

  const handleExcel = async () => {
    const transaction_id = localStorage.getItem("transaction_id");
    await api.get(`/booking-excel/${bookingId}`, {
      params: { transaction_id: transaction_id },
      responseType: "blob",
    })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'booking.xlsx');
        document.body.appendChild(link);
        link.click();
      })
      .catch((error) => {
        console.error('Error downloading Excel file:', error);
      });
  }

  const pollExtractionStatus = async (jobId: string) => {
    try {
      const res = await api.get(`/extract-booking-status/${jobId}`);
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
        "/extract-booking",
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

      const res = await api.post("/bookings", {
        payload: {
          ...extractedData,
          chassis: selectedChassis,
          lc_id: lc_id,
          transaction_id: transaction_id,
        },
      });
      setBookingId(res.data.id)
      localStorage.setItem("booking_id", res.data.id);
      Swal.fire({
        icon: "success",
        title: "Booking created successfully",
      });
    } catch (err) {
      console.log(err)
      Swal.fire({
        icon: "error",
        title: "Booking failed",
      });
    }
  }
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div className='flex justify-between'>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Container Booking</h1>
            <p className="text-muted-foreground">{lang === "th" ? "อัพโหลดและประมวลผลเอกสารการจองตู้คอนเทนเนอร์" : "Upload and process booking documents"}</p>
          </div>
          <ChassisStatus piId={JSON.parse(localStorage.getItem("proforma_id") || "")} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัพโหลดไฟล์เอกสารการจองตู้คอนเทนเนอร์" : "Upload Booking Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "เลือก Chassis และคลิกอัพโหลดไฟล์ PDF" : "Select Chassis and upload a PDF file"}</CardDescription>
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

            <div className={`border-2 border-dashed border-border rounded-lg p-8 text-center ${!selectedChassis ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="booking-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="booking-file"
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
                <Ship className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button onClick={handleExtract} disabled={loading}>{loading ? "Loading..." : (lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data")}</Button>
              </div>
            )}
            {extractedData && (
              <div className='flex flex-col xl:flex-row gap-5 items-stretch min-w-0'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full min-w-0 max-h-[93vh] overflow-y-auto">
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
                        label="Booking No"
                        value={extractedData.booking_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, booking_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Carrier Booking No"
                        value={extractedData.carrier_booking_no || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, carrier_booking_no: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Date"
                        value={extractedData.date || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, date: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Shipper"
                        value={extractedData.shipper || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, shipper: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label='Consignee'
                        value={extractedData.consignee || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, consignee: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Carrier"
                        value={extractedData.carrier || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, carrier: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Feeder"
                        value={extractedData.feeder || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, feeder: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Vessel"
                        value={extractedData.vessel || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, vessel: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Quantity"
                        value={extractedData.quantity || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, quantity: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="FOB At"
                        value={extractedData.fob_at || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, fob_at: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Place of Receipt"
                        value={extractedData.place_of_rec || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, place_of_rec: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Port of Loading"
                        value={extractedData.port_of_loading || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, port_of_loading: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Port of Discharge"
                        value={extractedData.port_of_disch || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, port_of_disch: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Port of Delivery"
                        value={extractedData.port_of_del || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, port_of_del: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="ETD"
                        value={extractedData.etd || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, etd: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="ETA Destination"
                        value={extractedData.eta_dest || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, eta_dest: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="TS Port"
                        value={extractedData.ts_port || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, ts_port: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Cut Off S/I"
                        value={extractedData.cut_off_si || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, cut_off_si: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Cut Off VGM"
                        value={extractedData.cut_off_vgm || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, cut_off_vgm: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Closing Date"
                        value={extractedData.closing_date || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, closing_date: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Return Date"
                        value={extractedData.return_date || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, return_date: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Return Yard"
                        value={extractedData.return_yard || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, return_yard: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="CY Date"
                        value={extractedData.cy_date || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, cy_date: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="CY At"
                        value={extractedData.cy_at || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, cy_at: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Paperless Code"
                        value={extractedData.paperless_code || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, paperless_code: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Final Destination"
                        value={extractedData.final_destn || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, final_destn: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="First Date Return"
                        value={extractedData.first_date_return || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, first_date_return: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="Booking Name"
                        value={extractedData.booking_name || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, booking_name: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                    <div className="space-y-2">
                      <EditableField
                        label="AT Before"
                        value={extractedData.at_before || ''}
                        onChange={(value) => setExtractedData({ ...extractedData, at_before: value })}
                        onFocusSearch={(value) => setFieldSearch(value)}
                        markAllCorrectTrigger={markAllCorrectTrigger}
                      />
                    </div>
                  </div>
                </div>
                <Card className="w-full min-w-0 flex flex-col">
                  <CardHeader>
                    <CardTitle>ORIGINAL BOOKING</CardTitle>
                    <CardDescription>{ocrLoading ? "กำลังตีกรอบ..." : ""}</CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px] overflow-hidden">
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
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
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
