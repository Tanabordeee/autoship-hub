import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { toWords } from "number-to-words"
export default function SIGeneration() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const handleNext = () => {
    setActiveProcess('bl_check');
    navigate('/bl-check');
  };
  const [si_document, SetSiDocument] = useState('w');
  const [gross_weight, SetGrossWeight] = useState('1,2500.00');
  const [measurements, SetMeasurements] = useState('15.00');
  const [port_of_loading, SetPortOfLoading] = useState('LAEM CHABANG, PORT IN THAILAND');
  const [port_of_discharge, SetPortOfDischarge] = useState('COLOMBO, SRI LANKA');
  const [number_of_original_bs_l, SetNumberOfOriginalBsL] = useState(3);
  const [no_of_packages, SetNoOfPackages] = useState('01');
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">SI Generation</h1>
          <p className="text-muted-foreground">{lang === "th" ? "สร้างใบ Shipping Instructions" : "Generate Shipping Instructions from transaction data"} </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้างใบ SI DOCUMENT" : "Generate Shipping Instructions"}</CardTitle>
            <CardDescription>{lang === "th" ? "กรอกรายละเอียดเพื่อสร้างใบ SI DOCUMENT" : "Fill in the details to generate SI document"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className='grid grid-cols-2 gap-4'>
              <div className="flex flex-col gap-2">
                <Label htmlFor="gross_weight">Gross_Weight</Label>
                <Input id="gross_weight" value={gross_weight} className='w-[100%]' type="text" placeholder="Enter gross weight" onChange={(e) => SetGrossWeight(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="measurements">measurements</Label>
                <Input id="measurements" value={measurements} className='w-[100%]' type="text" placeholder="Enter measurements" onChange={(e) => SetMeasurements(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_loading">Port of Loading</Label>
                <Input id="port_of_loading" value={port_of_loading} className='w-[100%]' type="text" placeholder="Enter Port of Loading" onChange={(e) => SetPortOfLoading(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                <Input id="port_of_discharge" value={port_of_discharge} className='w-[100%]' type="text" placeholder="Enter Port of Discharge" onChange={(e) => SetPortOfDischarge(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">Number of Original Bs/L</Label>
                <Input id="post_of_discharge" value={number_of_original_bs_l} className='w-[100%]' type="number" placeholder="Enter Number of Original Bs/L" onChange={(e) => SetNumberOfOriginalBsL(Number(e.target.value))} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">No of Packages</Label>
                <Input id="post_of_discharge" value={no_of_packages} className='w-[100%]' type="text" placeholder="Enter No of Packages" onChange={(e) => SetNoOfPackages(e.target.value)} />
              </div>
            </div>

            <div className="border border-border rounded-lg mx-auto bg-white shadow-lg a4">
              {si_document ? (
                <div className='text-xs'>
                  <div>
                    <div className="mb-16">
                      <p>PAP PROSPERITY CO., LTD</p>
                      <p>28 SOI PHET KASEM 36</p>
                      <p>PAK KHLONG PHASI CHAROEN</p>
                      <p>PHASI CHAROEN. BANGKOK 10160 THAILAND</p>
                    </div>
                    <div className="mb-16">
                      <p>TO ORDER OF COMMERCIAL BANK OF CEYLON PLC</p>
                      <p>IMPORTS DEPT ., NO.21, SIR RAZIK FAREED MAWATHA</p>
                      <p>COLOMBO 07, SRI LANKA</p>
                    </div>
                    <div className="border-l border-black pl-2 mb-16">
                      <p>DOOKDIK CUSTOMER</p>
                      <p>1999 AKINA</p>
                      <p>GUNMA, JAPAN</p>
                    </div>
                  </div>
                  <table>
                    <tbody>
                      <tr>
                        <td></td>
                        <td className="px-6">LAT KRABANG, PORT IN THAILAND</td>
                        <td></td>
                        <td></td>
                      </tr>

                      <tr>
                        <td className="whitespace-nowrap">EVER URBAN V.220W</td>
                        <td className="px-6 whitespace-nowrap">{port_of_loading}</td>
                        <td></td>
                        <td></td>
                      </tr>

                      <tr>
                        <td className="whitespace-nowrap">{port_of_discharge}</td>
                        <td className="px-6 whitespace-nowrap">{port_of_discharge}</td>
                        <td className="px-6">BANGKOK</td>
                        <td className="px-6 whitespace-nowrap">
                          {toWords(number_of_original_bs_l).toUpperCase()} ({number_of_original_bs_l})
                        </td>
                      </tr>
                      <tr>
                        <td className="align-top py-4">PAP</td>
                        <td className="align-top py-4">
                          <table className="w-full table-fixed">
                            <colgroup>
                              <col className="w-20" />
                              <col className="w-auto" />
                            </colgroup>
                            <tbody>
                              <tr>
                                <td className="whitespace-nowrap px-6">{no_of_packages} UNIT</td>
                                <td className="whitespace-nowrap font-bold px-6"> {no_of_packages} UNIT</td>
                              </tr>
                            </tbody>
                          </table>
                        </td>
                        <td className='align-top py-4 px-8 whitespace-nowrap'>{gross_weight}</td>
                        <td className="align-top py-4 px-8 whitespace-nowrap">{measurements}</td>
                      </tr>

                      <tr>
                        <td></td>
                        <td colSpan={3} className="break-words whitespace-normal pl-[6.5rem]">
                          01 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
                          <br />YEAR : 2025
                          <br />CIF COLOMBO, SRI LANKA
                          <br />H.S. CODE.8703.40.35
                        </td>
                      </tr>

                      <tr>
                        <td></td>
                        <td colSpan={3} className="break-words whitespace-normal pt-4 pl-[6.5rem] ">
                          CERTIFYING THAT VEHICLE IS AS PER PROFORMA INVOICE NO. PAP-25958 OF 22.09.2025
                        </td>
                      </tr>

                      <tr>
                        <td></td>
                        <td colSpan={3} className="break-words whitespace-normal pt-4 pl-[6.5rem]">
                          <div className='flex gap-20'>
                            <div className="flex flex-col">
                              <span>CHASSIS :</span>
                              <span>MR2A78BF104070317</span>
                            </div>
                            <div className="flex flex-col">
                              <span>ENGINE :</span>
                              <span>2NR6104599</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td></td>
                        <td colSpan={3} className="break-words whitespace-normal pt-4 pl-[6.5rem] ">THE LETTER OF CREDIT NUMBER. DB7117LC2513497 DATE OF ISSUE : 251009 - COMMERCIAL BANK OF CEYLON PLC COLOMBO</td>
                      </tr>
                      <tr>
                        <td></td>
                        <td colSpan={3} className="break-words whitespace-normal pt-4 pl-[6.5rem] ">NAME, ADDRESS AND TELEPHONE NUMBER OF THE VESSEL 'S LOCAL AGENT</td>
                      </tr>
                      <tr>
                        <td className="whitespace-nowrap pt-4 ">
                          <div className='font-medium'>CONTAINER NO.& SEAL NO.</div>
                          <div>FSCU8751157 / 30252665</div>
                        </td>
                        <td colSpan={3} className="pl-[6.5rem]  pt-4 break-words whitespace-normal ">
                          <div className='font-bold pt-5'>"FREIGHT PREPAID"</div>
                          <div>SHIPPED ON BOARD DATE : OCTOBER 10, 2025 AT LAEM CHABANG, PORT IN THAILAND</div>
                          <div>EVER URBAN V.220W</div>
                        </td>
                      </tr>
                      <tr>
                        <td className='font-bold pt-5'>(TOTAL : ONE UNIT ONLY)</td>
                      </tr>
                      <tr>
                        <td className='whitespace-nowrap pt-4 '>OCEAN FREIGHT AS ARRANGED</td>
                        <td colSpan={2} className="pl-[8rem]  pt-4 break-words whitespace-normal ">BANGKOK THAILAND : OCTOBER 10, 2025</td>

                      </tr>
                    </tbody>
                  </table>

                </div>
              ) :
                (<div className='flex items-center justify-center gap-4'>
                  <FileOutput className="h-12 w-12 text-muted-foreground" />
                  <p className="font-medium">Ready for SI generation</p>
                  <p className="text-sm text-muted-foreground">{lang === "th" ? "กรุณากดปุ่มสร้างเพื่อสร้างใบ SI" : "Please click generate button to generate SI"}</p>
                </div>
                )}
            </div>
            <Button className="w-full" disabled={!gross_weight && !measurements && !port_of_loading && !port_of_discharge && !number_of_original_bs_l && !no_of_packages}>
              {lang === "th" ? "สร้างใบ SI" : "Generate SI"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout >
  );
}
