import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, FileOutput } from 'lucide-react';
import { useState } from 'react';
import { BLType } from '@/types';

export default function BLCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BLType | null>(null);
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
  return (
    <AppLayout allowedRoles={['audit', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">BL Check</h1>
          <p className="text-muted-foreground">Upload and verify Bill of Lading documents</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload BL Document</CardTitle>
            <CardDescription>Upload a PDF file to verify against database records</CardDescription>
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
                <Button onClick={handleExtract}>Verify BL</Button>
              </div>
            )}
            {extractedData && (
              <div className="grid gap-4 border p-4 rounded-lg bg-card">
                <h3 className="font-semibold text-lg">Extracted Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bl_number">BL Number</Label>
                    <Input id="bl_number" value={extractedData.bl_number} onChange={(e) => setExtractedData({ ...extractedData, bl_number: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jo_number">JO Number</Label>
                    <Input id="jo_number" value={extractedData.jo_number} onChange={(e) => setExtractedData({ ...extractedData, jo_number: e.target.value })} />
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
                    <Label htmlFor="notify_party">Notify Party</Label>
                    <Input id="notify_party" value={extractedData.notify_party} onChange={(e) => setExtractedData({ ...extractedData, notify_party: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="place_of_receipt">Place of Receipt</Label>
                    <Input id="place_of_receipt" value={extractedData.place_of_receipt} onChange={(e) => setExtractedData({ ...extractedData, place_of_receipt: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="port_of_loading">Port of Loading</Label>
                    <Input id="port_of_loading" value={extractedData.port_of_loading} onChange={(e) => setExtractedData({ ...extractedData, port_of_loading: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                    <Input id="port_of_discharge" value={extractedData.port_of_discharge} onChange={(e) => setExtractedData({ ...extractedData, port_of_discharge: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ocean_vessel">Ocean Vessel</Label>
                    <Input id="ocean_vessel" value={extractedData.ocean_vessel} onChange={(e) => setExtractedData({ ...extractedData, ocean_vessel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="place_of_delivery">Place of Delivery</Label>
                    <Input id="place_of_delivery" value={extractedData.place_of_delivery} onChange={(e) => setExtractedData({ ...extractedData, place_of_delivery: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freight_payable_at">Freight Payable At</Label>
                    <Input id="freight_payable_at" value={extractedData.freight_payable_at} onChange={(e) => setExtractedData({ ...extractedData, freight_payable_at: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="number_of_original_bs">Number of Original Bs</Label>
                    <Input id="number_of_original_bs" value={extractedData.number_of_original_bs} onChange={(e) => setExtractedData({ ...extractedData, number_of_original_bs: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gross_weight">Gross Weight</Label>
                    <Input id="gross_weight" value={extractedData.gross_weight} onChange={(e) => setExtractedData({ ...extractedData, gross_weight: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="measurement">Measurement</Label>
                    <Input id="measurement" value={extractedData.measurement} onChange={(e) => setExtractedData({ ...extractedData, measurement: Number(e.target.value) })} />
                  </div>
                </div>
              </div>
            )}
            <Button className='w-full' disabled={!extractedData}>ยืนยัน</Button>
            <div className="flex items-center gap-2 bg-accent/50 justify-between rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Note : กรุณาตรวจสอบก่อนกดยืนยัน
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
