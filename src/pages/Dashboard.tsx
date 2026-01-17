import { useAuth } from '@/contexts/AuthContext';
import { useProcess } from '@/contexts/ProcessContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, FileCheck, Ship, Car, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';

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
  const handleContinue = (process: string, status: string) => {
    const currentIndex = PROCESS_ORDER.indexOf(process);
    const nextProcess = PROCESS_ORDER[currentIndex + 1];
    const route = PROCESS_ROUTES[process];

    if (route && (status === "in_progress" || status === "rejected")) {
      setActiveProcess(process);
      navigate(route);
    } else if (route && status === "completed") {
      setActiveProcess(nextProcess);
      navigate(PROCESS_ROUTES[nextProcess]);
    }
  };

  const stats = [
    { title: 'Completed', value: '48', icon: CheckCircle, color: 'text-green-600' },
    { title: 'Rejected', value: '3', icon: XCircle, color: 'text-destructive' },
    { title: 'In Progress', value: '7', icon: AlertCircle, color: 'text-blue-600' },
  ];

  const recentTransactions = [
    { id: 'TRX-001', customer: 'ABC Motors Ltd.', status: 'LC Check', date: '2024-01-15' },
    { id: 'TRX-002', customer: 'Global Auto Co.', status: 'Booking', date: '2024-01-14' },
    { id: 'TRX-003', customer: 'Pacific Trading', status: 'BL Check', date: '2024-01-13' },
    { id: 'TRX-004', customer: 'Euro Cars GmbH', status: 'Completed', date: '2024-01-12' },
  ];
  // Mock data
  const mockTransactions = [
    { id: "TRX-001", createdAt: '2024-01-09', status: 'completed', currentProcess: 'proforma_invoice', customer: 'Asia Motors', assignedTo: '2' },
    { id: 'TRX-002', createdAt: '2024-01-15', status: 'in_progress', currentProcess: 'lc_check', customer: 'ABC Motors Ltd.', assignedTo: '2' },
    { id: 'TRX-003', createdAt: '2024-01-14', status: 'in_progress', currentProcess: 'booking', customer: 'Global Auto Co.', assignedTo: '1' },
    { id: 'TRX-004', createdAt: '2024-01-13', status: 'in_progress', currentProcess: 'bl_check', customer: 'Pacific Trading', assignedTo: '2' },
    { id: 'TRX-005', createdAt: '2024-01-12', status: 'in_progress', currentProcess: 'bencer', customer: 'Euro Cars GmbH', assignedTo: '2' },
    { id: 'TRX-006', createdAt: '2024-01-10', status: 'rejected', currentProcess: 'lc_check', customer: 'North Star Motors', assignedTo: '2' },
    { id: "TRX-007", createdAt: '2024-01-08', status: 'completed', currentProcess: 'proforma_invoice', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-008", createdAt: '2024-01-07', status: 'completed', currentProcess: 'booking', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-009", createdAt: '2024-01-06', status: 'completed', currentProcess: 'vehicle_register', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-010", createdAt: '2024-01-05', status: 'completed', currentProcess: 'si_generation', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-011", createdAt: '2024-01-04', status: 'completed', currentProcess: 'bl_check', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-012", createdAt: '2024-01-03', status: 'completed', currentProcess: 'bv_check', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-013", createdAt: '2024-01-02', status: 'completed', currentProcess: 'insurance_check', customer: 'Asia Motors', assignedTo: '2' },
    { id: "TRX-014", createdAt: '2024-01-01', status: 'completed', currentProcess: 'bencer', customer: 'Asia Motors', assignedTo: '2' },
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
                <div className="text-2xl font-bold">{stat.value}</div>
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
                {recentTransactions.map((trx) => (
                  <div
                    key={trx.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm">{trx.id}</p>
                      <p className="text-xs text-muted-foreground">{trx.customer}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{trx.status}</p>
                      <p className="text-xs text-muted-foreground">{trx.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {user?.role === "employee" && <>
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "สถานะธุรกรรมทั้งหมด" : "All Transactions Status"}</CardTitle>
              <CardDescription>{lang === "th" ? "โปรดกดเลือกธุรกรรมเพื่อดำเนินการต่อ" : "Please click on a transaction to continue"}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockTransactions.filter((trx) => {
                  if (trx.status === "completed" && trx.currentProcess === "bencer") return false;
                  if (trx.status === "in_progress" && trx.assignedTo !== user?.id) return false;
                  if (trx.status === "completed" && trx.currentProcess === "proforma_invoice") return true;
                  return true;
                }).map((trx) => (
                  <QuickAction
                    key={trx.id}
                    icon={FileText}
                    title={trx.id}
                    description={trx.customer}
                    currentProcess={trx.currentProcess}
                    status={trx.status}
                    onContinue={() => handleContinue(trx.currentProcess, trx.status)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </>}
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
  onContinue
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  currentProcess: string;
  status: string;
  onContinue?: () => void;
}) {
  const { lang } = useChangeLanguage();
  const statusColorMap: Record<string, { text: string; bg: string }> = {
    in_progress: {
      text: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    completed: {
      text: 'text-green-600',
      bg: 'bg-green-100',
    },
    rejected: {
      text: 'text-red-600',
      bg: 'bg-red-100',
    },
  };
  return (
    <div className="relative grid grid-cols-[1fr_150px_auto] items-center gap-4 p-3 border border-border rounded-lg hover:bg-accent/50 transition-colors">
      <div>
        <div>
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <p
          className={`text-xs font-medium px-5 py-2 rounded-full
      ${statusColorMap[status]?.text ?? 'text-muted-foreground'}
      ${statusColorMap[status]?.bg ?? 'bg-muted'}
    `}
        >
          {status === "completed" ? lang === "th" ? "เสร็จสิ้น" : "Completed" : status === "in_progress" ? lang === "th" ? "กำลังดำเนินการ" : "In Progress" : lang === "th" ? "ถูกปฏิเสธ" : "Rejected"}
        </p>
      </div>
      <div className='text-center flex flex-col gap-2'>
        <p className="text-base font-medium text-muted-foreground">{currentProcess}</p>
      </div>
      <Button className='bg-green-500 hover:bg-green-600' onClick={onContinue}>{lang === "th" ? "ดำเนินการต่อ" : "Continue"}</Button>
    </div>
  );
}
