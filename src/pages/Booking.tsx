import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Ship, AlertCircle, FileOutput } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookingType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import bookingpdf from "@/assets/booking.pdf"
import api from '@/lib/axios';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import Swal from 'sweetalert2';

export default function Booking() {
  const [chassis, setChassis] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BookingType | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState<string>("");
  const [docs, setDocs] = useState([bookingpdf])
  const [pdfScale, setPdfScale] = useState(1.0);
  const [bookingId, setBookingId] = useState<Number>(0);
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const handleNext = () => {
    setActiveProcess('vehicle_register');
    navigate('/vehicle-register');
  };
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
  const handleExtract = async () => {
    try {
      const transaction_id = localStorage.getItem("transaction_id") || "";
      const token = localStorage.getItem("token") || "";
      if (!file) return;
      const formData = new FormData();
      formData.append("transaction_id", transaction_id);
      formData.append("file", file);
      const res = await api.post(
        "/extract-booking",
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
        <div>
          <h1 className="text-2xl font-bold text-foreground">Container Booking</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัพโหลดและประมวลผลเอกสารการจองตู้คอนเทนเนอร์" : "Upload and process booking documents"}</p>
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
                {chassis?.map((chassis) => (
                  <option key={chassis} value={chassis}>
                    {chassis}
                  </option>
                ))}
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
                <Button onClick={handleExtract}>{lang === "th" ? "ดึงข้อมูลออกจาก PDF" : "Extract Data"}</Button>
              </div>
            )}
            {extractedData && (
              <div className='flex flex-col xl:flex-row gap-5 items-stretch min-w-0'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full min-w-0 max-h-[93vh] overflow-y-auto">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="booking_no">Booking No</Label>
                      <Input id="booking_no" value={extractedData.booking_no || ''} onChange={(e) => setExtractedData({ ...extractedData, booking_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="carrier_booking_no">Carrier Booking No</Label>
                      <Input id="carrier_booking_no" value={extractedData.carrier_booking_no || ''} onChange={(e) => setExtractedData({ ...extractedData, carrier_booking_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" value={extractedData.date || ''} onChange={(e) => setExtractedData({ ...extractedData, date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shipper">Shipper</Label>
                      <Input id="shipper" value={extractedData.shipper || ''} onChange={(e) => setExtractedData({ ...extractedData, shipper: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="consignee">Consignee</Label>
                      <Input id="consignee" value={extractedData.consignee || ''} onChange={(e) => setExtractedData({ ...extractedData, consignee: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="carrier">Carrier</Label>
                      <Input id="carrier" value={extractedData.carrier || ''} onChange={(e) => setExtractedData({ ...extractedData, carrier: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="feeder">Feeder</Label>
                      <Input id="feeder" value={extractedData.feeder || ''} onChange={(e) => setExtractedData({ ...extractedData, feeder: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vessel">Vessel</Label>
                      <Input id="vessel" value={extractedData.vessel || ''} onChange={(e) => setExtractedData({ ...extractedData, vessel: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input id="quantity" value={extractedData.quantity || ''} onChange={(e) => setExtractedData({ ...extractedData, quantity: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fob_at">FOB At</Label>
                      <Input id="fob_at" value={extractedData.fob_at || ''} onChange={(e) => setExtractedData({ ...extractedData, fob_at: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="place_of_rec">Place of Receipt</Label>
                      <Input id="place_of_rec" value={extractedData.place_of_rec || ''} onChange={(e) => setExtractedData({ ...extractedData, place_of_rec: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_loading">Port of Loading</Label>
                      <Input id="port_of_loading" value={extractedData.port_of_loading || ''} onChange={(e) => setExtractedData({ ...extractedData, port_of_loading: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_disch">Port of Discharge</Label>
                      <Input id="port_of_disch" value={extractedData.port_of_disch || ''} onChange={(e) => setExtractedData({ ...extractedData, port_of_disch: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_del">Port of Delivery</Label>
                      <Input id="port_of_del" value={extractedData.port_of_del || ''} onChange={(e) => setExtractedData({ ...extractedData, port_of_del: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="etd">ETD</Label>
                      <Input id="etd" value={extractedData.etd || ''} onChange={(e) => setExtractedData({ ...extractedData, etd: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eta_dest">ETA Destination</Label>
                      <Input id="eta_dest" value={extractedData.eta_dest || ''} onChange={(e) => setExtractedData({ ...extractedData, eta_dest: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ts_port">TS Port</Label>
                      <Input id="ts_port" value={extractedData.ts_port || ''} onChange={(e) => setExtractedData({ ...extractedData, ts_port: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cut_off_si">Cut Off S/I</Label>
                      <Input id="cut_off_si" value={extractedData.cut_off_si || ''} onChange={(e) => setExtractedData({ ...extractedData, cut_off_si: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cut_off_vgm">Cut Off VGM</Label>
                      <Input id="cut_off_vgm" value={extractedData.cut_off_vgm || ''} onChange={(e) => setExtractedData({ ...extractedData, cut_off_vgm: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="closing_date">Closing Date</Label>
                      <Input id="closing_date" value={extractedData.closing_date || ''} onChange={(e) => setExtractedData({ ...extractedData, closing_date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="return_date">Return Date</Label>
                      <Input id="return_date" value={extractedData.return_date || ''} onChange={(e) => setExtractedData({ ...extractedData, return_date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="return_yard">Return Yard</Label>
                      <Input id="return_yard" value={extractedData.return_yard || ''} onChange={(e) => setExtractedData({ ...extractedData, return_yard: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cy_date">CY Date</Label>
                      <Input id="cy_date" value={extractedData.cy_date || ''} onChange={(e) => setExtractedData({ ...extractedData, cy_date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cy_at">CY At</Label>
                      <Input id="cy_at" value={extractedData.cy_at || ''} onChange={(e) => setExtractedData({ ...extractedData, cy_at: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paperless_code">Paperless Code</Label>
                      <Input id="paperless_code" value={extractedData.paperless_code || ''} onChange={(e) => setExtractedData({ ...extractedData, paperless_code: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="final_destn">Final Destination</Label>
                      <Input id="final_destn" value={extractedData.final_destn || ''} onChange={(e) => setExtractedData({ ...extractedData, final_destn: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="first_date_return">First Date Return</Label>
                      <Input id="first_date_return" value={extractedData.first_date_return || ''} onChange={(e) => setExtractedData({ ...extractedData, first_date_return: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="booking_name">Booking Name</Label>
                      <Input id="booking_name" value={extractedData.booking_name || ''} onChange={(e) => setExtractedData({ ...extractedData, booking_name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="at_before">AT Before</Label>
                      <Input id="at_before" value={extractedData.at_before || ''} onChange={(e) => setExtractedData({ ...extractedData, at_before: e.target.value })} />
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
