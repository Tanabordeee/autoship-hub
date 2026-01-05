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

  // Versioning State
  const [history, setHistory] = useState<InsuranceType[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0);

  const handleNext = () => {
    navigate("/commercial-invoice")
    setActiveProcess("commercial_invoice")
  }

  const handleVerifyInsurance = () => {
    if (extractedData) {
      // Mock re-upload / new version
      const newHistory = [...history, extractedData];
      setHistory(newHistory);
      const nextVersion = newHistory.length + 1;

      // Mock different data for the new version
      setExtractedData({
        ...extractedData,
        name: `INSURANCE CO., LTD. (V${nextVersion + 1})`, // Simulate change
        date_of_issue: "2025-01-12",
        engine: "2GD-999999",
      });
      setActiveVersion(newHistory.length);
    } else {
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
      setActiveVersion(0);
    }
  }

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

            {currentVersionData && (
              <div className="flex gap-5 justify-between items-start">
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
                    <h3 className="font-semibold text-lg p-0 m-0">Extracted Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="name">Name</Label>
                          {currentVersionData.name ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="name" value={currentVersionData.name} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, name: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="vessel">Vessel</Label>
                          {currentVersionData.vessel ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="vessel" value={currentVersionData.vessel} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, vessel: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="name_of_insured">Name of Insured</Label>
                          {currentVersionData.name_of_insured ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="name_of_insured" value={currentVersionData.name_of_insured} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, name_of_insured: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="on_or_about">On or About</Label>
                          {currentVersionData.on_or_about ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="on_or_about" value={currentVersionData.on_or_about} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, on_or_about: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="special_condition_and_warranties">Special Condition & Warranties</Label>
                          {currentVersionData.special_condition_and_warranties ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="special_condition_and_warranties" value={currentVersionData.special_condition_and_warranties} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, special_condition_and_warranties: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="additional_conditional">Additional Conditional</Label>
                          {currentVersionData.additional_conditional ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="additional_conditional" value={currentVersionData.additional_conditional} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, additional_conditional: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="color">Color</Label>
                          {currentVersionData.color ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="color" value={currentVersionData.color} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, color: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="year">Year</Label>
                          {currentVersionData.year ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="year" value={currentVersionData.year} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, year: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                          {currentVersionData.port_of_discharge ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="port_of_discharge" value={currentVersionData.port_of_discharge} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, port_of_discharge: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="hs_code">HS Code</Label>
                          {currentVersionData.hs_code ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="hs_code" value={currentVersionData.hs_code} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, hs_code: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="chassis_no">Chassis No</Label>
                          {currentVersionData.chassis_no ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="chassis_no" value={currentVersionData.chassis_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, chassis_no: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="engine">Engine</Label>
                          {currentVersionData.engine ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="engine" value={currentVersionData.engine} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, engine: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="lc_number">LC Number</Label>
                          {currentVersionData.lc_number ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="lc_number" value={currentVersionData.lc_number} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, lc_number: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="date_of_issue">Date of Issue</Label>
                          {currentVersionData.date_of_issue ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="date_of_issue" value={currentVersionData.date_of_issue} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, date_of_issue: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="date">Date</Label>
                          {currentVersionData.date ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="date" value={currentVersionData.date} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, date: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="commercial_bank">Commercial Bank</Label>
                          {currentVersionData.commercial_bank ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="commercial_bank" value={currentVersionData.commercial_bank} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, commercial_bank: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="certify_vehicle">Certify Vehicle</Label>
                          {currentVersionData.certify_vehicle ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="certify_vehicle" value={currentVersionData.certify_vehicle} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, certify_vehicle: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="per_commercial_invoice_no">Per Commercial Invoice No</Label>
                          {currentVersionData.per_commercial_invoice_no ? <Check className="h-5 w-5 text-green-500" /> : <X className="h-5 w-5 text-red-500" />}
                        </div>
                        <Input id="per_commercial_invoice_no" value={currentVersionData.per_commercial_invoice_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, per_commercial_invoice_no: e.target.value })} disabled={isHistory} />
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORGINAL Insurance Document {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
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
