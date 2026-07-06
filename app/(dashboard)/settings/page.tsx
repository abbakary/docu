"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Settings,
  Shield,
  Bell,
  Palette,
  Database,
  Globe,
  Lock,
  Mail,
  Server,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react"

export default function SettingsPage() {
  const { currentUser } = useAppStore()
  const [activeTab, setActiveTab] = useState("general")
  const [showApiKey, setShowApiKey] = useState(false)
  
  const [generalSettings, setGeneralSettings] = useState({
    systemName: "AI Asset Management",
    companyName: "ACME Corporation",
    timezone: "America/New_York",
    dateFormat: "MM/DD/YYYY",
    language: "en",
  })

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    systemNotifications: true,
    assetUpdates: true,
    complianceAlerts: true,
    taskReminders: true,
    weeklyReports: false,
    dailyDigest: true,
  })

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: "30",
    passwordExpiry: "90",
    ipWhitelist: false,
    auditLogging: true,
  })

  const [integrationSettings, setIntegrationSettings] = useState({
    apiEnabled: true,
    webhooksEnabled: false,
    apiKey: "sk_live_xxxx_xxxx_xxxx_xxxx",
  })

  const isAdmin = currentUser?.role === "admin"

  // Only admins can access system settings
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Card className="border-0 shadow-lg max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Access Denied</h2>
            <p className="text-muted-foreground">
              You do not have permission to access system settings. Only administrators can modify settings.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleSaveGeneral = () => {
    console.log("Saving general settings:", generalSettings)
  }

  const handleSaveNotifications = () => {
    console.log("Saving notification settings:", notificationSettings)
  }

  const handleSaveSecurity = () => {
    console.log("Saving security settings:", securitySettings)
  }

  const handleSaveIntegrations = () => {
    console.log("Saving integration settings:", integrationSettings)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
          <p className="text-muted-foreground">Configure system preferences and integrations</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-100 p-1">
          <TabsTrigger value="general" className="data-[state=active]:bg-white">
            <Settings className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-white">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-white">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="integrations" className="data-[state=active]:bg-white">
            <Database className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="appearance" className="data-[state=active]:bg-white">
            <Palette className="h-4 w-4 mr-2" />
            Appearance
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    General Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="systemName">System Name</Label>
                      <Input
                        id="systemName"
                        value={generalSettings.systemName}
                        onChange={(e) => setGeneralSettings({ ...generalSettings, systemName: e.target.value })}
                        className="border-slate-300"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={generalSettings.companyName}
                        onChange={(e) => setGeneralSettings({ ...generalSettings, companyName: e.target.value })}
                        className="border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select value={generalSettings.timezone} onValueChange={(v) => setGeneralSettings({ ...generalSettings, timezone: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                          <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                          <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                          <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                          <SelectItem value="Europe/London">London (GMT)</SelectItem>
                          <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                          <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select value={generalSettings.dateFormat} onValueChange={(v) => setGeneralSettings({ ...generalSettings, dateFormat: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select value={generalSettings.language} onValueChange={(v) => setGeneralSettings({ ...generalSettings, language: v })}>
                        <SelectTrigger>
                          <Globe className="h-4 w-4 mr-2" />
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                          <SelectItem value="de">German</SelectItem>
                          <SelectItem value="ja">Japanese</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleSaveGeneral} className="bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900">
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reset to Default
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-4">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-800">General Settings</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        These settings affect how the system displays information across all users.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      Email Notifications
                    </h3>
                    
                    <div className="space-y-4 pl-7">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Email Alerts</p>
                          <p className="text-sm text-muted-foreground">Receive critical alerts via email</p>
                        </div>
                        <Switch
                          checked={notificationSettings.emailAlerts}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailAlerts: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Daily Digest</p>
                          <p className="text-sm text-muted-foreground">Summary of daily activities</p>
                        </div>
                        <Switch
                          checked={notificationSettings.dailyDigest}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, dailyDigest: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Weekly Reports</p>
                          <p className="text-sm text-muted-foreground">Comprehensive weekly summary</p>
                        </div>
                        <Switch
                          checked={notificationSettings.weeklyReports}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, weeklyReports: checked })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6 space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      System Notifications
                    </h3>
                    
                    <div className="space-y-4 pl-7">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">In-App Notifications</p>
                          <p className="text-sm text-muted-foreground">Show notifications in the app</p>
                        </div>
                        <Switch
                          checked={notificationSettings.systemNotifications}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, systemNotifications: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Asset Updates</p>
                          <p className="text-sm text-muted-foreground">Notify when assets are modified</p>
                        </div>
                        <Switch
                          checked={notificationSettings.assetUpdates}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, assetUpdates: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Compliance Alerts</p>
                          <p className="text-sm text-muted-foreground">Notify on compliance issues</p>
                        </div>
                        <Switch
                          checked={notificationSettings.complianceAlerts}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, complianceAlerts: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Task Reminders</p>
                          <p className="text-sm text-muted-foreground">Remind about upcoming tasks</p>
                        </div>
                        <Switch
                          checked={notificationSettings.taskReminders}
                          onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, taskReminders: checked })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleSaveNotifications} className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save Preferences
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-4">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Bell className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-amber-800">Stay Informed</h4>
                      <p className="text-sm text-amber-700 mt-1">
                        Configure how and when you receive updates about system activities.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Lock className="h-5 w-5 text-muted-foreground" />
                      Authentication
                    </h3>
                    
                    <div className="space-y-4 pl-7">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Two-Factor Authentication</p>
                          <p className="text-sm text-muted-foreground">Require 2FA for all users</p>
                        </div>
                        <Switch
                          checked={securitySettings.twoFactorAuth}
                          onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, twoFactorAuth: checked })}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Session Timeout (minutes)</Label>
                          <Select value={securitySettings.sessionTimeout} onValueChange={(v) => setSecuritySettings({ ...securitySettings, sessionTimeout: v })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="15">15 minutes</SelectItem>
                              <SelectItem value="30">30 minutes</SelectItem>
                              <SelectItem value="60">1 hour</SelectItem>
                              <SelectItem value="120">2 hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Password Expiry (days)</Label>
                          <Select value={securitySettings.passwordExpiry} onValueChange={(v) => setSecuritySettings({ ...securitySettings, passwordExpiry: v })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="30">30 days</SelectItem>
                              <SelectItem value="60">60 days</SelectItem>
                              <SelectItem value="90">90 days</SelectItem>
                              <SelectItem value="never">Never</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6 space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Server className="h-5 w-5 text-muted-foreground" />
                      Access Control
                    </h3>
                    
                    <div className="space-y-4 pl-7">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">IP Whitelist</p>
                          <p className="text-sm text-muted-foreground">Restrict access to specific IPs</p>
                        </div>
                        <Switch
                          checked={securitySettings.ipWhitelist}
                          onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, ipWhitelist: checked })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Audit Logging</p>
                          <p className="text-sm text-muted-foreground">Log all user activities</p>
                        </div>
                        <Switch
                          checked={securitySettings.auditLogging}
                          onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, auditLogging: checked })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleSaveSecurity} className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save Security Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-4 space-y-6">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-rose-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-red-800">Security Warning</h4>
                      <p className="text-sm text-red-700 mt-1">
                        Changes to security settings may affect all users. Review carefully before saving.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg py-3">
                  <CardTitle className="text-sm">Security Status</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm">SSL/TLS Enabled</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm">Data Encryption Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm">Firewall Protected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {securitySettings.twoFactorAuth ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                    )}
                    <span className="text-sm">2FA {securitySettings.twoFactorAuth ? "Enabled" : "Disabled"}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Integration Settings */}
        <TabsContent value="integrations">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    API & Integrations
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">API Access</p>
                        <p className="text-sm text-muted-foreground">Enable REST API access</p>
                      </div>
                      <Switch
                        checked={integrationSettings.apiEnabled}
                        onCheckedChange={(checked) => setIntegrationSettings({ ...integrationSettings, apiEnabled: checked })}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Webhooks</p>
                        <p className="text-sm text-muted-foreground">Enable webhook notifications</p>
                      </div>
                      <Switch
                        checked={integrationSettings.webhooksEnabled}
                        onCheckedChange={(checked) => setIntegrationSettings({ ...integrationSettings, webhooksEnabled: checked })}
                      />
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <Label className="mb-2 block">API Key</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          type={showApiKey ? "text" : "password"}
                          value={integrationSettings.apiKey}
                          readOnly
                          className="pr-10 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <Button variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Regenerate
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Use this key to authenticate API requests. Keep it secure.
                    </p>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleSaveIntegrations} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save Integration Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-4">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-violet-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-violet-800">API Documentation</h4>
                      <p className="text-sm text-violet-700 mt-1">
                        View our comprehensive API documentation to integrate with external systems.
                      </p>
                      <Button variant="link" className="p-0 h-auto text-violet-600 mt-2">
                        View Documentation
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Appearance Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold">Theme</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="border-2 border-blue-500 rounded-lg p-4 cursor-pointer bg-white">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-4 h-4 rounded-full bg-blue-500" />
                          <span className="font-medium">Light</span>
                        </div>
                        <div className="h-16 bg-slate-100 rounded flex items-center justify-center text-sm text-slate-500">
                          Preview
                        </div>
                      </div>
                      <div className="border rounded-lg p-4 cursor-pointer bg-slate-800">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-4 h-4 rounded-full bg-slate-600" />
                          <span className="font-medium text-white">Dark</span>
                        </div>
                        <div className="h-16 bg-slate-700 rounded flex items-center justify-center text-sm text-slate-400">
                          Preview
                        </div>
                      </div>
                      <div className="border rounded-lg p-4 cursor-pointer">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-slate-300 to-slate-700" />
                          <span className="font-medium">System</span>
                        </div>
                        <div className="h-16 bg-gradient-to-r from-slate-100 to-slate-700 rounded flex items-center justify-center text-sm text-slate-500">
                          Auto
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6 space-y-4">
                    <h3 className="font-semibold">Sidebar Color Scheme</h3>
                    <p className="text-sm text-muted-foreground">The sidebar uses a dynamic animated gradient that cycles through colors.</p>
                    <div className="flex gap-3">
                      {["from-slate-800 to-slate-900", "from-blue-800 to-indigo-900", "from-emerald-800 to-teal-900", "from-violet-800 to-purple-900"].map((gradient, idx) => (
                        <div
                          key={idx}
                          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} cursor-pointer ring-2 ring-offset-2 ${idx === 0 ? "ring-blue-500" : "ring-transparent"}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save Appearance
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-4">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-teal-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Palette className="h-5 w-5 text-emerald-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-emerald-800">Dynamic Sidebar</h4>
                      <p className="text-sm text-emerald-700 mt-1">
                        The sidebar features a continuously animated gradient that cycles through multiple colors for a modern, dynamic look.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
