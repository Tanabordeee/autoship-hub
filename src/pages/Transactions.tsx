import { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Eye, ArrowRight } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { Transaction } from '@/types';
import api from '@/lib/axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useProcess } from '@/contexts/ProcessContext';

const PROCESS_ROUTES: Record<string, string> = {
  lc_check: '/lc-check',
  booking: '/booking',
  bl_check: '/bl-check',
  bencer: '/bencer',
  proforma_invoice: '/proforma-invoice',
  vehicle_register: '/vehicle-register',
  si_generation: '/si-generation',
  bv_check: '/bv-check',
  insurance_check: '/insurance-check',
  commercial_invoice: '/commercial-invoice',
};

const PROCESS_ORDER = [
  'proforma_invoice',
  'lc_check',
  'booking',
  'vehicle_register',
  'si_generation',
  'bl_check',
  'bv_check',
  'insurance_check',
  'commercial_invoice',
  'bencer',
];

const PROCESS_ALIASES: Record<string, string> = {
  lc: 'lc_check',
  bl: 'bl_check',
  bv: 'bv_check',
  si: 'si_generation',
  insurance: 'insurance_check',
};

const processSteps = [
  { key: 'proforma_invoice', label: 'Pro-forma Invoice', order: 1, path: '/proforma-invoice' },
  { key: 'lc_check', label: 'LC Check', order: 2, path: '/lc-check' },
  { key: 'booking', label: 'Booking', order: 3, path: '/booking' },
  { key: 'vehicle_register', label: 'Vehicle Register', order: 4, path: '/vehicle-register' },
  { key: 'si_generation', label: 'SI Generation', order: 5, path: '/si-generation' },
  { key: 'bl_check', label: 'BL Check', order: 6, path: '/bl-check' },
  { key: 'bv_check', label: 'BV Check', order: 7, path: '/bv-check' },
  { key: 'insurance_check', label: 'Insurance Check', order: 8, path: '/insurance-check' },
  { key: 'commercial_invoice', label: 'Commercial Invoice', order: 9, path: '/commercial-invoice' },
  { key: 'bencer', label: 'Bencer', order: 10, path: '/bencer' },
];

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { lang } = useChangeLanguage();
  const [transactionList, setTransactionList] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get("/me/transactions");
      setTransactionList(res.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactionList.filter(trx => {
    const matchesSearch = trx.id.toString().toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || trx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-slate-100 text-slate-700 border-slate-200',
      approved: 'bg-blue-100 text-blue-700 border-blue-200',
      in_progress: 'bg-amber-100 text-amber-700 border-amber-200',
      completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      rejected: 'bg-rose-100 text-rose-700 border-rose-200',
    };

    return (
      <Badge
        variant="outline"
        className={`${variants[status] || 'bg-gray-100 text-gray-700'} capitalize font-medium`}
      >
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const normalizeProcessKey = (key: string) => {
    const k = key?.toLowerCase().trim();
    return PROCESS_ALIASES[k] || k || key;
  };

  const getCurrentProcessLabel = (processKey: string) => {
    const key = normalizeProcessKey(processKey);
    const step = processSteps.find(s => s.key === key);
    return step ? (lang === "th" ? step.label : step.label) : processKey;
  };

  const getProgressPercentage = (processKey: string) => {
    const key = normalizeProcessKey(processKey);
    const step = processSteps.find(s => s.key === key);
    return step ? (step.order / processSteps.length) * 100 : 0;
  };

  const handleAction = (trx: Transaction) => {
    // เก็บ id ครบเหมือน Dashboard
    localStorage.setItem('transaction_id', trx.id.toString());
    if (trx.lc_id) localStorage.setItem('lc_id', trx.lc_id.toString());
    if (trx.si_id) localStorage.setItem('si_id', trx.si_id.toString());
    if (trx.bl_id) localStorage.setItem('bl_id', trx.bl_id.toString());
    if (trx.insurance_id) localStorage.setItem('insurance_id', trx.insurance_id.toString());
    if (trx.commercial_invoice_id) localStorage.setItem('commercial_invoice_id', trx.commercial_invoice_id.toString());
    if (trx.bencer_id) localStorage.setItem('bencer_id', trx.bencer_id.toString());
    if (trx.booking_id) localStorage.setItem('booking_id', trx.booking_id.toString());
    if (trx.vehicle_register_id) localStorage.setItem('vehicle_register_id', trx.vehicle_register_id.toString());
    if (trx.bv_id) localStorage.setItem('bv_id', trx.bv_id.toString());
    if (trx.proforma_invoice_id) localStorage.setItem('proforma_id', trx.proforma_invoice_id.toString());

    let process = trx.current_process?.toLowerCase().trim();
    const status = trx.status?.toLowerCase().trim();
    process = PROCESS_ALIASES[process] || process;

    const currentIndex = PROCESS_ORDER.indexOf(process);
    const nextProcess = PROCESS_ORDER[currentIndex + 1];
    const route = PROCESS_ROUTES[process];

    if (!route) return;

    if (process === 'bencer') {
      setActiveProcess('bencer');
      navigate('/bencer');
      return;
    }

    if (process === 'proforma_invoice') {
      if (status === 'approved') {
        setActiveProcess('lc_check');
        navigate('/lc-check');
        return;
      }
      if (status === 'pending') {
        setActiveProcess('proforma_invoice');
        navigate('/proforma-invoice');
        return;
      }
    }

    if (process === 'bl_check' && status === 'confirm') {
      setActiveProcess('bv_check');
      navigate('/bv-check');
      return;
    }
    if (process === 'bv_check' && status === 'confirm') {
      setActiveProcess('insurance_check');
      navigate('/insurance-check');
      return;
    }
    if (process === 'insurance_check' && status === 'confirm') {
      if (nextProcess) {
        setActiveProcess(nextProcess);
        navigate(PROCESS_ROUTES[nextProcess]);
      }
      return;
    }

    if (status === 'completed') {
      if (nextProcess) {
        setActiveProcess(nextProcess);
        navigate(PROCESS_ROUTES[nextProcess]);
      } else {
        navigate('/transactions');
      }
      return;
    }

    setActiveProcess(process);
    navigate(route);
  };

  return (
    <AppLayout allowedRoles={['employee']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{lang === "th" ? "รายการธุรกรรมของฉัน" : "Transactions"}</h1>
          <p className="text-muted-foreground">{lang === "th" ? "ดูและจัดการธุรกรรมทั้งหมด" : "View and manage all transactions"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "ภาพรวมธุรกรรมของฉันทั้งหมด" : "Transaction Overview"}</CardTitle>
            <CardDescription>{lang === "th" ? "ติดตามความคืบหน้าของแต่ละธุรกรรม" : "Track the progress of each transaction through the workflow"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={lang === "th" ? "ค้นหาด้วย Transaction ID..." : "Search by Transaction ID..."}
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
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PROFORMA INVOICE ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current Process</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      Loading transactions...
                    </TableCell>
                  </TableRow>
                ) : filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((trx) => (
                    <TableRow key={trx.id}>
                      <TableCell className="font-medium">{trx.pi_id ? trx.pi_id : `PI-ID ยังไม่ถูกกำหนด`}</TableCell>
                      <TableCell>{getStatusBadge(trx.status)}</TableCell>
                      <TableCell>{getCurrentProcessLabel(trx.current_process)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${getProgressPercentage(trx.current_process)}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-10">
                            {Math.round(getProgressPercentage(trx.current_process))}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => handleAction(trx)}>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
