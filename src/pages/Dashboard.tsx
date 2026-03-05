import { useAuth } from '@/contexts/AuthContext';
import { useProcess } from '@/contexts/ProcessContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, CheckCircle, XCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import { Transaction } from '@/types';
import { Badge } from '@/components/ui/badge';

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

// map alias จาก backend
const PROCESS_ALIASES: Record<string, string> = {
  lc: 'lc_check',
  bl: 'bl_check',
  bv: 'bv_check',
  si: 'si_generation',
  insurance: 'insurance_check',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const { lang } = useChangeLanguage();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = (trx: Transaction) => {
    // 1) Define all possible transaction-related keys
    const storageKeys: Record<string, string | number | null | undefined> = {
      transaction_id: trx.id,
      lc_id: trx.lc_id,
      si_id: trx.si_id,
      bl_id: trx.bl_id,
      insurance_id: trx.insurance_id,
      commercial_invoice_id: trx.commercial_invoice_id,
      bencer_id: trx.bencer_id,
      booking_id: trx.booking_id,
      vehicle_register_id: trx.vehicle_register_id,
      bv_id: trx.bv_id,
      proforma_id: trx.proforma_invoice_id,
    };

    // 2) Remove all first OR update them based on trx values
    Object.entries(storageKeys).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        localStorage.setItem(key, value.toString());
      } else {
        localStorage.removeItem(key);
      }
    });

    let process = trx.current_process?.toLowerCase().trim();
    const status = trx.status?.toLowerCase().trim();

    // แปลง alias
    process = PROCESS_ALIASES[process] || process;

    const currentIndex = PROCESS_ORDER.indexOf(process);
    const nextProcess = PROCESS_ORDER[currentIndex + 1];
    const route = PROCESS_ROUTES[process];

    if (!route) return;

    // ถ้าขั้นตอนปัจจุบันคือ Bencer (ไม่ว่าจะ confirm หรือยัง) → ไปหน้า Bencer, ตั้ง active process และ localStorage ครบแล้วด้านบน
    if (process === 'bencer') {
      setActiveProcess('bencer');
      navigate('/bencer');
      return;
    }
    if (process === "si_generation" && ['completed', 'confirm'].includes(status)) {
      setActiveProcess('bv_check');
      navigate('/bl-check');
      return;
    }

    if (process === 'proforma_invoice') {
      if (status === 'approved') {
        // ไป LC เลย
        setActiveProcess('lc_check');
        navigate('/lc-check');
        return;
      }

      if (status === 'pending') {
        // อยู่หน้า PI เดิม
        setActiveProcess('proforma_invoice');
        navigate('/proforma-invoice');
        return;
      }
    }
    if (process === PROCESS_ALIASES['bl'] && (status === "confirm" || status === "pending")) {
      setActiveProcess(PROCESS_ALIASES['bv']);
      if (status === "pending") {
        navigate("/bl-check");
        return;
      }
      navigate(PROCESS_ROUTES[PROCESS_ALIASES['bv']]);
      return;
    }
    if (process === 'bv_check' && status === 'confirm') {
      setActiveProcess('insurance_check');
      navigate('/insurance-check');
      return;
    }
    // 🔥 ถ้า insurance confirm → ไป commercial invoice เลย
    if (process === 'insurance_check' && status === 'confirm') {
      if (nextProcess) {
        setActiveProcess(nextProcess);
        navigate(PROCESS_ROUTES[nextProcess]);
      }
      return;
    }
    if (process === "insurance_check" && status === "pending") {
      setActiveProcess("insurance_check");
      navigate("/insurance-check");
      return;
    }

    // 🔹 ถ้า completed → ไปขั้นถัดไป
    if (status === 'completed') {
      if (nextProcess) {
        setActiveProcess(nextProcess);
        navigate(PROCESS_ROUTES[nextProcess]);
      } else {
        navigate('/transactions');
      }
      return;
    }

    // 🔹 อย่างอื่น → ไปหน้าปัจจุบัน
    setActiveProcess(process);
    navigate(route);
  };

  const completedCount = transactions.filter(t => t.status === 'completed').length;
  const rejectedCount = transactions.filter(t => ['reject', 'rejected'].includes(t.status?.toLowerCase())).length;
  const inProgressCount = transactions.filter(t => !['completed', 'rejected'].includes(t.status?.toLowerCase())).length;

  // Get the 5 most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 5);

  const stats = [
    { title: 'Completed', value: completedCount.toString(), icon: CheckCircle, color: 'text-green-600' },
    { title: 'Rejected', value: rejectedCount.toString(), icon: XCircle, color: 'text-destructive' },
    { title: 'In Progress', value: inProgressCount.toString(), icon: AlertCircle, color: 'text-blue-600' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {lang === "th" ? "ยินดีต้อนรับกลับ" : "Welcome back"} {user?.email}
          </h1>
          <p className="text-muted-foreground">
            {lang === "th" ? "ภาพรวมของกิจกรรมของคุณ" : "Overview of your activities"}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {lang === "th" ? stat.title === "Completed" ? "เสร็จสิ้น" : stat.title === "Rejected" ? "ถูกปฏิเสธ" : stat.title === "In Progress" ? "กำลังดำเนินการ" : stat.title : stat.title}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{loading ? "..." : stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols">
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "ธุรกรรมล่าสุด" : "Latest Transactions"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {loading ? (
                  <p className="text-center py-4 text-muted-foreground">Loading recent transactions...</p>
                ) : recentTransactions.length === 0 ? (
                  <p className="text-center py-4 text-muted-foreground">No transactions found</p>
                ) : (
                  recentTransactions.map((trx) => (
                    <div
                      key={trx.id}
                      className="flex items-center justify-between p-3 border border-border rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-sm">{trx.proforma_invoice?.pi_id ? trx.proforma_invoice?.pi_id : `PI-ID ยังไม่ถูกกำหนด`} </p>
                        <Badge variant="outline" className="text-[10px] mt-1 h-5 capitalize">
                          {trx.current_process.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium capitalize`}>{trx.status.replace('_', ' ')}</p>
                        <p className="text-xs text-muted-foreground">{trx.createdAt || ""}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {user?.role === 'employee' && transactions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>
                {lang === 'th' ? 'สถานะธุรกรรมทั้งหมด' : 'All Transactions Status'}
              </CardTitle>
              <CardDescription>
                {lang === 'th'
                  ? 'โปรดกดเลือกธุรกรรมเพื่อดำเนินการต่อ'
                  : 'Please click on a transaction to continue'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.map(trx => (
                  <QuickAction
                    key={trx.id}
                    icon={FileText}
                    title={trx.proforma_invoice?.pi_id ?? 'PI-ID ยังไม่ถูกกำหนด'}
                    currentProcess={trx.current_process}
                    status={trx.status}
                    onContinue={() => handleContinue(trx)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

function QuickAction({
  icon: Icon,
  title,
  currentProcess,
  status,
  onContinue,
}: {
  icon: React.ElementType;
  title: string;
  currentProcess: string;
  status: string;
  onContinue?: () => void;
}) {
  const { lang } = useChangeLanguage();

  const normalizedStatus = status?.toLowerCase();

  const statusMap: Record<string, { labelTh: string; labelEn: string; text: string; bg: string }> = {
    completed: { labelTh: 'เสร็จสิ้นแล้ว', labelEn: 'Completed', text: 'text-emerald-700', bg: 'bg-emerald-100' },
    rejected: { labelTh: 'ถูกปฏิเสธ', labelEn: 'Rejected', text: 'text-rose-700', bg: 'bg-rose-100' },
    reject: { labelTh: 'ถูกปฏิเสธ', labelEn: 'Rejected', text: 'text-rose-700', bg: 'bg-rose-100' }, // ✅ เพิ่ม
    confirm: { labelTh: 'ยืนยันแล้ว', labelEn: 'Confirmed', text: 'text-blue-700', bg: 'bg-blue-100' },
    in_progress: { labelTh: 'กำลังดำเนินการ', labelEn: 'In Progress', text: 'text-amber-700', bg: 'bg-amber-100' },
    pending: { labelTh: 'รอดำเนินการ', labelEn: 'Pending', text: 'text-amber-700', bg: 'bg-amber-100' },
    approved: { labelTh: 'อนุมัติแล้ว', labelEn: 'Approved', text: 'text-green-700', bg: 'bg-green-100' },
  };

  const statusInfo = statusMap[normalizedStatus] ?? statusMap['in_progress'];

  return (
    <div className="grid grid-cols-[1.2fr_auto_1fr] items-center gap-6 p-5 bg-white border rounded-2xl shadow-sm">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-xl">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <p className="font-semibold text-base">{title}</p>
      </div>

      <div className="flex justify-center">
        <Badge variant="outline" className="px-4 py-1.5 text-sm rounded-full">
          {currentProcess}
        </Badge>
      </div>

      <div className="flex items-center justify-end gap-4">
        <p className={`text-sm font-semibold px-4 py-1.5 rounded-full ${statusInfo.text} ${statusInfo.bg}`}>
          {lang === 'th' ? statusInfo.labelTh : statusInfo.labelEn}
        </p>

        <Button size="sm" onClick={onContinue}>
          {lang === 'th' ? 'ดำเนินการต่อ' : 'Continue'}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
