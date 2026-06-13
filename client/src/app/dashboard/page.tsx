'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, MessageSquare, ArrowRight, Loader2, Clock } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import api from '@/lib/axios';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDocs: 0,
    totalChats: 0,
    recentChats: [],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [docsRes, chatsRes] = await Promise.all([
          api.get('/documents'),
          api.get('/chat'),
        ]);

        setStats({
          totalDocs: docsRes.data.length,
          totalChats: chatsRes.data.length,
          recentChats: chatsRes.data.slice(0, 5),
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <DashboardShell>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Dashboard</h1>
        <p className="text-gray-500 text-sm mb-8">Overview of your NexAI workspace.</p>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="card p-5 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">Total Documents</p>
                  <h3 className="text-2xl font-bold text-slate-900">{stats.totalDocs}</h3>
                </div>
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>

              <div className="card p-5 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">Total Chats</p>
                  <h3 className="text-2xl font-bold text-slate-900">{stats.totalChats}</h3>
                </div>
                <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/documents" className="btn-primary px-5 py-2.5 rounded-lg font-medium transition-all inline-flex items-center justify-center gap-2">
                Upload Document
                <FileText className="w-4 h-4" />
              </Link>
              <Link href="/chat" className="px-5 py-2.5 rounded-lg font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-all inline-flex items-center justify-center gap-2">
                New Chat
                <MessageSquare className="w-4 h-4" />
              </Link>
            </div>

            {/* Recent Chats */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Recent Conversations</h2>
              {stats.recentChats.length > 0 ? (
                <div className="card rounded-xl overflow-hidden">
                  <ul className="divide-y divide-gray-100">
                    {stats.recentChats.map((chat: any) => (
                      <li key={chat._id}>
                        <Link
                          href={`/chat?id=${chat._id}`}
                          className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <MessageSquare className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">{chat.title}</p>
                              <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-400">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(chat.updatedAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="card p-8 rounded-xl text-center">
                  <p className="text-gray-500 mb-3 text-sm">You don&apos;t have any conversations yet.</p>
                  <Link href="/chat" className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                    Start your first chat &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
