import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

const processSteps = [
  { key: 'proforma_invoice', label: 'Pro-forma Invoice', order: 1 },
  { key: 'lc_check', label: 'LC Check', order: 2 },
  { key: 'booking', label: 'Booking', order: 3 },
  { key: 'vehicle_register', label: 'Vehicle Register', order: 4 },
  { key: 'si_generation', label: 'SI Generation', order: 5 },
  { key: 'bl_check', label: 'BL Check', order: 6 },
  { key: 'bv_check', label: 'BV Check', order: 7 },
  { key: 'insurance_check', label: 'Insurance Check', order: 8 },
  { key: 'commercial_invoice', label: 'Commercial Invoice', order: 9 },
  { key: 'bencer', label: 'Bencer', order: 10 },
];

// Mock data
const mockTransactions = [
  { id: 'TRX-001', createdAt: '2024-01-15', status: 'in_progress', currentProcess: 'lc_check', customer: 'ABC Motors Ltd.' },
  { id: 'TRX-002', createdAt: '2024-01-14', status: 'in_progress', currentProcess: 'booking', customer: 'Global Auto Co.' },
  { id: 'TRX-003', createdAt: '2024-01-13', status: 'in_progress', currentProcess: 'bl_check', customer: 'Pacific Trading' },
  { id: 'TRX-004', createdAt: '2024-01-12', status: 'completed', currentProcess: 'bencer', customer: 'Euro Cars GmbH' },
  { id: 'TRX-005', createdAt: '2024-01-11', status: 'pending', currentProcess: 'proforma_invoice', customer: 'Asia Auto Import' },
  { id: 'TRX-006', createdAt: '2024-01-10', status: 'rejected', currentProcess: 'lc_check', customer: 'North Star Motors' },
];

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredTransactions = mockTransactions.filter(trx => {
    const matchesSearch = trx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          trx.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || trx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      in_progress: 'secondary',
      completed: 'default',
      rejected: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'}>{status.replace('_', ' ')}</Badge>;
  };

  const getCurrentProcessLabel = (processKey: string) => {
    const step = processSteps.find(s => s.key === processKey);
    return step ? step.label : processKey;
  };

  const getProgressPercentage = (processKey: string) => {
    const step = processSteps.find(s => s.key === processKey);
    return step ? (step.order / processSteps.length) * 100 : 0;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">View and manage all transactions</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Transaction Overview</CardTitle>
            <CardDescription>Track the progress of each transaction through the workflow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ID or customer..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current Process</TableHead>
                  <TableHead>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((trx) => (
                    <TableRow key={trx.id}>
                      <TableCell className="font-medium">{trx.id}</TableCell>
                      <TableCell>{trx.customer}</TableCell>
                      <TableCell>{trx.createdAt}</TableCell>
                      <TableCell>{getStatusBadge(trx.status)}</TableCell>
                      <TableCell>{getCurrentProcessLabel(trx.currentProcess)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all"
                              style={{ width: `${getProgressPercentage(trx.currentProcess)}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-10">
                            {Math.round(getProgressPercentage(trx.currentProcess))}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflow Steps</CardTitle>
            <CardDescription>Overview of the complete transaction workflow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {processSteps.map((step, index) => (
                <div key={step.key} className="flex items-center">
                  <div className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg">
                    <span className="text-xs font-medium text-muted-foreground">{step.order}</span>
                    <span className="text-sm">{step.label}</span>
                  </div>
                  {index < processSteps.length - 1 && (
                    <div className="w-4 h-px bg-border mx-1" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
