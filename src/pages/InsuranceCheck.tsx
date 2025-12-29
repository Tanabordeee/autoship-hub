import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Shield, AlertCircle, Check, X } from 'lucide-react';
import { useState } from 'react';
import { InsuranceType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import insurance1 from "@/assets/insurance1.jpg"
import insurance2 from "@/assets/insurance2.jpg"
export default function InsuranceCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<InsuranceType | null>(null);
  const { lang } = useChangeLanguage();
  const [insuranceImage, setInsuranceImage] = useState([insurance1, insurance2])
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const handleNext = () => {
    navigate("/commercial-invoice")
    setActiveProcess("commercial_invoice")
  }
  const handleVerifyInsurance = () => {
    // Mock extraction
    setExtractedData({
      name: "INSURANCE CO., LTD.",
      vessel: "OCEAN VOYAGER",
      name_of_insured: "ABC TRADING CORP",
      on_or_about: "2025-01-15",
      special_condition_and_warranties: "Standard Marine Cargo Clauses",
      additional_conditional: "None",
      color: "WHITE",
      year: "2024",
      port_of_discharge: "LAEM CHABANG, THAILAND",
      hs_code: "8703.23",
      chassis_no: "MRO1234567890",
      engine: "2GD-123456",
      lc_number: "LC-2025-9988",
      date_of_issue: "2025-01-10",
      date: "2025-01-10",
      commercial_bank: "BANGKOK BANK",
      certify_vehicle: "YES",
      per_commercial_invoice_no: "INV-2025-001"
    });
  }

  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Insurance Check</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสารประกัน" : "Upload and verify insurance documents"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสารประกัน" : "Upload Insurance Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อตรวจสอบกับฐานข้อมูล" : "Upload a PDF file to verify against database records"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="insurance-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="insurance-file"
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
                <Shield className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button onClick={handleVerifyInsurance}>{lang === "th" ? "ตรวจสอบเอกสารประกัน" : "Verify Insurance"}</Button>
              </div>
            )}

            {extractedData && (
              <div className="flex gap-5 justify-between items-start">
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                  <h3 className="font-semibold text-lg p-0 m-0">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="name">Name</Label>
                        {extractedData.name ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="name" value={extractedData.name} onChange={(e) => setExtractedData({ ...extractedData, name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="vessel">Vessel</Label>
                        {extractedData.vessel ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="vessel" value={extractedData.vessel} onChange={(e) => setExtractedData({ ...extractedData, vessel: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="name_of_insured">Name of Insured</Label>
                        {extractedData.name_of_insured ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="name_of_insured" value={extractedData.name_of_insured} onChange={(e) => setExtractedData({ ...extractedData, name_of_insured: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="on_or_about">On or About</Label>
                        {extractedData.on_or_about ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="on_or_about" value={extractedData.on_or_about} onChange={(e) => setExtractedData({ ...extractedData, on_or_about: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="special_condition_and_warranties">Special Condition & Warranties</Label>
                        {extractedData.special_condition_and_warranties ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="special_condition_and_warranties" value={extractedData.special_condition_and_warranties} onChange={(e) => setExtractedData({ ...extractedData, special_condition_and_warranties: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="additional_conditional">Additional Conditional</Label>
                        {extractedData.additional_conditional ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="additional_conditional" value={extractedData.additional_conditional} onChange={(e) => setExtractedData({ ...extractedData, additional_conditional: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="color">Color</Label>
                        {extractedData.color ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="color" value={extractedData.color} onChange={(e) => setExtractedData({ ...extractedData, color: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="year">Year</Label>
                        {extractedData.year ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="year" value={extractedData.year} onChange={(e) => setExtractedData({ ...extractedData, year: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                        {extractedData.port_of_discharge ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="port_of_discharge" value={extractedData.port_of_discharge} onChange={(e) => setExtractedData({ ...extractedData, port_of_discharge: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="hs_code">HS Code</Label>
                        {extractedData.hs_code ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="hs_code" value={extractedData.hs_code} onChange={(e) => setExtractedData({ ...extractedData, hs_code: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="chassis_no">Chassis No</Label>
                        {extractedData.chassis_no ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="chassis_no" value={extractedData.chassis_no} onChange={(e) => setExtractedData({ ...extractedData, chassis_no: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="engine">Engine</Label>
                        {extractedData.engine ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="engine" value={extractedData.engine} onChange={(e) => setExtractedData({ ...extractedData, engine: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="lc_number">LC Number</Label>
                        {extractedData.lc_number ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="lc_number" value={extractedData.lc_number} onChange={(e) => setExtractedData({ ...extractedData, lc_number: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="date_of_issue">Date of Issue</Label>
                        {extractedData.date_of_issue ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="date_of_issue" value={extractedData.date_of_issue} onChange={(e) => setExtractedData({ ...extractedData, date_of_issue: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="date">Date</Label>
                        {extractedData.date ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="date" value={extractedData.date} onChange={(e) => setExtractedData({ ...extractedData, date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="commercial_bank">Commercial Bank</Label>
                        {extractedData.commercial_bank ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="commercial_bank" value={extractedData.commercial_bank} onChange={(e) => setExtractedData({ ...extractedData, commercial_bank: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="certify_vehicle">Certify Vehicle</Label>
                        {extractedData.certify_vehicle ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="certify_vehicle" value={extractedData.certify_vehicle} onChange={(e) => setExtractedData({ ...extractedData, certify_vehicle: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="per_commercial_invoice_no">Per Commercial Invoice No</Label>
                        {extractedData.per_commercial_invoice_no ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                      </div>
                      <Input id="per_commercial_invoice_no" value={extractedData.per_commercial_invoice_no} onChange={(e) => setExtractedData({ ...extractedData, per_commercial_invoice_no: e.target.value })} />
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORGINAL Insurance Document</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 max-h-[743px] overflow-y-auto">
                    {insuranceImage.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt="PI Example"
                        className="w-full h-full object-contain mt-2"
                      />
                    ))}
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
