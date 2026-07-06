'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { DashboardStats } from '@/lib/types';
import { complianceStatusData } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Box,
  FileText,
  Network,
  Shield,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Activity,
  Cpu,
  HardDrive,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Line, LineChart, Cell, Pie, PieChart as RechartsPieChart, Tooltip } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function DashboardPage() {
  const { currentUser } = useAppStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [assetCategoryData, setAssetCategoryData] = useState<{ category: string; count: number; value: number }[]>([]);
  const [monthlyActivityData, setMonthlyActivityData] = useState<{ month: string; assets: number; documents: number }[]>([]);
  const [recentActivities, setRecentActivities] = useState<{ id: string; action: string; user: string; time: string }[]>([]);

  useEffect(() => {
    Promise.all([
      api.dashboard.stats(),
      api.dashboard.assetCategories(),
      api.dashboard.monthlyActivity(),
      api.dashboard.recentActivity(),
    ]).then(([s, cats, monthly, recent]) => {
      setStats(s.data);
      setAssetCategoryData(cats.data);
      setMonthlyActivityData(monthly.data);
      setRecentActivities(recent.data);
    }).catch(console.error);
  }, []);

  if (!currentUser || !stats) return null;

  const dashboardStats = stats;
  const statCards = [
    {
      title: 'Total Assets',
      value: dashboardStats.totalAssets.toLocaleString(),
      change: '+12.5%',
      changeType: 'positive',
      icon: Box,
      color: 'bg-blue-500',
      lightColor: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'AI Models',
      value: dashboardStats.aiModelsActive,
      change: '+3',
      changeType: 'positive',
      icon: Cpu,
      color: 'bg-violet-500',
      lightColor: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Pending AI Suggestions',
      value: dashboardStats.pendingSuggestions,
      change: '-5',
      changeType: 'negative',
      icon: Activity,
      color: 'bg-amber-500',
      lightColor: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Documents',
      value: dashboardStats.documentsCount,
      change: '+2.3%',
      changeType: 'neutral',
      icon: HardDrive,
      color: 'bg-emerald-500',
      lightColor: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Compliance',
      value: `${dashboardStats.complianceScore}%`,
      change: '+5%',
      changeType: 'positive',
      icon: Shield,
      color: 'bg-cyan-500',
      lightColor: 'bg-cyan-50 text-cyan-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-slate-500 mt-1">
            Here&apos;s what&apos;s happening with your assets today
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Export Report
          </Button>
          <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
            <Sparkles className="w-4 h-4" />
            AI Analysis
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className={`p-2.5 rounded-xl ${stat.lightColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    {stat.changeType === 'positive' && (
                      <>
                        <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600">{stat.change}</span>
                      </>
                    )}
                    {stat.changeType === 'negative' && (
                      <>
                        <ArrowDownRight className="w-3 h-3 text-red-500" />
                        <span className="text-red-600">{stat.change}</span>
                      </>
                    )}
                    {stat.changeType === 'neutral' && (
                      <span className="text-slate-500">{stat.change}</span>
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Asset Overview Chart */}
        <Card className="col-span-12 lg:col-span-8 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-slate-900">Asset Overview</CardTitle>
                <CardDescription>Monthly asset distribution by category</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {['Images', 'Videos', '3D Models', 'Documents'].map((item, i) => (
                  <div key={item} className="flex items-center gap-1.5 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-slate-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivityData} barCategoryGap="20%">
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="assets" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Assets" />
                  <Bar dataKey="documents" fill="#10b981" radius={[4, 4, 0, 0]} name="Documents" />
                  <Bar dataKey="suggestions" fill="#f59e0b" radius={[4, 4, 0, 0]} name="AI Suggestions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Models Performance */}
        <Card className="col-span-12 lg:col-span-4 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-slate-900">AI Models Performance</CardTitle>
            <CardDescription>Active model accuracy rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: 'Image Enhancer', accuracy: 95, status: 'active' },
              { name: 'Text Extraction', accuracy: 92, status: 'active' },
              { name: 'Relationship AI', accuracy: 89, status: 'active' },
              { name: 'Document Classifier', accuracy: 96, status: 'active' },
            ].map((model) => (
              <div key={model.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{model.name}</span>
                  <span className="text-sm font-semibold text-slate-900">{model.accuracy}%</span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${model.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
            
            <div className="pt-4 border-t">
              <div className="flex items-center justify-center gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">12</p>
                  <p className="text-xs text-slate-500">Active Models</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald-600">93%</p>
                  <p className="text-xs text-slate-500">Avg Accuracy</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="col-span-12 lg:col-span-4 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-900">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{activity.action}</p>
                    <p className="text-xs text-slate-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Compliance Status */}
        <Card className="col-span-12 lg:col-span-4 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-slate-900">Compliance Status</CardTitle>
            <CardDescription>Asset compliance distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={complianceStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {complianceStatusData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#ef4444'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2">
              {complianceStatusData.map((item, index) => (
                <div key={item.status} className="flex items-center gap-1.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#ef4444' }}
                  />
                  <span className="text-xs text-slate-600">{item.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Suggestions */}
        <Card className="col-span-12 lg:col-span-4 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-900">AI Suggestions</CardTitle>
              <Badge variant="secondary" className="bg-violet-100 text-violet-700 hover:bg-violet-100">
                {dashboardStats.pendingSuggestions} pending
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { type: 'Relationship', message: 'Dell Monitor may belong to Desktop Set 01', confidence: 94 },
                { type: 'Dependency', message: 'UPS critical for Server Room', confidence: 89 },
                { type: 'Document', message: 'Warranty Certificate detected', confidence: 96 },
              ].map((suggestion, index) => (
                <div key={index} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <Badge className="mb-1.5 bg-violet-100 text-violet-700 hover:bg-violet-100 text-xs">
                        {suggestion.type}
                      </Badge>
                      <p className="text-sm text-slate-700">{suggestion.message}</p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600">{suggestion.confidence}%</span>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700">
                      Accept
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Critical Alerts */}
        <Card className="col-span-12 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-lg font-semibold text-slate-900">Critical Alerts</CardTitle>
                <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-100">
                  {dashboardStats.criticalAlerts} active
                </Badge>
              </div>
              <Button variant="outline" size="sm">
                View All Alerts
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: 'Missing Warranty', asset: 'Dell Server', severity: 'high', icon: AlertTriangle },
                { title: 'Expired Insurance', asset: 'Toyota Land Cruiser', severity: 'critical', icon: XCircle },
                { title: 'Pending Review', asset: '15 Documents', severity: 'medium', icon: Clock },
                { title: 'Incomplete Records', asset: '8 Assets', severity: 'low', icon: FileText },
              ].map((alert, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border ${
                    alert.severity === 'critical'
                      ? 'bg-red-50 border-red-200'
                      : alert.severity === 'high'
                      ? 'bg-amber-50 border-amber-200'
                      : alert.severity === 'medium'
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        alert.severity === 'critical'
                          ? 'bg-red-100'
                          : alert.severity === 'high'
                          ? 'bg-amber-100'
                          : alert.severity === 'medium'
                          ? 'bg-blue-100'
                          : 'bg-slate-100'
                      }`}
                    >
                      <alert.icon
                        className={`w-4 h-4 ${
                          alert.severity === 'critical'
                            ? 'text-red-600'
                            : alert.severity === 'high'
                            ? 'text-amber-600'
                            : alert.severity === 'medium'
                            ? 'text-blue-600'
                            : 'text-slate-600'
                        }`}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{alert.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{alert.asset}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full mt-3 h-8 text-xs hover:bg-white/50"
                  >
                    Resolve
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
