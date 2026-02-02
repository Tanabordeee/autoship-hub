import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BVType } from '@/types';
import bvpdf from "@/assets/bv.pdf"
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
export default function BVCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BVType | null>(null);
  const { lang } = useChangeLanguage();
  const [docs, setDocs] = useState([bvpdf])
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState("");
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
  const handleNext = () => {
    setActiveProcess("insurance_check");
    navigate("/insurance-check");
  }

  // Versioning State
  const [history, setHistory] = useState<BVType[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);

  const handleExtract = () => {
    if (extractedData) {
      // Mock re-upload / new version
      const newHistory = [...history, extractedData];
      setHistory(newHistory);
      const nextVersion = newHistory.length + 1;

      // Mock different data for the new version
      setExtractedData({
        ...extractedData,
        version: nextVersion + 1,
        inspection_mileage: "45,500 KM", // Simulate change
        bv_ref_no: `BVREF-2025-0001-V${nextVersion + 1}`,
      });
      setActiveVersion(newHistory.length);
    } else {
      // Mock extraction
      setExtractedData({
        type_of_vehicle: "PASSENGER CAR",
        make: "TOYOTA",
        model: "HILUX REVO",
        seat: "5",
        commonly_called: "DOUBLE CAB",
        manufacture_grade: "G",
        body_colour: "WHITE",
        fuel_type: "DIESEL",
        year_of_manufacture: "2022",
        inspection_mileage: "45,230 KM",
        engine_capacity: "2393 CC",
        engine_no: "2GD-FTV-1234567",
        driving_system: "4WD",
        marks_of_accident_on_chassis: "NO",
        condition_of_chassis: "GOOD",
        country_of_origin: "JAPAN",
        lc_no: "LC-2025-00123",
        year_month_of_first_registration: "2022-06",
        code_no: "BV-TH-998877",
        date: new Date("2025-01-12"),
        bv_ref_no: "BVREF-2025-0001",
        lc_id: "LCID-789456",
        version: 1,
      });
      setActiveVersion(0);
    }
  };

  const getDisplayData = () => {
    if (activeVersion === history.length) {
      return extractedData;
    }
    return history[activeVersion];
  };

  const currentVersionData = getDisplayData();
  const isHistory = activeVersion < history.length;

  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">BV Check</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร BV" : "Upload and verify BV documents"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร BV" : "Upload BV Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อตรวจสอบกับฐานข้อมูล" : "Upload and verify BV documents"}</CardDescription>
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
                <Label htmlFor="bv-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="bv-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  disabled={!selectedChassis}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-muted-foreground">PDF files only</p>
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <FileSearch className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button onClick={handleExtract}>{lang === "th" ? "ตรวจสอบเอกสาร BV" : "Verify BV"}</Button>
              </div>
            )}
            {currentVersionData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="w-full">
                  {/* Version Tabs */}
                  {(history.length > 0) && (
                    <div className="flex gap-2 mb-4">
                      {history.map((_, idx) => (
                        <Button
                          key={idx}
                          variant={idx === activeVersion ? "default" : "outline"}
                          size="sm"
                          onClick={() => setActiveVersion(idx)}
                        >
                          Version {idx + 1}
                        </Button>
                      ))}
                      <Button
                        variant={activeVersion === history.length ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveVersion(history.length)}
                      >
                        Current (V{history.length + 1})
                      </Button>
                    </div>
                  )}

                  <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                    <h3 className="font-semibold text-lg">Extracted Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="bv_ref_no">BV REF NO</Label>
                          {currentVersionData.bv_ref_no ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="bv_ref_no" value={currentVersionData.bv_ref_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bv_ref_no: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="type_of_vehicle">Type of Vehicle</Label>
                          {currentVersionData.type_of_vehicle ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="type_of_vehicle" value={currentVersionData.type_of_vehicle} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, type_of_vehicle: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="make">Make</Label>
                          {currentVersionData.make ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="make" value={currentVersionData.make} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, make: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="model">Model</Label>
                          {currentVersionData.model ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="model" value={currentVersionData.model} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, model: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="seat">Seat</Label>
                          {currentVersionData.seat ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="seat" value={currentVersionData.seat} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, seat: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="commonly_called">Commonly Called</Label>
                          {currentVersionData.commonly_called ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="commonly_called" value={currentVersionData.commonly_called} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, commonly_called: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="manufacture_grade">Manufacture Grade</Label>
                          {currentVersionData.manufacture_grade ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="manufacture_grade" value={currentVersionData.manufacture_grade} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, manufacture_grade: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="body_colour">Body Colour</Label>
                          {currentVersionData.body_colour ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="body_colour" value={currentVersionData.body_colour} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, body_colour: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="fuel_type">Fuel Type</Label>
                          {currentVersionData.fuel_type ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="fuel_type" value={currentVersionData.fuel_type} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, fuel_type: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="year_of_manufacture">Year of Manufacture</Label>
                          {currentVersionData.year_of_manufacture ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="year_of_manufacture" value={currentVersionData.year_of_manufacture} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, year_of_manufacture: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="inspection_mileage">Inspection Mileage</Label>
                          {currentVersionData.inspection_mileage ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="inspection_mileage" value={currentVersionData.inspection_mileage} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, inspection_mileage: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="engine_capacity">Engine Capacity</Label>
                          {currentVersionData.engine_capacity ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="engine_capacity" value={currentVersionData.engine_capacity} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, engine_capacity: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="engine_no">Engine No</Label>
                          {currentVersionData.engine_no ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="engine_no" value={currentVersionData.engine_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, engine_no: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="driving_system">Driving System</Label>
                          {currentVersionData.driving_system ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="driving_system" value={currentVersionData.driving_system} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, driving_system: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="marks_of_accident_on_chassis">Marks of Accident on Chassis</Label>
                          {currentVersionData.marks_of_accident_on_chassis ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="marks_of_accident_on_chassis" value={currentVersionData.marks_of_accident_on_chassis} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, marks_of_accident_on_chassis: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="condition_of_chassis">Condition of Chassis</Label>
                          {currentVersionData.condition_of_chassis ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="condition_of_chassis" value={currentVersionData.condition_of_chassis} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, condition_of_chassis: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="country_of_origin">Country of Origin</Label>
                          {currentVersionData.country_of_origin ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="country_of_origin" value={currentVersionData.country_of_origin} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, country_of_origin: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="year_month_of_first_registration">Year Month of First Registration</Label>
                          {currentVersionData.year_month_of_first_registration ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="year_month_of_first_registration" value={currentVersionData.year_month_of_first_registration} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, year_month_of_first_registration: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="code_no">Code No</Label>
                          {currentVersionData.code_no ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="code_no" value={currentVersionData.code_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, code_no: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="date">Date</Label>
                          {currentVersionData.date ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="date" type="date" value={currentVersionData.date instanceof Date ? currentVersionData.date.toISOString().split('T')[0] : ''} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, date: new Date(e.target.value) })} disabled={isHistory} />
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>ORGINAL BV {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px]">
                    <PDFScopeViewer
                      pdfUrl={docs[activeVersion % docs.length]}
                      scale={pdfScale}
                      onScaleChange={setPdfScale}
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData || isHistory} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData || isHistory}>{lang === "th" ? "ปฏิเสธ" : "Reject"}</Button>
            </div>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Note : {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please check before clicking confirm"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
