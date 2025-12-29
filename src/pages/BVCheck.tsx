import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X } from 'lucide-react';
import { useState } from 'react';
import { BVType } from '@/types';
import bvimg from "@/assets/bv.jpg"
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
export default function BVCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BVType | null>(null);
  const { lang } = useChangeLanguage();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const handleNext = () => {
    setActiveProcess("insurance_check");
    navigate("/insurance-check");
  }
  const handleExtract = () => {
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
  };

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
            {extractedData && (
              <div className='flex gap-5 justify-between items-start'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="bv_ref_no">BV REF NO</Label>
                        {extractedData.bv_ref_no ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="bv_ref_no" value={extractedData.bv_ref_no} onChange={(e) => setExtractedData({ ...extractedData, bv_ref_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="type_of_vehicle">Type of Vehicle</Label>
                        {extractedData.type_of_vehicle ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="type_of_vehicle" value={extractedData.type_of_vehicle} onChange={(e) => setExtractedData({ ...extractedData, type_of_vehicle: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="make">Make</Label>
                        {extractedData.make ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="make" value={extractedData.make} onChange={(e) => setExtractedData({ ...extractedData, make: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="model">Model</Label>
                        {extractedData.model ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="model" value={extractedData.model} onChange={(e) => setExtractedData({ ...extractedData, model: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="seat">Seat</Label>
                        {extractedData.seat ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="seat" value={extractedData.seat} onChange={(e) => setExtractedData({ ...extractedData, seat: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="commonly_called">Commonly Called</Label>
                        {extractedData.commonly_called ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="commonly_called" value={extractedData.commonly_called} onChange={(e) => setExtractedData({ ...extractedData, commonly_called: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="manufacture_grade">Manufacture Grade</Label>
                        {extractedData.manufacture_grade ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="manufacture_grade" value={extractedData.manufacture_grade} onChange={(e) => setExtractedData({ ...extractedData, manufacture_grade: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="body_colour">Body Colour</Label>
                        {extractedData.body_colour ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="body_colour" value={extractedData.body_colour} onChange={(e) => setExtractedData({ ...extractedData, body_colour: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="fuel_type">Fuel Type</Label>
                        {extractedData.fuel_type ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="fuel_type" value={extractedData.fuel_type} onChange={(e) => setExtractedData({ ...extractedData, fuel_type: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="year_of_manufacture">Year of Manufacture</Label>
                        {extractedData.year_of_manufacture ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="year_of_manufacture" value={extractedData.year_of_manufacture} onChange={(e) => setExtractedData({ ...extractedData, year_of_manufacture: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="inspection_mileage">Inspection Mileage</Label>
                        {extractedData.inspection_mileage ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="inspection_mileage" value={extractedData.inspection_mileage} onChange={(e) => setExtractedData({ ...extractedData, inspection_mileage: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="engine_capacity">Engine Capacity</Label>
                        {extractedData.engine_capacity ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="engine_capacity" value={extractedData.engine_capacity} onChange={(e) => setExtractedData({ ...extractedData, engine_capacity: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="engine_no">Engine No</Label>
                        {extractedData.engine_no ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="engine_no" value={extractedData.engine_no} onChange={(e) => setExtractedData({ ...extractedData, engine_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="driving_system">Driving System</Label>
                        {extractedData.driving_system ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="driving_system" value={extractedData.driving_system} onChange={(e) => setExtractedData({ ...extractedData, driving_system: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="marks_of_accident_on_chassis">Marks of Accident on Chassis</Label>
                        {extractedData.marks_of_accident_on_chassis ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="marks_of_accident_on_chassis" value={extractedData.marks_of_accident_on_chassis} onChange={(e) => setExtractedData({ ...extractedData, marks_of_accident_on_chassis: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="condition_of_chassis">Condition of Chassis</Label>
                        {extractedData.condition_of_chassis ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="condition_of_chassis" value={extractedData.condition_of_chassis} onChange={(e) => setExtractedData({ ...extractedData, condition_of_chassis: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="country_of_origin">Country of Origin</Label>
                        {extractedData.country_of_origin ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="country_of_origin" value={extractedData.country_of_origin} onChange={(e) => setExtractedData({ ...extractedData, country_of_origin: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="year_month_of_first_registration">Year Month of First Registration</Label>
                        {extractedData.year_month_of_first_registration ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="year_month_of_first_registration" value={extractedData.year_month_of_first_registration} onChange={(e) => setExtractedData({ ...extractedData, year_month_of_first_registration: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="code_no">Code No</Label>
                        {extractedData.code_no ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="code_no" value={extractedData.code_no} onChange={(e) => setExtractedData({ ...extractedData, code_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="date">Date</Label>
                        {extractedData.date ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="date" type="date" value={extractedData.date instanceof Date ? extractedData.date.toISOString().split('T')[0] : ''} onChange={(e) => setExtractedData({ ...extractedData, date: new Date(e.target.value) })} />
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORGINAL BV</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5">
                    <img
                      src={bvimg}
                      alt="PI Example"
                      className="w-full h-full object-contain"
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData}>{lang === "th" ? "ปฏิเสธ" : "Reject"}</Button>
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
