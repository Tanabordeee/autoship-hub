import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { User, UserRole } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';

export default function UserManagement() {
  const { toast } = useToast();
  const { lang } = useChangeLanguage();
  const [users, setUsers] = useState<User[]>(() => {
    const stored = localStorage.getItem('pap_users');
    return stored ? JSON.parse(stored) : [
      { id: '1', name: 'Employee User', email: 'employee@pap-auto.com', role: 'employee' },
      { id: '2', name: 'Admin User', email: 'admin@pap-auto.com', role: 'admin' },
    ];
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ email: '', role: 'employee' as UserRole, password: '' });

  const handleSave = () => {
    let updatedUsers: User[];

    if (editingUser) {
      updatedUsers = users.map(u =>
        u.id === editingUser.id ? { ...u, ...formData } : u
      );
      toast({ title: 'User Updated', description: `${formData.email} has been updated` });
    } else {
      const newUser: User = {
        id: `USER-${Date.now()}`,
        ...formData,
        name: formData.email,
      };
      updatedUsers = [...users, newUser];
      toast({ title: 'User Created', description: `${formData.email} has been created` });
    }

    setUsers(updatedUsers);
    localStorage.setItem('pap_users', JSON.stringify(updatedUsers));
    setIsDialogOpen(false);
    setEditingUser(null);
    setFormData({ email: '', role: 'employee', password: '' });
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ email: user.email, role: user.role, password: user.password });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem('pap_users', JSON.stringify(updatedUsers));
    toast({ title: 'User Deleted', variant: 'destructive' });
  };

  const getRoleBadge = (role: UserRole) => {
    const variants: Record<UserRole, 'default' | 'secondary'> = {
      admin: 'default',
      employee: 'secondary',
    };
    return <Badge variant={variants[role]}>{role.toUpperCase()}</Badge>;
  };

  return (
    <AppLayout allowedRoles={['admin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{lang === "th" ? "การจัดการผู้ใช้" : "User Management"}</h1>
            <p className="text-muted-foreground">{lang === "th" ? "จัดการผู้ใช้และบทบาทของพวกเขา" : "Manage users and their roles"}</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingUser(null); setFormData({ email: '', role: 'employee', password: '' }); }}>
                <Plus className="mr-2 h-4 w-4" />
                {lang === "th" ? "เพิ่มผู้ใช้" : "Add User"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingUser ? lang === "th" ? "แก้ไขผู้ใช้" : "Edit User" : lang === "th" ? "เพิ่มผู้ใช้" : "Add New User"}</DialogTitle>
                <DialogDescription>
                  {editingUser ? lang === "th" ? "อัปเดตข้อมูลผู้ใช้" : "Update user information" : lang === "th" ? "สร้างผู้ใช้ใหม่" : "Create a new user account"}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{lang === "th" ? "อีเมล" : "Email"}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{lang === "th" ? "รหัสผ่าน" : "Password"}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">{lang === "th" ? "บทบาท" : "Role"}</Label>
                  <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v as UserRole })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{lang === "th" ? "ยกเลิก" : "Cancel"}</Button>
                <Button onClick={handleSave}>{lang === "th" ? "บันทึก" : "Save"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{lang === "th" ? "ผู้ใช้" : "Users"}</CardTitle>
            <CardDescription>{lang === "th" ? "ผู้ใช้ที่ลงทะเบียนในระบบ" : "All registered users in the system"}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{lang === "th" ? "ชื่อ" : "Name"}</TableHead>
                  <TableHead>{lang === "th" ? "อีเมล" : "Email"}</TableHead>
                  <TableHead>{lang === "th" ? "บทบาท" : "Role"}</TableHead>
                  <TableHead>{lang === "th" ? "การดำเนินการ" : "Actions"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(user)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(user.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
