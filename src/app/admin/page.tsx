"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  Users,
  TrendingUp,
  Activity,
  Zap,
  AlertCircle,
  Settings,
  Database,
  Shield,
  Download,
  RefreshCw
} from "lucide-react";

const userGrowth = [
  { month: "Jan", users: 2400 },
  { month: "Feb", users: 3100 },
  { month: "Mar", users: 4200 },
  { month: "Apr", users: 5800 },
  { month: "May", users: 7200 },
  { month: "Jun", users: 9100 },
];

const communityStats = [
  { name: "Active", value: 248, color: "#10b981" },
  { name: "Pending", value: 32, color: "#f59e0b" },
  { name: "Inactive", value: 15, color: "#ef4444" },
];

export default function AdminPage() {
  return (
    <div className="page-shell space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Control Panel</h1>
          <p className="page-subtitle">Platform management and analytics</p>
        </div>
        <Badge variant="secondary" className="border-violet-300/20 bg-violet-300/10 text-violet-100">
          Admin Mode
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">9,240</div>
            <p className="text-xs text-green-400">+28% from last month</p>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Active Communities</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">248</div>
            <p className="text-xs text-green-400">+12 this week</p>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Total CO₂ Offset</CardTitle>
            <Zap className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">45.2K tons</div>
            <p className="text-xs text-green-400">+15.3% growth</p>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">System Health</CardTitle>
            <Activity className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">99.8%</div>
            <p className="text-xs text-gray-400">Uptime</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-white">User Growth</CardTitle>
            <CardDescription className="text-gray-400">
              Monthly active users trend
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(17, 25, 40, 0.9)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Community Status */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-white">Community Status</CardTitle>
            <CardDescription className="text-gray-400">
              Distribution of community states
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={communityStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {communityStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(17, 25, 40, 0.9)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {communityStats.map((stat) => (
                <div key={stat.name} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: stat.color }}
                  />
                  <span className="text-sm text-gray-300">
                    {stat.name}: {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Administration Tools */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Administration Tools
          </CardTitle>
          <CardDescription className="text-gray-400">
            Platform management and system utilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <Button variant="outline" className="glass text-white border-white/20 hover:bg-white/10 h-12 flex-col">
              <Database className="h-4 w-4 mb-1" />
              <span className="text-xs">Database</span>
            </Button>
            <Button variant="outline" className="glass text-white border-white/20 hover:bg-white/10 h-12 flex-col">
              <Shield className="h-4 w-4 mb-1" />
              <span className="text-xs">Security</span>
            </Button>
            <Button variant="outline" className="glass text-white border-white/20 hover:bg-white/10 h-12 flex-col">
              <RefreshCw className="h-4 w-4 mb-1" />
              <span className="text-xs">Sync Data</span>
            </Button>
            <Button variant="outline" className="glass text-white border-white/20 hover:bg-white/10 h-12 flex-col">
              <Download className="h-4 w-4 mb-1" />
              <span className="text-xs">Export</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* System Alerts */}
      <Card className="glass border-yellow-500/30">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <AlertCircle className="h-5 w-5 mr-2 text-yellow-400" />
            System Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-sm text-yellow-300">
              ⚠️ High memory usage detected on AI service node 3. Recommended restart scheduled for 2:00 AM.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-sm text-green-300">
              ✓ Database backup completed successfully. 450 GB backed up.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
