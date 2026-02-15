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
import { Plus, Pencil, Trash2, AlertCircle, Loader2 } from 'lucide-react';
import { User, UserRole } from '@/types';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import api from '@/lib/axios';
import { useEffect } from 'react';
import Swal from 'sweetalert2';

export default function UserManagement() {
  const { lang } = useChangeLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'employee' as UserRole, password: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      Swal.fire({
        icon: 'error',
        title: lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Error',
        text: lang === 'th' ? 'ไม่สามารถดึงข้อมูลผู้ใช้ได้' : 'Failed to fetch users',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      if (editingUser) {
        const res = await api.put(`/users/${editingUser.id}`, formData);
        setUsers(users.map(u => u.id === editingUser.id ? res.data : u));
        Swal.fire({
          icon: 'success',
          title: lang === 'th' ? 'อัปเดตผู้ใช้สำเร็จ' : 'User Updated',
          text: `${formData.email} ${lang === 'th' ? 'ได้รับการอัปเดตแล้ว' : 'has been updated'}`,
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        const res = await api.post('/users', formData);
        setUsers([...users, res.data]);
        Swal.fire({
          icon: 'success',
          title: lang === 'th' ? 'สร้างผู้ใช้สำเร็จ' : 'User Created',
          text: `${formData.email} ${lang === 'th' ? 'ได้รับการสร้างแล้ว' : 'has been created'}`,
          timer: 2000,
          showConfirmButton: false
        });
      }
      setIsDialogOpen(false);
      setEditingUser(null);
      setFormData({ name: '', email: '', role: 'employee', password: '' });
    } catch (error: any) {
      console.error('Error saving user:', error);
      Swal.fire({
        icon: 'error',
        title: lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Error',
        text: error.response?.data?.detail || (lang === 'th' ? 'บันทึกข้อมูลไม่สำเร็จ' : 'Failed to save user'),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, password: '' });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'th' ? 'คุณแน่ใจหรือไม่?' : 'Are you sure?',
      text: lang === 'th' ? 'คุณจะไม่สามารถย้อนกลับได้!' : "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: lang === 'th' ? 'ใช่, ลบออก!' : 'Yes, delete it!',
      cancelButtonText: lang === 'th' ? 'ยกเลิก' : 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        setLoading(true);
        await api.delete(`/users/${id}`);
        await fetchUsers(); // Re-fetch to refresh data
        Swal.fire({
          icon: 'success',
          title: lang === 'th' ? 'ลบออกแล้ว!' : 'Deleted!',
          text: lang === 'th' ? 'ผู้ใช้ถูกลบออกแล้ว' : 'User has been deleted.',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error: any) {
        console.error('Error deleting user:', error);
        Swal.fire({
          icon: 'error',
          title: lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Error',
          text: lang === 'th' ? 'ไม่สามารถลบผู้ใช้ได้' : 'Failed to delete user',
        });
      } finally {
        setLoading(false);
      }
    }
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
              <Button onClick={() => { setEditingUser(null); setFormData({ name: '', email: '', role: 'employee', password: '' }); }}>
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
                  <Label htmlFor="name">{lang === "th" ? "ชื่อ" : "Name"}</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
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
                    placeholder={editingUser ? "Leave blank to keep current" : ""}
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
                <Button onClick={handleSave} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {lang === "th" ? "บันทึก" : "Save"}
                </Button>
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
                {loading && users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                      <p className="mt-2 text-muted-foreground">Loading users...</p>
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(user)}
                            disabled={loading}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(user.id.toString())}
                            disabled={loading}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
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
