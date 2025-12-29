import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X } from 'lucide-react';
import { useState } from 'react';
import { BLType } from '@/types';
import blimg from "@/assets/bl.png"
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
export default function BLCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BLType | null>(null);
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const handleExtract = () => {
    // Mock extraction
    setExtractedData({
      bl_number: "BKG-2025-0001",
      jo_number: "JO-2025-0001",
      shipper: "ABC IMPORT EXPORT CO., LTD.",
      consignee: "XYZ TRADING CO., LTD.",
      notify_party: "NOTIFY PARTY",
      place_of_receipt: "BANGKOK",
      port_of_loading: "BANGKOK PORT",
      port_of_discharge: "LOS ANGELES, USA",
      ocean_vessel: "MAERSK",
      place_of_delivery: "LOS ANGELES",
      freight_payable_at: "BANGKOK",
      number_of_original_bs: "1",
      gross_weight: 100,
      measurement: 100,
    });
  };
  const handleNext = () => {
    setActiveProcess('bv_check');
    navigate('/bv-check');
  };
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">BL Check</h1>
          <p className="text-muted-foreground">{lang === "th" ? "อัปโหลดและตรวจสอบเอกสาร BL" : "Upload and verify BL documents"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "อัปโหลดเอกสาร BL" : "Upload BL Document"}</CardTitle>
            <CardDescription>{lang === "th" ? "อัปโหลดไฟล์ PDF เพื่อตรวจสอบกับฐานข้อมูล" : "Upload a PDF file to verify against database records"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="bl-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="bl-file"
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
                <Button onClick={handleExtract}>{lang === "th" ? "ตรวจสอบเอกสาร BL" : "Verify"}</Button>
              </div>
            )}
            {extractedData && (
              <div className='flex gap-5 justify-between items-start'>
                <div className="grid gap-4 border p-4 rounded-lg bg-card w-full">
                  <h3 className="font-semibold text-lg">Extracted Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="bl_number">BL Number</Label>
                        {extractedData.bl_number ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="bl_number" value={extractedData.bl_number} onChange={(e) => setExtractedData({ ...extractedData, bl_number: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="jo_number">JO Number</Label>
                        {extractedData.jo_number ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="jo_number" value={extractedData.jo_number} onChange={(e) => setExtractedData({ ...extractedData, jo_number: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="shipper">Shipper</Label>
                        {extractedData.shipper ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="shipper" value={extractedData.shipper} onChange={(e) => setExtractedData({ ...extractedData, shipper: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="consignee">Consignee</Label>
                        {extractedData.consignee ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="consignee" value={extractedData.consignee} onChange={(e) => setExtractedData({ ...extractedData, consignee: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="notify_party">Notify Party</Label>
                        {extractedData.notify_party ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="notify_party" value={extractedData.notify_party} onChange={(e) => setExtractedData({ ...extractedData, notify_party: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="place_of_receipt">Place of Receipt</Label>
                        {extractedData.place_of_receipt ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="place_of_receipt" value={extractedData.place_of_receipt} onChange={(e) => setExtractedData({ ...extractedData, place_of_receipt: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="port_of_loading">Port of Loading</Label>
                        {extractedData.port_of_loading ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="port_of_loading" value={extractedData.port_of_loading} onChange={(e) => setExtractedData({ ...extractedData, port_of_loading: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                        {extractedData.port_of_discharge ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="port_of_discharge" value={extractedData.port_of_discharge} onChange={(e) => setExtractedData({ ...extractedData, port_of_discharge: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="ocean_vessel">Ocean Vessel</Label>
                        {extractedData.ocean_vessel ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="ocean_vessel" value={extractedData.ocean_vessel} onChange={(e) => setExtractedData({ ...extractedData, ocean_vessel: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="place_of_delivery">Place of Delivery</Label>
                        {extractedData.place_of_delivery ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="place_of_delivery" value={extractedData.place_of_delivery} onChange={(e) => setExtractedData({ ...extractedData, place_of_delivery: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="freight_payable_at">Freight Payable At</Label>
                        {extractedData.freight_payable_at ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="freight_payable_at" value={extractedData.freight_payable_at} onChange={(e) => setExtractedData({ ...extractedData, freight_payable_at: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="number_of_original_bs">Number of Original Bs</Label>
                        {extractedData.number_of_original_bs ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="number_of_original_bs" value={extractedData.number_of_original_bs} onChange={(e) => setExtractedData({ ...extractedData, number_of_original_bs: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="gross_weight">Gross Weight</Label>
                        {extractedData.gross_weight ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="gross_weight" value={extractedData.gross_weight} onChange={(e) => setExtractedData({ ...extractedData, gross_weight: Number(e.target.value) })} />
                    </div>
                    <div className="space-y-2">
                      <div className='flex items-center gap-2'>
                        <Label htmlFor="measurement">Measurement</Label>
                        {extractedData.measurement ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <Input id="measurement" value={extractedData.measurement} onChange={(e) => setExtractedData({ ...extractedData, measurement: Number(e.target.value) })} />
                    </div>
                  </div>
                </div>
                <Card className="w-[50%]">
                  <CardHeader>
                    <CardTitle>ORGINAL BL</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5  max-h-[575px] overflow-y-auto">
                    <img
                      src={blimg}
                      alt="PI Example"
                      className="w-full h-full object-contain"
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData}>{lang === "th" ? "ไม่อนุมัติ" : "Reject"}</Button>
            </div>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {lang === "th" ? "กรุณาตรวจสอบก่อนกดยืนยัน" : "Please verify before clicking confirm"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
