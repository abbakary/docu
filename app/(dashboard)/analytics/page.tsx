"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  PieChart,
  LineChart,
  Download,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Server,
  FileText,
  Users,
  Shield,
  Cpu,
  HardDrive,
  Network,
  AlertTriangle,
} from "lucide-react"

export default function AnalyticsPage() {
  const { currentUser } = useAppStore()
  const [timeRange, setTimeRange] = useState("30d")
  const [category, setCategory] = useState("all")

  const metrics = [
    {
      title: "Total Assets",
      value: "3,847",
      change: "+12.5%",
      trend: "up",
      icon: Server,
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Active Documents",
      value: "1,234",
      change: "+8.2%",
      trend: "up",
      icon: FileText,
      color: "from-emerald-500 to-teal-600",
    },
    {
      title: "System Users",
      value: "156",
      change: "+3.1%",
      trend: "up",
      icon: Users,
      color: "from-violet-500 to-purple-600",
    },
    {
      title: "Compliance Rate",
      value: "94.7%",
      change: "-1.2%",
      trend: "down",
      icon: Shield,
      color: "from-amber-500 to-orange-600",
    },
  ]

  const assetsByCategory = [
    { name: "Servers", count: 892, percentage: 23, color: "bg-blue-500" },
    { name: "Workstations", count: 1245, percentage: 32, color: "bg-emerald-500" },
    { name: "Network Devices", count: 456, percentage: 12, color: "bg-violet-500" },
    { name: "Storage", count: 334, percentage: 9, color: "bg-amber-500" },
    { name: "Software", count: 678, percentage: 18, color: "bg-rose-500" },
    { name: "Other", count: 242, percentage: 6, color: "bg-slate-500" },
  ]

  const recentTrends = [
    { month: "Jan", assets: 3200, documents: 980, compliance: 92 },
    { month: "Feb", assets: 3350, documents: 1020, compliance: 93 },
    { month: "Mar", assets: 3480, documents: 1080, compliance: 94 },
    { month: "Apr", assets: 3620, documents: 1150, compliance: 93 },
    { month: "May", assets: 3750, documents: 1200, compliance: 95 },
    { month: "Jun", assets: 3847, documents: 1234, compliance: 95 },
  ]

  const performanceMetrics = [
    { label: "CPU Utilization", value: 67, status: "normal", icon: Cpu },
    { label: "Storage Usage", value: 78, status: "warning", icon: HardDrive },
    { label: "Network Traffic", value: 45, status: "good", icon: Network },
    { label: "Critical Alerts", value: 12, status: "alert", icon: AlertTriangle },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "good": return "text-emerald-500"
      case "normal": return "text-blue-500"
      case "warning": return "text-amber-500"
      case "alert": return "text-red-500"
      default: return "text-slate-500"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.title} className="border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <div className={`bg-gradient-to-br ${metric.color} p-4 text-white`}>
                <div className="flex items-center justify-between">
                  <metric.icon className="h-8 w-8 opacity-80" />
                  <div className={`flex items-center gap-1 text-sm ${
                    metric.trend === "up" ? "text-emerald-200" : "text-red-200"
                  }`}>
                    {metric.trend === "up" ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    {metric.change}
                  </div>
                </div>
                <p className="text-3xl font-bold mt-2">{metric.value}</p>
                <p className="text-sm opacity-80">{metric.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Trends Chart */}
        <div className="col-span-8">
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5" />
                  Growth Trends
                </CardTitle>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="w-[120px] bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Data</SelectItem>
                    <SelectItem value="assets">Assets</SelectItem>
                    <SelectItem value="documents">Documents</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Chart Visualization */}
              <div className="h-64 relative">
                <div className="absolute inset-0 flex items-end justify-between px-4">
                  {recentTrends.map((data, idx) => (
                    <div key={data.month} className="flex flex-col items-center gap-2">
                      <div className="flex gap-1 items-end">
                        <div
                          className="w-8 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all hover:from-blue-600 hover:to-blue-500"
                          style={{ height: `${(data.assets / 4000) * 180}px` }}
                          title={`Assets: ${data.assets}`}
                        />
                        <div
                          className="w-8 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t transition-all hover:from-emerald-600 hover:to-emerald-500"
                          style={{ height: `${(data.documents / 1500) * 180}px` }}
                          title={`Documents: ${data.documents}`}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground font-medium">{data.month}</span>
                    </div>
                  ))}
                </div>
                {/* Grid lines */}
                <div className="absolute inset-x-0 top-0 h-full flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="border-b border-dashed border-slate-200" />
                  ))}
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-blue-500" />
                  <span className="text-sm text-muted-foreground">Assets</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-500" />
                  <span className="text-sm text-muted-foreground">Documents</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assets by Category */}
        <div className="col-span-4">
          <Card className="border-0 shadow-lg h-full">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Assets by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {/* Donut Chart */}
              <div className="flex justify-center my-4">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    {assetsByCategory.reduce(
                      (acc, item, idx) => {
                        const circumference = 2 * Math.PI * 56
                        const offset = acc.offset
                        const length = (item.percentage / 100) * circumference
                        acc.elements.push(
                          <circle
                            key={item.name}
                            cx="80"
                            cy="80"
                            r="56"
                            fill="none"
                            strokeWidth="24"
                            stroke={`url(#gradient-${idx})`}
                            strokeDasharray={`${length} ${circumference}`}
                            strokeDashoffset={-offset}
                            className="transition-all duration-500"
                          />
                        )
                        acc.offset += length
                        return acc
                      },
                      { elements: [] as React.ReactNode[], offset: 0 }
                    ).elements}
                    <defs>
                      <linearGradient id="gradient-0"><stop stopColor="#3b82f6" /></linearGradient>
                      <linearGradient id="gradient-1"><stop stopColor="#10b981" /></linearGradient>
                      <linearGradient id="gradient-2"><stop stopColor="#8b5cf6" /></linearGradient>
                      <linearGradient id="gradient-3"><stop stopColor="#f59e0b" /></linearGradient>
                      <linearGradient id="gradient-4"><stop stopColor="#f43f5e" /></linearGradient>
                      <linearGradient id="gradient-5"><stop stopColor="#64748b" /></linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-2xl font-bold">3,847</p>
                      <p className="text-xs text-muted-foreground">Total</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {assetsByCategory.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded ${item.color}`} />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Performance Metrics */}
        <div className="col-span-6">
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-4">
                {performanceMetrics.map((metric) => (
                  <div key={metric.label} className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <metric.icon className={`h-5 w-5 ${getStatusColor(metric.status)}`} />
                      <span className={`text-2xl font-bold ${getStatusColor(metric.status)}`}>
                        {metric.label === "Critical Alerts" ? metric.value : `${metric.value}%`}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{metric.label}</p>
                    {metric.label !== "Critical Alerts" && (
                      <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            metric.status === "good" ? "bg-emerald-500" :
                            metric.status === "normal" ? "bg-blue-500" :
                            metric.status === "warning" ? "bg-amber-500" :
                            "bg-red-500"
                          }`}
                          style={{ width: `${metric.value}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="col-span-6">
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Monthly Highlights
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">New Assets Added</p>
                      <p className="text-sm text-muted-foreground">This month</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-blue-600">+127</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <Shield className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Compliance Checks</p>
                      <p className="text-sm text-muted-foreground">Passed this month</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-emerald-600">234</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Issues Resolved</p>
                      <p className="text-sm text-muted-foreground">This month</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-amber-600">89</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-500 rounded-lg flex items-center justify-center">
                      <TrendingDown className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Depreciated Assets</p>
                      <p className="text-sm text-muted-foreground">Scheduled for retirement</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-violet-600">45</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
