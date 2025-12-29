import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Receipt, AlertCircle } from 'lucide-react';

export default function CommercialInvoice() {
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Commercial Invoice</h1>
          <p className="text-muted-foreground">Generate Commercial Invoice from transaction data</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Generate Commercial Invoice</CardTitle>
            <CardDescription>Select a transaction to generate invoice from database</CardDescription>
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
              Generate Commercial Invoice
            </Button>
            <Button className='w-full'>ยืนยัน</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
