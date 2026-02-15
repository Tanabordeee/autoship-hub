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
      const res = await api.get("/transactions");
      setTransactions(res.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = (trx: Transaction) => {
    // Store necessary IDs in localStorage for the process pages
    localStorage.setItem("transaction_id", trx.id.toString());
    if (trx.lc_id) localStorage.setItem("lc_id", trx.lc_id.toString());
    if (trx.si_id) localStorage.setItem("si_id", trx.si_id.toString());
    if (trx.bl_id) localStorage.setItem("bl_id", trx.bl_id.toString());
    if (trx.insurance_id) localStorage.setItem("insurance_id", trx.insurance_id.toString());
    if (trx.commercial_invoice_id) localStorage.setItem("commercial_invoice_id", trx.commercial_invoice_id.toString());
    if (trx.bencer_id) localStorage.setItem("bencer_id", trx.bencer_id.toString());
    if (trx.booking_id) localStorage.setItem("booking_id", trx.booking_id.toString());
    if (trx.vehicle_register_id) localStorage.setItem("vehicle_register_id", trx.vehicle_register_id.toString());
    if (trx.bv_id) localStorage.setItem("bv_id", trx.bv_id.toString());
    if (trx.proforma_invoice_id) localStorage.setItem("proforma_id", trx.proforma_invoice_id.toString());

    let process = trx.current_process;
    let status = trx.status;

    // Handle "lc" process key variation
    if (process === "lc" as any) process = "lc_check";

    const currentIndex = PROCESS_ORDER.indexOf(process);
    const nextProcess = PROCESS_ORDER[currentIndex + 1];
    const route = PROCESS_ROUTES[process];

    if (route && (status === "in_progress" || status === "rejected" || status === "approved" || status === "pending")) {
      setActiveProcess(process);
      navigate(route);
    } else if (route && status === "completed") {
      if (nextProcess) {
        setActiveProcess(nextProcess);
        navigate(PROCESS_ROUTES[nextProcess]);
      } else {
        // Already completed the last step (bencer)
        navigate('/transactions');
      }
    }
  };

  const completedCount = transactions.filter(t => t.status === 'completed' && t.current_process === 'bencer').length;
  const rejectedCount = transactions.filter(t => t.status === 'rejected').length;
  const inProgressCount = transactions.filter(t =>
    t.status !== 'rejected' &&
    !(t.status === 'completed' && t.current_process === 'bencer')
  ).length;

  const stats = [
    { title: 'Completed', value: completedCount.toString(), icon: CheckCircle, color: 'text-green-600' },
    { title: 'Rejected', value: rejectedCount.toString(), icon: XCircle, color: 'text-destructive' },
    { title: 'In Progress', value: inProgressCount.toString(), icon: AlertCircle, color: 'text-blue-600' },
  ];

  const recentTransactions = [...transactions]
    .sort((a, b) => b.id - a.id) // Sort by descending ID as a proxy for date since createdAt might be missing
    .slice(0, 4);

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
                        <p className="font-medium text-sm">#{trx.id}</p>
                        <p className="text-xs text-muted-foreground">{trx.current_process.replace('_', ' ')}</p>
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

        {user?.role === "employee" && transactions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "สถานะธุรกรรมทั้งหมด" : "All Transactions Status"}</CardTitle>
              <CardDescription>{lang === "th" ? "โปรดกดเลือกธุรกรรมเพื่อดำเนินการต่อ" : "Please click on a transaction to continue"}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions
                  .filter((trx) => {
                    // Filter out truly finished transactions
                    if (trx.status === "completed" && trx.current_process === "bencer") return false;
                    return true;
                  })
                  .slice(0, 5) // Just show top few on dashboard
                  .map((trx) => (
                    <QuickAction
                      key={trx.id}
                      icon={FileText}
                      title={`#${trx.id}`}
                      description={trx.current_process.replace('_', ' ')}
                      currentProcess={trx.current_process === 'lc_check' ? 'LC Check' : trx.current_process.replace('_', ' ')}
                      status={trx.status}
                      rawProcess={trx.current_process}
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
  description,
  currentProcess,
  status,
  rawProcess,
  onContinue
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  currentProcess: string;
  status: string;
  rawProcess: string;
  onContinue?: () => void;
}) {
  const { lang } = useChangeLanguage();

  const isFinished = status === 'completed' && rawProcess === 'bencer';
  const displayStatus = isFinished ? 'completed' : (status === 'rejected' ? 'rejected' : 'in_progress');

  const statusColorMap: Record<string, { text: string; bg: string }> = {
    in_progress: { text: 'text-amber-700', bg: 'bg-amber-100' },
    completed: { text: 'text-emerald-700', bg: 'bg-emerald-100' },
    rejected: { text: 'text-rose-700', bg: 'bg-rose-100' },
  };

  return (
    <div className="relative grid grid-cols-[1fr_150px_auto] items-center gap-4 p-3 border border-border rounded-lg hover:bg-accent/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="font-medium text-sm">{title}</p>
          <p className="text-xs text-muted-foreground capitalize">{description}</p>
        </div>
      </div>
      <div className="text-center">
        <p
          className={`text-xs font-semibold px-3 py-1 rounded-full inline-block
            ${statusColorMap[displayStatus]?.text ?? 'text-muted-foreground'}
            ${statusColorMap[displayStatus]?.bg ?? 'bg-muted'}
          `}
        >
          {displayStatus === "completed" ? (lang === "th" ? "เสร็จสิ้น" : "Completed") :
            displayStatus === "rejected" ? (lang === "th" ? "ถูกปฏิเสธ" : "Rejected") :
              (lang === "th" ? "กำลังดำเนินการ" : "In Progress")}
        </p>
      </div>
      <Button size="sm" className='bg-green-600 hover:bg-green-700' onClick={onContinue}>
        {lang === "th" ? "ดำเนินการต่อ" : "Continue"}
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
