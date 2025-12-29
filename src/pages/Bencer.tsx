import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useProcess } from '@/contexts/ProcessContext';
import { useNavigate } from 'react-router-dom';

export default function Bencer() {
  const { lang } = useChangeLanguage();
  const { setActiveProcess } = useProcess();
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
              <Input id="date" type="date" />
            </div>
            <div className="flex items-center justify-center gap-4 p-8 border border-border rounded-lg">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="font-medium">No transactions ready for Bencer</p>
                <p className="text-sm text-muted-foreground">Complete earlier steps first</p>
              </div>
            </div>

            <Button className="w-full" disabled>
              {lang === "th" ? "สร้าง Bencer" : "Generate Bencer"}
            </Button>
            <Button className='w-full'>{lang === "th" ? "ยืนยัน" : "Confirm"}</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
