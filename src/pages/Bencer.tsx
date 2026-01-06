import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Bencer() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const [bencer_document, SetBenCerDocument] = useState("w");
  const [date, setDate] = useState('');
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bencer Generation</h1>
          <p className="text-muted-foreground">{lang === "th" ? "สร้าง Bencer จากข้อมูลธุรกรรม" : "Generate Bencer from transaction data"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "สร้าง Bencer Document" : "Generate Bencer Document"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date">DATE</Label>
              <Input id="date" value={date} onChange={(e) => setDate(e.target.value)} type="date" />
            </div>
            {bencer_document && date ? (
              <div className='text-xs p-20 border border-border rounded-lg mx-auto bg-white shadow-lg a4'>
                <div className='flex'>
                  <img src="logopap.png" alt="" className='w-28' />
                  <div className='flex flex-col'>
                    <p className='mt-5 font-bold text-xs'>PAP Prosperity Co Ltd 28, Soi Petchkasem 36, Pakkhlong Paseecharoen Paseecharoen,</p>
                    <p className='font-bold text-xs'>Bangkok, Thailand 10160</p>
                  </div>
                </div>
                <div className='flex justify-end my-10'>
                  <p className='font-bold text-sm'>{date && new Date(date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: '2-digit',
                    year: 'numeric',
                  })
                    .toUpperCase()}</p>
                </div>
                <div className='ml-5'>
                  <p className='font-bold text-lg'>TO WHOM IT MAY CONCERN</p>
                  <p className='text-base'>THE DOCUMENTARY CREDIT NUMBER. DB7117LC2513497</p>
                  <p className='text-base'>DATE OF ISSUE : 251009</p>
                  <p className='text-base'>ISSUING BANK : COMMERCIAL BANK OF CEYLON PLC COLOMBO</p>
                </div>
                <div className='ml-5 my-10'>
                  <p className='text-lg'>BENEFICIATRY'S CERTIFICATE CONFIRMING ALL ADVISING CHARGES OUTSIDE SRILANKA
                    HAVE BEEN SETTLED AND THAT THE VEHICLE SHIPPED UNDER THIS LETTER OF CREFIT IS  NOT MORE THAN 3 YEARS OLD AT
                    THE TIME OF SHIPMENT AS COMPUTED FROM THE DATE OF  MANUFACTURE
                  </p>
                </div>
                <div className='flex gap-20 justify-center'>
                  <div className='flex flex-col text-center'>
                    <p className='text-base font-medium'>CHASSIS NO.</p>
                    <p className='text-base font-medium'>MR2A78BF104070317</p>
                  </div>
                  <div className='flex flex-col text-center'>
                    <p className='text-base font-medium'>ENGINE NO.</p>
                    <p className='text-base font-medium'>2NR6104599</p>
                  </div>
                </div>
                <div className='ml-5 mt-20'>
                  <p className='text-lg'>SHOULD YOU HAVE ANY QUESTION PLEASE FEEL FREE TO CONTACT US</p>
                </div>
                <div className='ml-5 mt-16'>
                  <p className='text-base'>SINCERELY YOURS.</p>
                  <div className='w-[30%] mt-20 text-base font-medium'>
                    <hr className="border-t border-dashed border-black" />
                    <p className='mt-5'>PARINYA KITPRASERT</p>
                    <p>DIRECTOR</p>
                    <p>PAP PROSPERITY CO LTD</p>
                  </div>
                </div>
              </div>
            ) :
              (<div className='flex items-center justify-center gap-4 border border-border rounded-lg p-8'>
                <FileText className="h-12 w-12 text-muted-foreground" />
                <div>
                  <p className="font-medium">PLEASE SELECT DATE FOR GENERATE BENCER</p>
                  <p className="text-sm text-muted-foreground">WAITING FOR GENERATE BENCER DOCUMENT</p>
                </div>
              </div>
              )}

            <Button className="w-full" disabled={!date}>
              {lang === "th" ? "สร้าง Bencer" : "Generate Bencer"}
            </Button>
            <Button className='w-full' disabled={!bencer_document}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
