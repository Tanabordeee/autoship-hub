import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';

export default function SIGeneration() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
  const navigate = useNavigate();
  const handleNext = () => {
    setActiveProcess('bl_check');
    navigate('/bl-check');
  };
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
                <Input id="gross_weight" className='w-[100%]' type="text" placeholder="Enter gross weight" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="measurements">measurements</Label>
                <Input id="measurements" className='w-[100%]' type="text" placeholder="Enter measurements" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_loading">Port of Loading</Label>
                <Input id="port_of_loading" className='w-[100%]' type="text" placeholder="Enter Port of Loading" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="port_of_discharge">Port of Discharge</Label>
                <Input id="port_of_discharge" className='w-[100%]' type="text" placeholder="Enter Port of Discharge" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">Number of Original Bs/L</Label>
                <Input id="post_of_discharge" className='w-[100%]' type="text" placeholder="Enter Number of Original Bs/L" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="post_of_discharge">No of Packages</Label>
                <Input id="post_of_discharge" className='w-[100%]' type="text" placeholder="Enter No of Packages" />
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 p-8 border border-border rounded-lg">
              <FileOutput className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="font-medium">No transactions ready for SI generation</p>
                <p className="text-sm text-muted-foreground">Complete earlier steps to generate SI</p>
              </div>
            </div>

            <Button className="w-full" disabled>
              {lang === "th" ? "สร้างใบ SI" : "Generate SI"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
