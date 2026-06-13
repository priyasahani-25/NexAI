'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Shield } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';

export default function ProfilePage() {
  const [user, setUser] = useState<{name: string, email: string} | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  if (!user) return null;

  return (
    <DashboardShell>
      <div className="max-w-3xl mx-auto animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Profile</h1>
        <p className="text-gray-500 text-sm mb-8">Manage your account details and preferences.</p>

        <div className="card p-8 rounded-xl">
          <div className="flex items-center gap-5 mb-8">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-3xl font-bold text-blue-700">{user.name.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm">
                <Shield className="w-4 h-4 text-emerald-500" />
                Verified Account
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-500 mb-1 block">Full Name</label>
              <div className="flex items-center gap-3 bg-gray-50 p-3.5 rounded-lg border border-gray-200">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-slate-900 text-sm font-medium">{user.name}</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500 mb-1 block">Email Address</label>
              <div className="flex items-center gap-3 bg-gray-50 p-3.5 rounded-lg border border-gray-200">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-slate-900 text-sm font-medium">{user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
