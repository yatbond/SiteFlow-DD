import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useI18n } from '../../shared/i18n';
import { Card, Input, Button, Badge, Select } from '../../shared/components/UI';
import type { User } from '../../types';

export function UserManagement() {
  const { t, lang } = useI18n();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({
    nameEn: '', nameZh: '', phone: '', email: '', role: 'foreman' as User['role'],
    pinHash: '', isActive: true,
  });

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDocs(collection(db, 'users'));
        setUsers(snap.docs.map(d => ({ uid: d.id, ...d.data() } as User)));
      } catch (e) {
        console.error('Failed to load users', e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleAddUser = async () => {
    try {
      await addDoc(collection(db, 'users'), {
        ...newUser,
        failedAttempts: 0,
        createdAt: new Date().toISOString(),
      });
      setShowAdd(false);
      setNewUser({ nameEn: '', nameZh: '', phone: '', email: '', role: 'foreman', pinHash: '', isActive: true });
      // Reload
      const snap = await getDocs(collection(db, 'users'));
      setUsers(snap.docs.map(d => ({ uid: d.id, ...d.data() } as User)));
    } catch (e) {
      console.error('Failed to add user', e);
    }
  };

  const toggleActive = async (userId: string, isActive: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), { isActive: !isActive });
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, isActive: !isActive } : u));
    } catch (e) {
      console.error('Failed to toggle user', e);
    }
  };

  const roleOptions = [
    { value: 'foreman', label: 'Foreman', labelZh: '管工' },
    { value: 'subcontractor', label: 'Subcontractor', labelZh: '分包商' },
    { value: 'estimator', label: 'Estimator/QS', labelZh: '估算員' },
    { value: 'manager', label: 'Manager', labelZh: '經理' },
    { value: 'superuser', label: 'Superuser', labelZh: '超級用戶' },
  ];

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          👥 {t('admin.users')}
        </h2>
        <Button onClick={() => setShowAdd(!showAdd)} size="sm">
          + {t('admin.addUser')}
        </Button>
      </div>

      {/* Add User Form */}
      {showAdd && (
        <Card>
          <h3 className="text-base font-semibold mb-3 text-gray-900 dark:text-white">
            {t('admin.addUser')}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Name (EN)" value={newUser.nameEn}
              onChange={e => setNewUser(p => ({ ...p, nameEn: e.target.value }))} />
            <Input placeholder="姓名 (中文)" value={newUser.nameZh}
              onChange={e => setNewUser(p => ({ ...p, nameZh: e.target.value }))} />
            <Input placeholder="+852Phone" value={newUser.phone}
              onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))} />
            <Input placeholder="email@chunwo.com" value={newUser.email}
              onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} />
            <Select
              options={roleOptions}
              value={newUser.role}
              onChange={e => setNewUser(p => ({ ...p, role: e.target.value as User['role'] }))} />
            <Input placeholder="Initial PIN (4 digits)" value={newUser.pinHash}
              onChange={e => setNewUser(p => ({ ...p, pinHash: e.target.value.replace(/\D/g, '').slice(0, 4) }))} />
          </div>
          <div className="flex gap-2 mt-3">
            <Button onClick={handleAddUser} variant="primary" size="sm">Save</Button>
            <Button onClick={() => setShowAdd(false)} variant="ghost" size="sm">{t('common.cancel')}</Button>
          </div>
        </Card>
      )}

      {/* User Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <th className="px-3 py-2 text-left font-medium text-gray-500">Name</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">Phone</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">Role</th>
                <th className="px-3 py-2 text-center font-medium text-gray-500">Status</th>
                <th className="px-3 py-2 text-center font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.uid} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">
                    {lang === 'zh' ? u.nameZh : u.nameEn}
                  </td>
                  <td className="px-3 py-2 text-gray-600 dark:text-gray-400">{u.phone}</td>
                  <td className="px-3 py-2">
                    <Badge variant={u.role === 'superuser' ? 'red' : u.role === 'manager' ? 'blue' : 'gray'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <Badge variant={u.isActive ? 'green' : 'red'}>
                      {u.isActive ? (lang === 'zh' ? '啟用' : 'Active') : (lang === 'zh' ? '停用' : 'Inactive')}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActive(u.uid!, u.isActive)}
                    >
                      {u.isActive ? t('admin.deactivate') : t('admin.activate')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isLoading && <div className="p-4 text-center text-gray-400">{t('common.loading')}</div>}
      </Card>
    </div>
  );
}