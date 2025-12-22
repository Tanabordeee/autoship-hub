import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileOutput, AlertCircle } from 'lucide-react';

export default function SIGeneration() {
  return (
    <AppLayout allowedRoles={['audit', 'admin']}>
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
            <div className="flex items-center justify-center gap-4 p-8 border border-border rounded-lg">
              <FileOutput className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="font-medium">No transactions ready for SI generation</p>
                <p className="text-sm text-muted-foreground">Complete earlier steps to generate SI</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-4 bg-accent/50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Note: To enable full functionality, please enable Cloud backend.
              </p>
            </div>

            <Button className="w-full" disabled>
              Generate SI
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
