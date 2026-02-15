import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Search, Loader2 } from 'lucide-react';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import api from '@/lib/axios';
import { useEffect } from 'react';

interface AuditLog {
  id: number;
  create_at: string;
  action_type: string;
  entity_type: string;
  user_name: string;
  transaction_id: number;
}

export default function AuditTrail() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const { lang } = useChangeLanguage();

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.transaction_id?.toString().includes(searchTerm);
    const matchesAction = actionFilter === 'all' || log.action_type === actionFilter;
    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: string) => {
    const actionLower = action.toLowerCase();
    const variants: Record<string, string> = {
      create: 'bg-green-100 text-green-700 border-green-200',
      extract: 'bg-blue-100 text-blue-700 border-blue-200',
      approve: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      reject: 'bg-rose-100 text-rose-700 border-rose-200',
      export: 'bg-amber-100 text-amber-700 border-amber-200',
      confirm: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      generate: 'bg-purple-100 text-purple-700 border-purple-200',
    };

    return (
      <Badge variant="outline" className={`${variants[actionLower] || 'bg-slate-100 text-slate-700 border-slate-200'} capitalize`}>
        {action}
      </Badge>
    );
  };

  return (
    <AppLayout allowedRoles={["employee", 'admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{lang === "th" ? "บันทึกการดำเนินการ" : "Audit Trail"}</h1>
          <p className="text-muted-foreground">{lang === "th" ? "ติดตามกิจกรรมของผู้ใช้ในระบบ" : "Track all user activities in the system"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "บันทึกกิจกรรม" : "Activity Logs"}</CardTitle>
            <CardDescription>{lang === "th" ? "ประวัติการดำเนินการของผู้ใช้" : "Complete history of user actions"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user, Entity, or TransactionID..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="create">Create</SelectItem>
                  <SelectItem value="extract">Extract</SelectItem>
                  <SelectItem value="approve">Approve</SelectItem>
                  <SelectItem value="reject">Reject</SelectItem>
                  <SelectItem value="export">Export</SelectItem>
                  <SelectItem value="confirm">Confirm</SelectItem>
                  <SelectItem value="generate">Generate</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>TransactionID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                      <p className="mt-2 text-muted-foreground">Loading audit logs...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No audit logs found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">
                        {new Date(log.create_at).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-medium">{log.user_name}</TableCell>
                      <TableCell>{getActionBadge(log.action_type)}</TableCell>
                      <TableCell className="capitalize">
                        {log.entity_type}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {log.transaction_id}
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
