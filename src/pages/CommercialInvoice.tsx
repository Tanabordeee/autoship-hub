import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Receipt, AlertCircle } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

export default function CommercialInvoice() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const [direction, setDirector] = useState("");
  const navigate = useNavigate();
  const handleNext = () => {
    setActiveProcess('bencer');
    navigate('/bencer');
  };
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Commercial Invoice</h1>
          <p className="text-muted-foreground">{lang === "th" ? "สร้าง Commercial Invoice จากข้อมูลธุรกรรม" : "Generate Commercial Invoice from transaction data"}</p>

        </div>
        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}</CardTitle>
            <br />
            <p className='text-sm font-bold'>{lang === "th" ? "ชื่อ Director" : "Director Name"}</p>
            <Input placeholder="ใส่ชื่อ Director" onChange={(e) => setDirector(e.target.value)} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-4 p-8 border border-border rounded-lg">
              <div className="border border-border rounded-lg mx-auto bg-white shadow-lg a4 text-xs">
                <div className='flex'>
                  <img src="logopap.png" alt="" className='w-20' />
                  <div className='flex flex-col'>
                    <p className='mt-5 font-bold text-xs'>PAP Prosperity Co Ltd 28, Soi Petchkasem 36, Pakkhlong Paseecharoen Paseecharoen,Bangkok, Thailand 10160</p>
                  </div>
                </div>
                <div className="m-2">
                  <h2 className="text-blue-500 underline font-bold">ORIGINAL</h2>
                </div>

                <div className="mb-4">
                  <h2 className="text-center font-bold">COMMERCIAL INVOICE</h2>
                </div>
                <div className="border border-black">
                  <div className="flex">
                    <div className="flex flex-col flex-1">
                      <div className="pb-3 border-b border-black font-bold">
                        <h3 className='pl-1'>APPLICANT</h3>
                        <div className='pl-1'>DOOKDIK CUSTOMER <br />
                          199,AKINA,
                          <br />
                          GUNMA, JAPAN
                        </div>
                        {/* <div className="whitespace-pre-wrap break-words">{invoice.consignee}</div> */}
                      </div>
                      <div className="pb-3 font-bold">
                        <h3 className='pl-1'>BENEFICIARY</h3>
                        <div className='pl-1'>PAP PROSPERITY CO LTD <br />
                          28,SOI PETCHKASEM 36 <br />PAKKHLONG PASEECHAROEN PASEECHAROEN,<br />
                          BANGKOK, THAILAND 10160
                        </div>

                      </div>
                    </div>
                    <div className="border-l border-black flex-1 font-bold">
                      <div>
                        <h3 className='pl-1'>INVOICE : PAP-WA-25898</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>DATE : OCTOBER 21, 2025</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>PAYMENT TERMS : IRREVOCABLE L/C AT SIGHT</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>THE LETTER OF CREDIT NUMBER : DB7117LC2513497</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>DATE OF ISSUE : 251009</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>CERTIFYING THAT VEHICLE IS AS PER PROFORMA</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>INVOICE NO PAP-25958 OF 22.09.2025</h3>
                      </div>
                      <div>
                        <h3 className='pl-1'>COMMERCIAL BANK OF CEYLON PLC COLOMBO</h3>
                      </div>
                    </div>
                  </div>
                </div>
                <table className="w-full border-l border-r border-b border-black border-collapse text-[10px] table-fixed">
                  <colgroup>
                    <col style={{ width: '5%' }} />
                    <col style={{ width: '45%' }} />
                    <col style={{ width: '10%' }} />
                    <col style={{ width: '10%' }} />
                    <col style={{ width: '10%' }} />
                    <col style={{ width: '20%' }} />
                  </colgroup>

                  <thead>
                    <tr>
                      <th className="border-b border-r border-black text-center underline">
                        ITEM
                      </th>
                      <th className="border-b border-r border-black text-center">
                        DESCRIPTION OF GOODS
                      </th>
                      <th className="border-b border-r border-black"></th>
                      <th className="border-b border-r border-black text-center">
                        UNIT PRICE
                      </th>
                      <th className="border-b border-r border-black text-center">
                        Q'TY <br />(UNITS)
                      </th>
                      <th className="border-b border-r border-black text-center">
                        C.I.F COLOMBO, SRILANKA <br />AMOUNT IN USD
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className='text-center font-bold '>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black border-b'></td>
                      <td className='border-r border-black border-b'></td>
                      <td className='border-r border-black border-b py-2'>(USD)</td>
                      <td className='border-r border-black border-b'>(UNITS)</td>
                      <td className='border-b border-black'>AMOUNT IN USD</td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'>1</td>
                      <td className='border-r border-black border-b pl-1'>01 UNIT OF USED TOYOTA YARIS CROSS 1.5 AUTO - HEV PREMIUM
                        LUXURY - WHITE PEARL COLOR WITH BLACK ROOF
                        CHASSIS NO : MR2A78BF104070317
                        YEAR : 2025
                        ENGINE NO. 2NR6104599
                        CIF ANY PORT IN SRI LANKA
                        H.S. CODE. 8703.40.35</td>
                      <td className='border-r border-black border-b'></td>
                      <td className='border-r border-black border-b'></td>
                      <td className='border-r border-black border-b'></td>
                      <td className='border-r border-black border-b'></td>
                    </tr>
                    <tr >
                      <td className='text-center border-r border-black'>1.1</td>
                      <td className='border-r border-black p-1 '>COUNTRY OF ORIGIN : THAILAND</td>
                      <td className='border-r border-black text-center'>1,250.00</td>
                      <td className='border-r border-black  text-center'>19,685.00</td>
                      <td className='border-r border-black  text-center'>1</td>
                      <td className='border-r border-black text-center'>19,685.00</td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1 '>YEAR OF MANUFACTURE : 2025</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>MAKE : TOYOTA</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>MODEL : YARIS CROSS HEV PREMIUM</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>TYPE OF VEHICLE : SUV (2 WHEELS DRIVE)</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>YEAR OF FIRST REGISTRATION : 2025/10/17</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>EXPORT INSPECTION CERTIFICATE NO : THIBNG-25-04870 (01)</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>THE FOLLOWING ACCESSORIES ARE INSTALLED IN THE VEHICLE <br />
                        (I) AUTOMATIC TRANSMISSION (IF APPLICABLE)
                        <br />
                        (II) ANTI - LOCKING BRAKE SYSTEM
                        <br />
                        (III) DRIVER AND FRONT PASSENGER HAVE STANDARD AIR BAGS
                        <br />
                        (IV) DRIVER AND FRONT PASSENGER HAVE THREE POINT SEAT BELT AND OTHER PASSENGERS HAVE MINIMUM TWO POINT SEAT BELT WHERE APPLICABLE</td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Aperiam dolorem maiores fuga officia? Qui molestiae est dolore facere rem harum incidunt in officia hic labore distinctio facilis, temporibus dolor? Tempore?
                        Repellat omnis odit, quaerat quasi ducimus minima beatae saepe culpa hic consequuntur dignissimos cum ratione est maiores eius odio incidunt, quam ea aut qui laborum molestias vel. Laboriosam, eveniet illum?
                      </td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>

                    <tr>
                      <td className='text-center border-r border-black'></td>
                      <td className='border-r border-black p-1'>Lorem ipsum dolor, sit amet consectetur adipisicing elit. A nam quis incidunt dolore possimus! Aliquam iste ex, aperiam, fugit nemo reiciendis repellendus laudantium in ipsam accusantium cupiditate, laborum quae totam.
                      </td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                      <td className='border-r border-black '></td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>TOTAL COST F.O.B LAEM CHABANG PORT IN THAILAND IN USD</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '>19685.00</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>FREIGHT CHARGE FOR 1 UNIT OF TOYOTA YARIS CROSS FROM LEAM CHABANG PORT IN THAILAND TO COLOMBO SRI LANKA</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '>300.00</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>INSRANCE CHARGE FOR 1 UNIT OF TOYOTA YARIS CROSS FROM LEAM CHABANG PORT IN THAILAND TO COLOMBO SRI LANKA</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '>15.00</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>VAT 0%</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '>0.00</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>TOTAL C.I.F. COLOMBO SRI LANKA IN USD</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '>1</td>
                      <td className='text-center border-r border-black border-t '>20,000.00</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className='text-center border border-black font-bold'>GRAND TOTAL NET WEIGHT & GROSS WEIGHT : 1,250.00 KGS</td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                      <td className='text-center border-r border-black border-t '></td>
                    </tr>
                  </tbody>
                </table>
                <div className="flex border-l border-b border-r border-black text-[10px] ">
                  <div className="border-r border-black w-[50%] p-1">
                    <p>FREIGHT PREPAID</p>
                    <p>LOADING BY CONTAINER</p>
                    <p>PORT OF LOADING : LEAMCHABANG THAILAND</p>
                    <p>PORT OF DISCHARGE : COLOMBO SRI LANKA</p>
                  </div>
                  <div className="border-r border-black w-[47%] p-1">
                    <p className="font-bold">MARKS AND NUMBER</p>
                    <p>PAP</p>
                    <br />
                    <br />

                    <div className="w-[80%] space-y-1">
                      <div className="grid grid-cols-[auto_1fr_auto] gap-x-2">
                        <p>TOTAL PACKED :</p>
                        <p className="text-right">1</p>
                        <p>UNIT</p>
                      </div>

                      <div className="grid grid-cols-[auto_1fr_auto] gap-x-2">
                        <p>TOTAL NET WEIGHT :</p>
                        <p className="text-right">1,250.00</p>
                        <p>KGS</p>
                      </div>

                      <div className="grid grid-cols-[auto_1fr_auto] gap-x-2">
                        <p>TOTAL GROSS WEIGHT :</p>
                        <p className="text-right">1,250.00</p>
                        <p>KGS</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-center border-black w-[24%] p-1">
                    <p>ON BEHALF</p>
                    <br />
                    <br />
                    <br />
                    <div className="p-2">
                      <hr />
                    </div>
                    <p className='whitespace-normal break-words'>{direction}</p>
                    <p> DIRECTOR</p>
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full" disabled={!direction}>
              {lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
