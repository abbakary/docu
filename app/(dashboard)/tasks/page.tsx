"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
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
  ListTodo,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PlayCircle,
  PauseCircle,
  Calendar,
  User,
  Flag,
} from "lucide-react"

type ViewMode = "list" | "add" | "view" | "edit"

interface Task {
  id: string
  title: string
  description: string
  status: "pending" | "in_progress" | "completed" | "failed" | "paused"
  priority: "critical" | "high" | "medium" | "low"
  assignee: string
  dueDate: string
  progress: number
  category: string
  createdAt: string
}

const mockTasks: Task[] = [
  {
    id: "1",
    title: "Server Migration - Phase 1",
    description: "Migrate production servers to new data center",
    status: "in_progress",
    priority: "critical",
    assignee: "John Smith",
    dueDate: "2024-03-15",
    progress: 65,
    category: "Infrastructure",
    createdAt: "2024-02-01",
  },
  {
    id: "2",
    title: "Security Audit Q1",
    description: "Complete quarterly security audit for all assets",
    status: "pending",
    priority: "high",
    assignee: "Sarah Johnson",
    dueDate: "2024-03-20",
    progress: 0,
    category: "Security",
    createdAt: "2024-02-15",
  },
  {
    id: "3",
    title: "Asset Inventory Update",
    description: "Update asset inventory with new hardware",
    status: "completed",
    priority: "medium",
    assignee: "Mike Davis",
    dueDate: "2024-02-28",
    progress: 100,
    category: "Inventory",
    createdAt: "2024-02-10",
  },
  {
    id: "4",
    title: "Network Configuration",
    description: "Configure new network switches for Building B",
    status: "paused",
    priority: "medium",
    assignee: "Emily Brown",
    dueDate: "2024-03-10",
    progress: 40,
    category: "Network",
    createdAt: "2024-02-20",
  },
  {
    id: "5",
    title: "License Renewal",
    description: "Renew software licenses before expiration",
    status: "failed",
    priority: "high",
    assignee: "Robert Wilson",
    dueDate: "2024-02-25",
    progress: 80,
    category: "Compliance",
    createdAt: "2024-02-05",
  },
]

export default function TasksPage() {
  const { currentUser } = useAppStore()
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignee: "",
    dueDate: "",
    category: "General",
  })

  const canEdit = currentUser?.role === "admin" || currentUser?.role === "asset_manager"

  const filteredTasks = mockTasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === "all" || task.status === filterStatus
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
      case "in_progress": return <PlayCircle className="h-4 w-4 text-blue-500" />
      case "pending": return <Clock className="h-4 w-4 text-amber-500" />
      case "paused": return <PauseCircle className="h-4 w-4 text-slate-500" />
      case "failed": return <XCircle className="h-4 w-4 text-red-500" />
      default: return <AlertCircle className="h-4 w-4 text-slate-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-100 text-emerald-700 border-emerald-300"
      case "in_progress": return "bg-blue-100 text-blue-700 border-blue-300"
      case "pending": return "bg-amber-100 text-amber-700 border-amber-300"
      case "paused": return "bg-slate-100 text-slate-700 border-slate-300"
      case "failed": return "bg-red-100 text-red-700 border-red-300"
      default: return "bg-slate-100 text-slate-600 border-slate-300"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-red-500 text-white"
      case "high": return "bg-orange-500 text-white"
      case "medium": return "bg-amber-500 text-white"
      case "low": return "bg-emerald-500 text-white"
      default: return "bg-slate-500 text-white"
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-emerald-500"
    if (progress >= 50) return "bg-blue-500"
    if (progress >= 25) return "bg-amber-500"
    return "bg-slate-400"
  }

  const handleSubmit = () => {
    console.log("Submitting:", formData)
    setViewMode("list")
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      assignee: "",
      dueDate: "",
      category: "General",
    })
  }

  const taskStats = {
    total: mockTasks.length,
    completed: mockTasks.filter((t) => t.status === "completed").length,
    inProgress: mockTasks.filter((t) => t.status === "in_progress").length,
    pending: mockTasks.filter((t) => t.status === "pending").length,
  }

  // Add/Edit Full Page Form
  if ((viewMode === "add" || viewMode === "edit") && canEdit) {
    const isEdit = viewMode === "edit"
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setViewMode("list")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? "Edit Task" : "Create New Task"}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? "Update task details and assignments" : "Add a new task to the system"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <ListTodo className="h-5 w-5" />
                  Task Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter task title"
                    className="border-slate-300 focus:border-violet-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the task..."
                    className="w-full h-32 px-3 py-2 border border-slate-300 rounded-md focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="General">General</SelectItem>
                        <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                        <SelectItem value="Security">Security</SelectItem>
                        <SelectItem value="Network">Network</SelectItem>
                        <SelectItem value="Compliance">Compliance</SelectItem>
                        <SelectItem value="Inventory">Inventory</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="assignee">Assignee</Label>
                    <Select value={formData.assignee} onValueChange={(v) => setFormData({ ...formData, assignee: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="john">John Smith</SelectItem>
                        <SelectItem value="sarah">Sarah Johnson</SelectItem>
                        <SelectItem value="mike">Mike Davis</SelectItem>
                        <SelectItem value="emily">Emily Brown</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="border-slate-300 focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button onClick={handleSubmit} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                    {isEdit ? <Edit2 className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                    {isEdit ? "Update Task" : "Create Task"}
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
                <CardTitle className="text-sm">Priority Levels</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Badge className="bg-red-500 text-white">Critical</Badge>
                  <span className="text-sm text-muted-foreground">Immediate action required</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-orange-500 text-white">High</Badge>
                  <span className="text-sm text-muted-foreground">Should be addressed soon</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-amber-500 text-white">Medium</Badge>
                  <span className="text-sm text-muted-foreground">Normal priority</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-emerald-500 text-white">Low</Badge>
                  <span className="text-sm text-muted-foreground">When time permits</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-purple-50">
              <CardContent className="p-4">
                <h4 className="font-semibold text-violet-800 mb-2">Task Tips</h4>
                <ul className="text-sm text-violet-700 space-y-1">
                  <li>Set realistic due dates</li>
                  <li>Assign to one person for accountability</li>
                  <li>Break large tasks into subtasks</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // View Task Full Page
  if (viewMode === "view" && selectedTask) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setViewMode("list")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">{selectedTask.title}</h1>
            <p className="text-muted-foreground">{selectedTask.category}</p>
          </div>
          {canEdit && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setFormData({
                    title: selectedTask.title,
                    description: selectedTask.description,
                    priority: selectedTask.priority,
                    assignee: selectedTask.assignee,
                    dueDate: selectedTask.dueDate,
                    category: selectedTask.category,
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
          )}
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <ListTodo className="h-5 w-5" />
                  Task Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-muted-foreground text-sm">Status</Label>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(selectedTask.status)}
                        <Badge variant="outline" className={getStatusColor(selectedTask.status)}>
                          {selectedTask.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Priority</Label>
                      <Badge className={`${getPriorityColor(selectedTask.priority)} mt-1`}>
                        {selectedTask.priority}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Category</Label>
                      <p className="font-medium">{selectedTask.category}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-muted-foreground text-sm">Assignee</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                          {selectedTask.assignee.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <span className="font-medium">{selectedTask.assignee}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Due Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {selectedTask.dueDate}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Created</Label>
                      <p className="font-medium">{selectedTask.createdAt}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <Label className="text-muted-foreground text-sm">Description</Label>
                  <p className="mt-2">{selectedTask.description}</p>
                </div>

                <div className="border-t pt-6 mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-muted-foreground text-sm">Progress</Label>
                    <span className="font-semibold">{selectedTask.progress}%</span>
                  </div>
                  <Progress value={selectedTask.progress} className={`h-3 ${getProgressColor(selectedTask.progress)}`} />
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
                {selectedTask.status !== "completed" && (
                  <Button variant="outline" className="w-full justify-start">
                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                    Mark as Complete
                  </Button>
                )}
                {selectedTask.status === "in_progress" && (
                  <Button variant="outline" className="w-full justify-start">
                    <PauseCircle className="h-4 w-4 mr-2 text-slate-500" />
                    Pause Task
                  </Button>
                )}
                {selectedTask.status === "paused" && (
                  <Button variant="outline" className="w-full justify-start">
                    <PlayCircle className="h-4 w-4 mr-2 text-blue-500" />
                    Resume Task
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start">
                  <User className="h-4 w-4 mr-2" />
                  Reassign Task
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Flag className="h-4 w-4 mr-2 text-red-500" />
                  Flag for Review
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-t-lg">
                <CardTitle className="text-sm">Activity Log</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div>
                    <p className="font-medium">Status changed to In Progress</p>
                    <p className="text-muted-foreground text-xs">2 days ago</p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                  <div>
                    <p className="font-medium">Task assigned to {selectedTask.assignee}</p>
                    <p className="text-muted-foreground text-xs">5 days ago</p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-violet-500 mt-2" />
                  <div>
                    <p className="font-medium">Task created</p>
                    <p className="text-muted-foreground text-xs">{selectedTask.createdAt}</p>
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
          <h1 className="text-2xl font-bold text-foreground">Task Management</h1>
          <p className="text-muted-foreground">Track and manage all system tasks</p>
        </div>
        {canEdit && (
          <Button onClick={() => setViewMode("add")} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Task
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-slate-700 to-slate-800 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Total Tasks</p>
                <p className="text-2xl font-bold">{taskStats.total}</p>
              </div>
              <ListTodo className="h-8 w-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-100">In Progress</p>
                <p className="text-2xl font-bold">{taskStats.inProgress}</p>
              </div>
              <PlayCircle className="h-8 w-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-100">Pending</p>
                <p className="text-2xl font-bold">{taskStats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-100">Completed</p>
                <p className="text-2xl font-bold">{taskStats.completed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-200" />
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
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tasks Table */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Task</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow key={task.id} className="hover:bg-slate-50">
                  <TableCell>
                    <div>
                      <p className="font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.category}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(task.status)}
                      <Badge variant="outline" className={getStatusColor(task.status)}>
                        {task.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium">
                        {task.assignee.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="text-sm">{task.assignee}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{task.dueDate}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={task.progress} className="h-2 w-16" />
                      <span className="text-xs text-muted-foreground">{task.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedTask(task)
                          setViewMode("view")
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canEdit && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedTask(task)
                              setFormData({
                                title: task.title,
                                description: task.description,
                                priority: task.priority,
                                assignee: task.assignee,
                                dueDate: task.dueDate,
                                category: task.category,
                              })
                              setViewMode("edit")
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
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
