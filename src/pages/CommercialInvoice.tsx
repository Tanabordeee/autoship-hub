import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Receipt, AlertCircle } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CommercialInvoice() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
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
            <Input placeholder="ใส่ชื่อ Director" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-4 p-8 border border-border rounded-lg">
              <Receipt className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="font-medium">No transactions ready for Commercial Invoice</p>
                <p className="text-sm text-muted-foreground">Complete earlier steps first</p>
              </div>
            </div>

            <Button className="w-full" disabled>
              {lang === "th" ? "สร้าง Commercial Invoice" : "Generate Commercial Invoice"}
            </Button>
            <Button className='w-full' onClick={handleNext}>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
