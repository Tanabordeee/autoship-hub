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
import { Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
export default function BVCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<BVType | null>(null);
  const { lang } = useChangeLanguage();
  const [docs, setDocs] = useState([bvpdf])
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const [selectedChassis, setSelectedChassis] = useState("");
  const [chassis, setChassis] = useState<string[]>([])
  const [loading, setLoading] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  // Versioning State
  const [history, setHistory] = useState<BVType[]>([]);
  const [activeVersion, setActiveVersion] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState(1.0);
  const [checkData, setcheckData] = useState<any>();
  const [ocrData, setOcrData] = useState<any[] | null>(null);
  const [ocrLoading, setocrLoading] = useState(false);
  const openRejectEmail = (to: string) => {
    const subject = encodeURIComponent(`BV ${extractedData?.bv_ref_no} Rejected`)
    const body = encodeURIComponent(`
  Dear Customer,

  Your BV No: ${extractedData?.bv_ref_no} has been rejected.

  Reason:
  - Please review the document and resubmit.

  Best regards,
  PAP Team
    `)

    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
  }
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

  const checkMatch = (val1: any, val2: any) => {
    if (val2 == null || val2 == undefined || val2 == "") return true;
    if (!val1 && !val2) return true;
    if (!val1 || !val2) return false;
    const s1 = String(val1).trim().toLowerCase().replace(/\s+/g, ' ');
    const s2 = String(val2).trim().toLowerCase().replace(/\s+/g, ' ');
    return s1.includes(s2) || s2.includes(s1);
  };
  const handleExtract = async () => {
    const transaction_id = localStorage.getItem("transaction_id")
    if (!transaction_id) {
      return
    }
    const formData = new FormData();
    formData.append("transaction_id", transaction_id)
    formData.append("file", file!)
    try {
      setLoading(true)
      const res = await api.post("/extract-bv", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const newExtractedData = res.data;

      if (extractedData) {
        setHistory(prev => [...prev, extractedData]);
      }
      setExtractedData(newExtractedData);

      setHistory(prev => {
        setActiveVersion(prev.length);
        return prev;
      });

      const res_check = await api.post("/check-bv", {
        chassis: selectedChassis
      })
      setcheckData(res_check.data)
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
    } catch (e) {
      console.log(e)
    } finally {
      setLoading(false)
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
  const handleConfirm = () => handleAction("confirm")
  const handleReject = () => handleAction("reject")
  const handleAction = async (action: string) => {
    if (!extractedData) return
    try {
      const user_id = JSON.parse(localStorage.getItem("pap_user") || "{}")?.id
      const lc_id = localStorage.getItem("lc_id")
      const transaction_id = localStorage.getItem("transaction_id")
      const res = await api.post("/create-bv", {
        ...extractedData,
        user_id: user_id,
        lc_id: lc_id,
        chassis: selectedChassis,
        version_bv: activeVersion,
        transaction_id: transaction_id
      })
      localStorage.setItem("bv_id", res.data.id);
      if (res.status === 200 && action === "confirm") {
        setHasConfirmed(true)
      }
      if (action === "confirm") {
        try {
          await api.post("/confirm-bv", {
            transaction_id: transaction_id
          })
        } catch (err) {
          console.log(err)
        }
      }
      else if (action === "reject") {
        const { value: email } = await Swal.fire({
          title: "Send rejection email",
          input: "email",
          inputLabel: "To",
          inputValue: "",
          inputPlaceholder: "customer@email.com",
          showCancelButton: true,
          confirmButtonText: "Open Email",
          inputValidator: (value) => {
            if (!value) {
              return "Email is required"
            }
            return null
          }
        })

        if (!email) {
          setLoading(false)
          return
        }
        try {
          const transaction_id = localStorage.getItem("transaction_id")
          await api.post("/reject-bv", {
            transaction_id: parseInt(transaction_id || "0"),
          })
        } catch (e) {
          Swal.fire({
            title: "Error",
            text: "Failed to reject BV",
            icon: "error",
            confirmButtonText: "OK",
          })
        }
        openRejectEmail(email)
      }
      Swal.fire({
        title: "Success",
        text: `BV ${action === 'confirm' ? 'confirmed' : 'rejected'} successfully`,
        icon: "success",
        confirmButtonText: "OK",
      })
    } catch (err) {
      console.error(err.response?.data || err)
      Swal.fire({
        title: "Error",
        text: `BL ${action === 'confirm' ? 'confirmation' : 'rejection'} failed`,
        icon: "error",
        confirmButtonText: "OK",
      })
    } finally {
      setLoading(false)
    }
  }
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
                {loading ? <Button disabled><Loader2 className="h-4 w-4 animate-spin" /></Button> : <Button onClick={handleExtract} disabled={loading}>{lang === "th" ? "ตรวจสอบเอกสาร BV" : "Verify BV"}</Button>}
              </div>
            )}
            {currentVersionData && (
              <div className='flex gap-5 justify-between items-stretch'>
                <div className="w-full max-h-[95vh] overflow-y-auto">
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
                          {checkMatch(currentVersionData?.make, checkData?.make) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.make}</p>
                            </div>
                          )}
                        </div>
                        <Input id="make" value={currentVersionData.make} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, make: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="model">Model</Label>
                          {checkMatch(currentVersionData?.model, checkData?.model) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.model}</p>
                            </div>
                          )}
                        </div>
                        <Input id="model" value={currentVersionData.model} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, model: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="seat">Seat</Label>
                          {checkMatch(currentVersionData?.seat, checkData?.seat) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.seat}</p>
                            </div>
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
                          {checkMatch(currentVersionData?.body_colour, checkData?.colour) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.colour}</p>
                            </div>
                          )}
                        </div>
                        <Input id="body_colour" value={currentVersionData.body_colour} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, body_colour: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="fuel_type">Fuel Type</Label>
                          {checkMatch(currentVersionData?.fuel_type, checkData?.fuel_type) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.fuel_type}</p>
                            </div>
                          )}
                        </div>
                        <Input id="fuel_type" value={currentVersionData.fuel_type} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, fuel_type: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="year_of_manufacture">Year of Manufacture</Label>
                          {checkMatch(currentVersionData?.year_of_manufacture, checkData?.model_year) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.model_year}</p>
                            </div>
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
                          {checkMatch(currentVersionData?.engine_no, checkData?.engine_no) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.engine_no}</p>
                            </div>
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
                          {checkMatch(currentVersionData?.year_month_of_first_registration, checkData?.date_of_registration) ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className='flex justify-center items-center'>
                              <X className="h-5 w-5 text-red-500" />
                              <p className="text-red-500">{checkData?.date_of_registration}</p>
                            </div>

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
                        <Input id="date" value={currentVersionData.date} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, date: e.target.value })} disabled={isHistory} />
                      </div>
                      <div className="space-y-2">
                        <div className='flex items-center gap-2'>
                          <Label htmlFor="lc_no">LC NO</Label>
                          {currentVersionData.lc_no ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <Input id="lc_no" value={currentVersionData.lc_no} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, lc_no: e.target.value })} disabled={isHistory} />
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 mt-4 border p-4 rounded-lg bg-card w-full">
                    <h3 className="font-semibold text-lg">BV REF NO <span className="text-red-500">MISMATCH</span></h3>
                    <div className="border rounded-md overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium">Page</th>
                            <th className="px-4 py-2 text-left font-medium">Found</th>
                            <th className="px-4 py-2 text-left font-medium">Expected</th>
                            <th className="px-4 py-2 text-center font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {currentVersionData?.bv_mismatch_pages?.length > 0 ? (
                            currentVersionData.bv_mismatch_pages.map((mismatch, idx) => (
                              <tr key={idx} className="hover:bg-muted/50 transition-colors">
                                <td className="px-4 py-2">{mismatch.page}</td>
                                <td className="px-4 py-2 font-mono text-xs"><Input value={mismatch.found} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bv_mismatch_pages: currentVersionData.bv_mismatch_pages.map((item, i) => i === idx ? { ...item, found: e.target.value } : item) })} disabled={isHistory} /></td>
                                <td className="px-4 py-2 font-mono text-xs"><Input value={mismatch.expected} onChange={(e) => !isHistory && setExtractedData({ ...currentVersionData, bv_mismatch_pages: currentVersionData.bv_mismatch_pages.map((item, i) => i === idx ? { ...item, expected: e.target.value } : item) })} disabled={isHistory} /></td>
                                <td className="px-4 py-2 text-center">
                                  {mismatch.found === mismatch.expected ? (
                                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                                  ) : (
                                    <X className="h-4 w-4 text-red-500 mx-auto" />
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground italic">
                                No mismatches found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <Card className="w-[50%] flex flex-col">
                  <CardHeader>
                    <CardTitle>ORGINAL BV {activeVersion === history.length ? `(Current V${activeVersion + 1})` : `(V${activeVersion + 1})`}</CardTitle>
                    <CardDescription>{ocrLoading ? "กำลังตีกรอบ..." : ""}</CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 flex-1 flex flex-col min-h-[600px]">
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
            <div className='flex gap-2'>
              <Button className='w-full' disabled={!extractedData || isHistory} onClick={handleConfirm}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
              <Button className='w-full bg-red-500 hover:bg-red-600' disabled={!extractedData || isHistory} onClick={handleReject}>{lang === "th" ? "ปฏิเสธ" : "Reject"}</Button>
            </div>
            <Button className='w-full' disabled={!hasConfirmed} onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"}</Button>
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
