import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";

export default function SIGeneration() {
  return (
    <AppLayout allowedRoles={['employee', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">SI Generation</h1>
          <p className="text-muted-foreground">Generate Shipping Instructions from transaction data</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Generate SI Document</CardTitle>
            <CardDescription>Select a transaction to generate SI from database</CardDescription>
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
              Generate SI
            </Button>
            <Button className='w-full'>ยืนยัน</Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
