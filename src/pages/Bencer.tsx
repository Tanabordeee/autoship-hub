import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Bencer() {
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bencer Generation</h1>
          <p className="text-muted-foreground">Generate Bencer documents from transaction data</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Generate Bencer Document</CardTitle>
            <CardDescription>Select a transaction to generate Bencer from database</CardDescription>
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
              Generate Bencer
            </Button>
            <Button className='w-full'>ยืนยัน</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
