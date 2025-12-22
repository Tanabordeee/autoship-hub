import { useAuth } from '@/contexts/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, FileCheck, Ship, Car, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    { title: 'Pending Tasks', value: '12', icon: Clock, color: 'text-yellow-600' },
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

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name}
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your activities
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks for your role</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {user?.role === 'sale' && (
                <>
                  <QuickAction 
                    icon={FileText} 
                    title="Create Pro-forma Invoice" 
                    description="Generate a new invoice for customers"
                  />
                </>
              )}
              {user?.role === 'audit' && (
                <>
                  <QuickAction 
                    icon={FileCheck} 
                    title="Check LC Documents" 
                    description="Review and verify LC documents"
                  />
                  <QuickAction 
                    icon={Ship} 
                    title="Process Booking" 
                    description="Handle container booking documents"
                  />
                  <QuickAction 
                    icon={Car} 
                    title="Vehicle Registration" 
                    description="Extract vehicle registration data"
                  />
                </>
              )}
              {user?.role === 'admin' && (
                <>
                  <QuickAction 
                    icon={FileText} 
                    title="View Analytics" 
                    description="Sales performance and predictions"
                  />
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest transaction activities</CardDescription>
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
      </div>
    </AppLayout>
  );
}

function QuickAction({ 
  icon: Icon, 
  title, 
  description 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string;
}) {
  return (
    <div className="flex items-center gap-4 p-3 border border-border rounded-lg hover:bg-accent/50 cursor-pointer transition-colors">
      <div className="p-2 bg-primary/10 rounded-lg">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
