import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSearch, AlertCircle, Check, X } from 'lucide-react';
import { useState } from 'react';
import { BLType } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useNavigate } from 'react-router-dom';
import { useProcess } from '@/contexts/ProcessContext';
import PDFScopeViewer from '@/components/lc-check/PDFScopeViewer';
import api from '@/lib/axios';
import { Textarea } from '@/components/ui/textarea';
export default function BLCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BLType | null>(null);
  const { lang } = useChangeLanguage();
  const [loading, setLoading] = useState(false)
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  // Versioning State
  const [history, setHistory] = useState<BLType[]>([]);
  const [checkData, setcheckData] = useState<any>();
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);

  const handleExtract = async () => {
    if (extractedData) {
      // Mock re-upload / new version
      const newHistory = [...history, extractedData];
      setHistory(newHistory);
      const nextVersion = newHistory.length + 1;

      // Mock different data for the new version
      setExtractedData({
        ...extractedData,
        bl_number: `BKG-2025-0001-V${nextVersion + 1}`,
        gross_weight: extractedData.gross_weight + 50, // Simulate change
      });
      setActiveVersion(newHistory.length);
    } else {
      const transaction_id = localStorage.getItem("transaction_id")
      const formData = new FormData();
      formData.append('file', file);
      formData.append("transaction_id", transaction_id)
      try {
        setLoading(true)
        const response = await api.post('/extract-bl', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        setExtractedData(response.data);
        const getLocalStorageId = (key: string): number | null => {
          const item = localStorage.getItem(key);
          if (!item) return null;
          try {
            const parsed = JSON.parse(item);
            if (Array.isArray(parsed)) {
              return parsed.length > 0 ? parseInt(parsed[parsed.length - 1]) : null;
            }
            return parseInt(item);
          } catch {
            return parseInt(item);
          }
        };

        const pi_id = getLocalStorageId("proforma_id");
        const lc_id = getLocalStorageId("lc_id");
        const vehicle_register_id = getLocalStorageId("vehicle_register_id");
        const si_id = getLocalStorageId("si_id")
        const booking_id = getLocalStorageId("booking_id");
        const checkData = await api.post("/get-check-bl", {
          pi_id,
          lc_id,
          vehicle_register_id,
          booking_id,
          si_id
        })
        setcheckData(checkData.data)
      } catch (e) {
        console.log(e)
      } finally {
        setLoading(false)
      }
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
  const handleNext = () => {
    setActiveProcess('bv_check');
    navigate('/bv-check');
  };

  const checkMatch = (val1: any, val2: any) => {
    if (val2 == null || val2 == undefined || val2 == "") return true;
    if (!val1 && !val2) return true;
    if (!val1 || !val2) return false;
    const s1 = String(val1).trim().toLowerCase().replace(/\s+/g, ' ');
    const s2 = String(val2).trim().toLowerCase().replace(/\s+/g, ' ');
    return s1.includes(s2) || s2.includes(s1);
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
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <FileSearch className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                {loading ? <Button disabled>Loading...</Button> : <Button onClick={handleExtract}>{lang === "th" ? "ตรวจสอบเอกสาร BL" : "Verify"}</Button>}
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
                          <Label htmlFor="bl_number">BL Number</Label>
                          {currentVersionData.bl_number ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="bl_number" value={currentVersionData.bl_number} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bl_number: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="jo_number">JO Number</Label>
                          {currentVersionData.jo_number ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="jo_number" value={currentVersionData.jo_number} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, jo_number: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="shipper">Shipper</Label>
                          {checkMatch(currentVersionData.shipper, checkData?.booking?.shipper) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.shipper}</p>
                            </div>
                          )}
                        </div>
                        <Textarea id="shipper" value={currentVersionData.shipper} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, shipper: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="consignee">Consignee</Label>
                          {checkMatch(currentVersionData.consignee, checkData?.lc?.applicant_50) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.lc?.applicant_50}</p>
                            </div>
                          )}
                        </div>
                        <Input id="consignee" value={currentVersionData.consignee} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, consignee: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="notify_party">Notify Party</Label>
                          {checkMatch(currentVersionData.notify_party, checkData?.lc?.applicant_50) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.lc?.applicant_50}</p>
                            </div>
                          )}
                        </div>
                        <Input id="notify_party" value={currentVersionData.notify_party} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, notify_party: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="place_of_receipt">Place of Receipt</Label>
                          {checkMatch(currentVersionData.place_of_receipt, checkData?.booking?.place_of_rec) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.place_of_rec}</p>
                            </div>
                          )}
                        </div>
                        <Input id="place_of_receipt" value={currentVersionData.place_of_receipt} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, place_of_receipt: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="port_of_loading">Port of Loading</Label>
                          {checkMatch(currentVersionData.port_of_loading, checkData?.booking?.port_of_loading) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_loading}</p>
                            </div>
                          )}
                        </div>
                        <Input id="port_of_loading" value={currentVersionData.port_of_loading} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, port_of_loading: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                          {checkMatch(currentVersionData.port_of_discharge, checkData?.booking?.port_of_disch) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_disch}</p>
                            </div>
                          )}
                        </div>
                        <Input id="port_of_discharge" value={currentVersionData.port_of_discharge} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, port_of_discharge: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="ocean_vessel">Ocean Vessel</Label>
                          {checkMatch(currentVersionData.ocean_vessel, checkData?.booking?.feeder) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.feeder}</p>
                            </div>
                          )}
                        </div>
                        <Input id="ocean_vessel" value={currentVersionData.ocean_vessel} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, ocean_vessel: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="place_of_delivery">Place of Delivery</Label>
                          {checkMatch(currentVersionData.place_of_delivery, checkData?.booking?.port_of_del) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.port_of_del}</p>
                            </div>
                          )}
                        </div>
                        <Input id="place_of_delivery" value={currentVersionData.place_of_delivery} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, place_of_delivery: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="freight_payable_at">Freight Payable At</Label>
                          {currentVersionData.freight_payable_at ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.freight_payable_at}</p>
                            </div>
                          )}
                        </div>
                        <Input id="freight_payable_at" value={currentVersionData.freight_payable_at} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, freight_payable_at: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="number_of_original_bs">Number of Original Bs</Label>
                          {checkMatch(currentVersionData.number_of_original_bl, checkData?.number_of_original_bs) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.number_of_original_bs}</p>
                            </div>
                          )}
                        </div>
                        <Input id="number_of_original_bs" value={currentVersionData.number_of_original_bl} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, number_of_original_bl: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="gross_weight">Gross Weight</Label>
                          {checkMatch(currentVersionData.gross_weight, checkData?.si?.gross_weight) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.gross_weight}</p>
                            </div>
                          )}
                        </div>
                        <Input id="gross_weight" value={currentVersionData.gross_weight || ''} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, gross_weight: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="measurement">Measurement</Label>
                          {checkMatch(currentVersionData.measurement, checkData?.si?.measurement) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.measurement}</p>
                            </div>
                          )}
                        </div>
                        <Input id="measurement" value={currentVersionData.measurement || ''} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, measurement: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="cy_cf">CY CF</Label>
                          {checkMatch(currentVersionData.cy_cf, checkData?.booking?.cy_at) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.cy_at}</p>
                            </div>
                          )}
                        </div>
                        <Textarea id="cy_cf" value={currentVersionData.cy_cf} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, cy_cf: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="description_of_goods">Description of Goods</Label>
                          {checkMatch(currentVersionData.description_of_goods, checkData?.lc?.description_of_good_45a_45b?.full_text) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <Textarea id="description_of_goods" value={currentVersionData.description_of_goods} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, description_of_goods: e.target.value })} disabled={isHistory} />
                        {checkMatch(currentVersionData.description_of_goods, checkData?.lc?.description_of_good_45a_45b?.full_text) ? null : <p className='text-xs text-red-500'>{checkData?.lc?.description_of_good_45a_45b?.full_text}</p>}
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="container">Container</Label>
                          {currentVersionData.container ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.container_no}</p>
                            </div>
                          )}
                        </div>
                        <Input id="container" value={currentVersionData.container} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, container: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="seal_no">Seal No</Label>
                          {checkMatch(currentVersionData.seal_no, checkData?.si?.seal_no) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.si?.seal_no}</p>
                            </div>
                          )}
                        </div>
                        <Input id="seal_no" value={currentVersionData.seal_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, seal_no: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="size">Size</Label>
                          {currentVersionData.size ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center gap-2 text-red-500'>
                              <X className="h-5 w-5" />
                              <p className='text-xs'>{checkData?.booking?.container_size}</p>
                            </div>
                          )}
                        </div>
                        <Input id="size" value={currentVersionData.size} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, size: e.target.value })} disabled={isHistory} />
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>ORGINAL BL {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px]">
                    <PDFScopeViewer
                      pdfFile={file}
                      scale={pdfScale}
                      onScaleChange={setPdfScale}
                    />
                  </CardContent>
                </Card>
              </div>
            )}
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData || isHistory} onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData || isHistory}>{lang === "th" ? "ไม่อนุมัติ" : "Reject"}</Button>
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
