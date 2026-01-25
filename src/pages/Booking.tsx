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
import { ArrowBigRight } from 'lucide-react';
import bookingpdf from "@/assets/booking.pdf"
import api from '@/lib/axios';

export default function Booking() {
  const [chassis, setChassis] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BookingType | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState<string>("");
  const [docs, setDocs] = useState([bookingpdf])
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
    setChassis(res.data)
  }
  useEffect(() => {
    handleChassis()
  }, [])
  const handleExtract = () => {
    // Mock extraction
    setExtractedData({
      id: "001",
      at_before: "AT",
      booking_no: "BKG-2025-0001",
      date: new Date("2025-01-10"),
      user_id: "USER-123",
      cut_off_vgm: new Date("2025-01-15"),
      cut_off_si: new Date("2025-01-14"),
      name: "TEST BOOKING",
      etd: new Date("2025-01-20"),
      fob_at_quantities: "FOB BANGKOK / 100 CTNS",
      consignee: "ABC IMPORT EXPORT CO., LTD.",
      return_date: new Date("2025-01-18"),
      cy_date: new Date("2025-01-17"),
      cy_at: "BANGKOK CY",
      carrier: "MAERSK",
      closing_date: new Date("2025-01-16"),
      port_of_disch: "LOS ANGELES, USA",
      shipper: "XYZ TRADING CO., LTD.",
      port_of_del: "LOS ANGELES",
      return_yard: "LAT KRABANG DEPOT",
      port_of_loading: "BANGKOK PORT",
      eta_dest: new Date("2025-02-05"),
      feeder: "FEEDER VESSEL A",
      place_of_rec: "BANGKOK",
      paperless_code: "PLS123456",
      lc_id: "LC-2025-7890"
    });
  };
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
              <div className='flex gap-5  justify-between items-start'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="booking_no">Booking No</Label>
                      <Input id="booking_no" value={extractedData.booking_no} onChange={(e) => setExtractedData({ ...extractedData, booking_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" type="date" value={extractedData.date instanceof Date ? extractedData.date.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, date: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shipper">Shipper</Label>
                      <Input id="shipper" value={extractedData.shipper} onChange={(e) => setExtractedData({ ...extractedData, shipper: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="consignee">Consignee</Label>
                      <Input id="consignee" value={extractedData.consignee} onChange={(e) => setExtractedData({ ...extractedData, consignee: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" value={extractedData.name} onChange={(e) => setExtractedData({ ...extractedData, name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="carrier">Carrier</Label>
                      <Input id="carrier" value={extractedData.carrier} onChange={(e) => setExtractedData({ ...extractedData, carrier: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="feeder">Feeder</Label>
                      <Input id="feeder" value={extractedData.feeder} onChange={(e) => setExtractedData({ ...extractedData, feeder: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="place_of_rec">Place of Receipt</Label>
                      <Input id="place_of_rec" value={extractedData.place_of_rec} onChange={(e) => setExtractedData({ ...extractedData, place_of_rec: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_loading">Port of Loading</Label>
                      <Input id="port_of_loading" value={extractedData.port_of_loading} onChange={(e) => setExtractedData({ ...extractedData, port_of_loading: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_disch">Port of Discharge</Label>
                      <Input id="port_of_disch" value={extractedData.port_of_disch} onChange={(e) => setExtractedData({ ...extractedData, port_of_disch: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port_of_del">Port of Delivery</Label>
                      <Input id="port_of_del" value={extractedData.port_of_del} onChange={(e) => setExtractedData({ ...extractedData, port_of_del: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="etd">ETD</Label>
                      <Input id="etd" type="date" value={extractedData.etd instanceof Date ? extractedData.etd.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, etd: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eta_dest">ETA Destination</Label>
                      <Input id="eta_dest" type="date" value={extractedData.eta_dest instanceof Date ? extractedData.eta_dest.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, eta_dest: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cut_off_si">Cut Off S/I</Label>
                      <Input id="cut_off_si" type="date" value={extractedData.cut_off_si instanceof Date ? extractedData.cut_off_si.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, cut_off_si: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cut_off_vgm">Cut Off VGM</Label>
                      <Input id="cut_off_vgm" type="date" value={extractedData.cut_off_vgm instanceof Date ? extractedData.cut_off_vgm.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, cut_off_vgm: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="closing_date">Closing Date</Label>
                      <Input id="closing_date" type="date" value={extractedData.closing_date instanceof Date ? extractedData.closing_date.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, closing_date: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="return_date">Return Date</Label>
                      <Input id="return_date" type="date" value={extractedData.return_date instanceof Date ? extractedData.return_date.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, return_date: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="return_yard">Return Yard</Label>
                      <Input id="return_yard" value={extractedData.return_yard} onChange={(e) => setExtractedData({ ...extractedData, return_yard: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cy_date">CY Date</Label>
                      <Input id="cy_date" type="date" value={extractedData.cy_date instanceof Date ? extractedData.cy_date.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, cy_date: new Date(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cy_at">CY At</Label>
                      <Input id="cy_at" value={extractedData.cy_at} onChange={(e) => setExtractedData({ ...extractedData, cy_at: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paperless_code">Paperless Code</Label>
                      <Input id="paperless_code" value={extractedData.paperless_code} onChange={(e) => setExtractedData({ ...extractedData, paperless_code: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lc_id">LC ID</Label>
                      <Input id="lc_id" value={extractedData.lc_id} onChange={(e) => setExtractedData({ ...extractedData, lc_id: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fob_at_quantities">FOB/Quantities</Label>
                      <Input id="fob_at_quantities" value={extractedData.fob_at_quantities} onChange={(e) => setExtractedData({ ...extractedData, fob_at_quantities: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="at_before">AT Before</Label>
                      <Input id="at_before" value={extractedData.at_before} onChange={(e) => setExtractedData({ ...extractedData, at_before: e.target.value })} />
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORIGINAL BOOKING</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5">
                    <iframe
                      src={docs[0]}
                      title={`Booking Document`}
                      className="w-full h-[600px] border-none"
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <Button className='w-full' disabled={!extractedData} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
                </p>
              </div>
              <Button className='w-[30%] bg-green-500 hover:bg-green-600' disabled={!extractedData}>EXPORT EXCEL <FileOutput className="h-5 w-5" /></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
