"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  Shield,
  Mail,
  Phone,
  Building2,
  Calendar,
  UserCheck,
  UserX,
  Key,
  Settings,
} from "lucide-react"
import { User as UserType } from "@/lib/types"

type ViewMode = "list" | "add" | "view" | "edit"

const mockUsers: UserType[] = [
  {
    id: "1",
    email: "admin@company.com",
    name: "John Administrator",
    role: "admin",
    department: "IT Management",
    isActive: true,
    lastLogin: "2024-03-01T10:30:00Z",
    createdAt: "2023-01-15T08:00:00Z",
  },
  {
    id: "2",
    email: "manager@company.com",
    name: "Sarah Manager",
    role: "asset_manager",
    department: "Asset Management",
    isActive: true,
    lastLogin: "2024-03-01T09:15:00Z",
    createdAt: "2023-02-20T08:00:00Z",
  },
  {
    id: "3",
    email: "operator@company.com",
    name: "Mike Operator",
    role: "operator",
    department: "Operations",
    isActive: true,
    lastLogin: "2024-02-28T14:45:00Z",
    createdAt: "2023-03-10T08:00:00Z",
  },
  {
    id: "4",
    email: "viewer@company.com",
    name: "Emily Viewer",
    role: "viewer",
    department: "Finance",
    isActive: true,
    lastLogin: "2024-02-25T11:20:00Z",
    createdAt: "2023-04-05T08:00:00Z",
  },
  {
    id: "5",
    email: "inactive@company.com",
    name: "Robert Inactive",
    role: "viewer",
    department: "HR",
    isActive: false,
    lastLogin: "2024-01-15T16:00:00Z",
    createdAt: "2023-05-01T08:00:00Z",
  },
]

export default function UsersPage() {
  const { currentUser } = useAppStore()
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "viewer",
    department: "",
    phone: "",
    isActive: true,
  })

  const isAdmin = currentUser?.role === "admin"

  // Only admins can access this page
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Card className="border-0 shadow-lg max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Access Denied</h2>
            <p className="text-muted-foreground">
              You do not have permission to access user management. Only administrators can manage users.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = filterRole === "all" || user.role === filterRole
    const matchesStatus = filterStatus === "all" || (filterStatus === "active" ? user.isActive : !user.isActive)
    return matchesSearch && matchesRole && matchesStatus
  })

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "bg-red-500 text-white"
      case "asset_manager": return "bg-blue-500 text-white"
      case "operator": return "bg-emerald-500 text-white"
      case "viewer": return "bg-slate-500 text-white"
      default: return "bg-slate-400 text-white"
    }
  }

  const getRoleBadge = (role: string) => {
    const labels: Record<string, string> = {
      admin: "Administrator",
      asset_manager: "Asset Manager",
      operator: "Operator",
      viewer: "Viewer",
    }
    return labels[role] || role
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const handleSubmit = () => {
    console.log("Submitting:", formData)
    setViewMode("list")
    setFormData({
      name: "",
      email: "",
      role: "viewer",
      department: "",
      phone: "",
      isActive: true,
    })
  }

  const userStats = {
    total: mockUsers.length,
    active: mockUsers.filter((u) => u.isActive).length,
    admins: mockUsers.filter((u) => u.role === "admin").length,
    managers: mockUsers.filter((u) => u.role === "asset_manager").length,
  }

  // Add/Edit Full Page Form
  if (viewMode === "add" || viewMode === "edit") {
    const isEdit = viewMode === "edit"
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setViewMode("list")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Users
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? "Edit User" : "Add New User"}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? "Update user account details" : "Create a new user account"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter full name"
                      className="border-slate-300 focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="user@company.com"
                      className="border-slate-300 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="asset_manager">Asset Manager</SelectItem>
                        <SelectItem value="operator">Operator</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IT Management">IT Management</SelectItem>
                        <SelectItem value="Asset Management">Asset Management</SelectItem>
                        <SelectItem value="Operations">Operations</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="HR">HR</SelectItem>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="border-slate-300 focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Status</Label>
                    <div className="flex items-center gap-3 h-10">
                      <Switch
                        checked={formData.isActive}
                        onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                      />
                      <span className={formData.isActive ? "text-emerald-600" : "text-slate-500"}>
                        {formData.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>

                {!isEdit && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800">
                      A temporary password will be generated and sent to the user&apos;s email address.
                      They will be required to change it on first login.
                    </p>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <Button onClick={handleSubmit} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                    {isEdit ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                    {isEdit ? "Update User" : "Create User"}
                  </Button>
                  <Button variant="outline" onClick={() => setViewMode("list")}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-4 space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-t-lg">
                <CardTitle className="text-sm">Role Permissions</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Badge className="bg-red-500 text-white mt-0.5">Admin</Badge>
                    <p className="text-sm text-muted-foreground">Full system access, user management, settings</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Badge className="bg-blue-500 text-white mt-0.5">Manager</Badge>
                    <p className="text-sm text-muted-foreground">Asset CRUD, document management, reporting</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Badge className="bg-emerald-500 text-white mt-0.5">Operator</Badge>
                    <p className="text-sm text-muted-foreground">Asset updates, task management, limited reports</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Badge className="bg-slate-500 text-white mt-0.5">Viewer</Badge>
                    <p className="text-sm text-muted-foreground">Read-only access to assets and reports</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardContent className="p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Security Note</h4>
                <p className="text-sm text-blue-700">
                  Always assign the minimum required permissions. Review user access regularly.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // View User Full Page
  if (viewMode === "view" && selectedUser) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setViewMode("list")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Users
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">{selectedUser.name}</h1>
            <p className="text-muted-foreground">{selectedUser.email}</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFormData({
                  name: selectedUser.name,
                  email: selectedUser.email,
                  role: selectedUser.role,
                  department: selectedUser.department || "",
                  phone: "",
                  isActive: selectedUser.isActive,
                })
                setViewMode("edit")
              }}
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-start gap-6 mb-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold">
                    {selectedUser.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">{selectedUser.name}</h2>
                    <div className="flex items-center gap-3 mt-2">
                      <Badge className={getRoleColor(selectedUser.role)}>
                        {getRoleBadge(selectedUser.role)}
                      </Badge>
                      <Badge variant="outline" className={selectedUser.isActive ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                        {selectedUser.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{selectedUser.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Department</p>
                        <p className="font-medium">{selectedUser.department || "Not assigned"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Created</p>
                        <p className="font-medium">{formatDate(selectedUser.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Last Login</p>
                        <p className="font-medium">{selectedUser.lastLogin ? formatDate(selectedUser.lastLogin) : "Never"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Permissions Card */}
            <Card className="border-0 shadow-lg mt-6">
              <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Permissions & Access
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "View Assets", granted: true },
                    { label: "Edit Assets", granted: selectedUser.role !== "viewer" },
                    { label: "Delete Assets", granted: selectedUser.role === "admin" || selectedUser.role === "asset_manager" },
                    { label: "View Documents", granted: true },
                    { label: "Upload Documents", granted: selectedUser.role !== "viewer" },
                    { label: "Delete Documents", granted: selectedUser.role === "admin" || selectedUser.role === "asset_manager" },
                    { label: "View Reports", granted: true },
                    { label: "Export Reports", granted: selectedUser.role !== "viewer" },
                    { label: "Manage Users", granted: selectedUser.role === "admin" },
                    { label: "System Settings", granted: selectedUser.role === "admin" },
                    { label: "Audit Logs", granted: selectedUser.role === "admin" },
                    { label: "Compliance", granted: selectedUser.role === "admin" || selectedUser.role === "asset_manager" },
                  ].map((perm) => (
                    <div key={perm.label} className="flex items-center gap-2">
                      {perm.granted ? (
                        <UserCheck className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <UserX className="h-4 w-4 text-slate-300" />
                      )}
                      <span className={perm.granted ? "text-foreground" : "text-muted-foreground"}>
                        {perm.label}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-4 space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Key className="h-4 w-4 mr-2" />
                  Reset Password
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Permissions
                </Button>
                {selectedUser.isActive ? (
                  <Button variant="outline" className="w-full justify-start text-red-500 hover:text-red-600">
                    <UserX className="h-4 w-4 mr-2" />
                    Deactivate Account
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full justify-start text-emerald-500 hover:text-emerald-600">
                    <UserCheck className="h-4 w-4 mr-2" />
                    Activate Account
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-t-lg">
                <CardTitle className="text-sm">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div>
                    <p className="font-medium">Logged in</p>
                    <p className="text-muted-foreground text-xs">Today, 10:30 AM</p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                  <div>
                    <p className="font-medium">Updated asset #AST-1234</p>
                    <p className="text-muted-foreground text-xs">Yesterday, 3:45 PM</p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-violet-500 mt-2" />
                  <div>
                    <p className="font-medium">Uploaded document</p>
                    <p className="text-muted-foreground text-xs">2 days ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // Main List View
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">Manage system users and their permissions</p>
        </div>
        <Button onClick={() => setViewMode("add")} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-slate-700 to-slate-800 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Total Users</p>
                <p className="text-2xl font-bold">{userStats.total}</p>
              </div>
              <Users className="h-8 w-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-100">Active</p>
                <p className="text-2xl font-bold">{userStats.active}</p>
              </div>
              <UserCheck className="h-8 w-8 text-emerald-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500 to-rose-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-100">Admins</p>
                <p className="text-2xl font-bold">{userStats.admins}</p>
              </div>
              <Shield className="h-8 w-8 text-red-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-100">Managers</p>
                <p className="text-2xl font-bold">{userStats.managers}</p>
              </div>
              <Users className="h-8 w-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="asset_manager">Asset Manager</SelectItem>
                <SelectItem value="operator">Operator</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-slate-50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                        {user.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(user.role)}>
                      {getRoleBadge(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.department || "-"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={user.isActive ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {user.lastLogin ? formatDate(user.lastLogin) : "Never"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedUser(user)
                          setViewMode("view")
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedUser(user)
                          setFormData({
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            department: user.department || "",
                            phone: "",
                            isActive: user.isActive,
                          })
                          setViewMode("edit")
                        }}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600">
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
  )
}
