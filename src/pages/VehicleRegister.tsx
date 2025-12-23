import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Car, AlertCircle } from 'lucide-react';
import { useState } from 'react';

export default function VehicleRegister() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <AppLayout allowedRoles={['audit', 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vehicle Registration</h1>
          <p className="text-muted-foreground">Extract information from vehicle registration documents</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Vehicle Registration</CardTitle>
            <CardDescription>Upload a PDF file to extract vehicle information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <div className="space-y-2">
                <Label htmlFor="vehicle-file" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-muted-foreground"> or drag and drop</span>
                </Label>
                <Input
                  id="vehicle-file"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-muted-foreground">PDF files only</p>
              </div>
            </div>

            {file && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Car className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button>Extract Data</Button>
              </div>
            )}
            <Button className='w-full'>ยืนยัน</Button>
            <div className="flex items-center gap-2 p-4 bg-accent/50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Note : กรุณาตรวจสอบก่อนกดยืนยัน
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
