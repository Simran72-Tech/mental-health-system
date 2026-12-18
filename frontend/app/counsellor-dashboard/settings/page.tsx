"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Sidebar } from "@/components/counsellorsidebar"
import { Header } from "@/components/counsellorheader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Database,
  Calendar, 
  Loader2, 
  Save, 
  RefreshCw,
  Download,
  Trash2,
  Upload,
  Settings,
  Activity,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff
} from "lucide-react"
import { useTheme } from "next-themes"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

interface UserProfile {
  id: string
  email: string
  full_name: string
  first_name: string
  last_name: string
  professional_title?: string
  department?: string
  role: string
  avatar_url?: string
  phone?: string
  specialization?: string[]
  bio?: string
  location?: string
  license_number?: string
  education?: string
  years_experience?: number
}

interface NotificationSettings {
  new_appointments: boolean
  high_risk_alerts: boolean
  daily_summary: boolean
  system_updates: boolean
}

interface PrivacySettings {
  session_timeout: number
  two_factor_enabled: boolean
  activity_logging: boolean
}

interface AppearanceSettings {
  theme: string
  dashboard_density: string
  animations_enabled: boolean
}

interface ActivityLog {
  id: string
  action: string
  details: any
  created_at: string
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [exportLoading, setExportLoading] = useState<string | null>(null)
  
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    new_appointments: true,
    high_risk_alerts: true,
    daily_summary: false,
    system_updates: true
  })
  
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    session_timeout: 30,
    two_factor_enabled: false,
    activity_logging: true
  })
  
  const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings>({
    theme: "system",
    dashboard_density: "comfortable",
    animations_enabled: true
  })
  
  const { setTheme } = useTheme()
  const { toast } = useToast()

  // Log user activity
  const logActivity = async (action: string, details?: any) => {
    if (!currentUser || !privacySettings.activity_logging) return
    
    try {
      await supabase.from('activity_logs').insert({
        user_id: currentUser.id,
        action,
        details: details || {},
        ip_address: '127.0.0.1', // You can get real IP if needed
        user_agent: navigator.userAgent
      })
    } catch (error) {
      console.error('Failed to log activity:', error)
    }
  }

  // Fetch user profile and settings
  const fetchUserData = async () => {
    try {
      setLoading(true)
      
      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) {
        toast({
          title: "Authentication Error",
          description: "Please login again",
          variant: "destructive",
        })
        return
      }

      setCurrentUser(user)

      // Fetch user profile with all details
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        toast({
          title: "Profile Error",
          description: "Failed to load profile data",
          variant: "destructive",
        })
        return
      }

      if (profile) {
        const fullName = profile.full_name || ''
        const nameParts = fullName.split(' ')
        
        setUserProfile({
          id: profile.id,
          email: user.email || '',
          full_name: fullName,
          first_name: nameParts[0] || '',
          last_name: nameParts.slice(1).join(' ') || '',
          professional_title: profile.professional_title || '',
          department: profile.department || '',
          role: profile.role || 'counsellor',
          avatar_url: profile.avatar_url,
          phone: profile.phone || '',
          specialization: profile.specialization || [],
          bio: profile.bio || '',
          location: profile.location || '',
          license_number: profile.license_number || '',
          education: profile.education || '',
          years_experience: profile.years_experience || 0
        })
      }

      // Fetch user settings
      const { data: settings, error: settingsError } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (!settingsError && settings) {
        setNotificationSettings({
          new_appointments: settings.new_appointments ?? true,
          high_risk_alerts: settings.high_risk_alerts ?? true,
          daily_summary: settings.daily_summary ?? false,
          system_updates: settings.system_updates ?? true
        })

        setPrivacySettings({
          session_timeout: settings.session_timeout ?? 30,
          two_factor_enabled: settings.two_factor_enabled ?? false,
          activity_logging: settings.activity_logging ?? true
        })

        setAppearanceSettings({
          theme: settings.theme ?? "system",
          dashboard_density: settings.dashboard_density ?? "comfortable",
          animations_enabled: settings.animations_enabled ?? true
        })
      } else {
        // Create default settings if none exist
        await supabase.from('user_settings').insert({
          user_id: user.id
        })
      }

      // Fetch recent activity logs
      const { data: logs } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

      if (logs) {
        setActivityLogs(logs)
      }

    } catch (error: any) {
      console.error('Error fetching user data:', error)
      toast({
        title: "Error",
        description: "Failed to load user data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Update profile
  const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!userProfile || !currentUser) return

    try {
      setSaving(true)
      const formData = new FormData(e.currentTarget)
      
      const firstName = formData.get('firstName') as string
      const lastName = formData.get('lastName') as string
      const fullName = `${firstName} ${lastName}`.trim()
      const email = formData.get('email') as string
      const professionalTitle = formData.get('professionalTitle') as string
      const department = formData.get('department') as string
      const phone = formData.get('phone') as string

      // Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          professional_title: professionalTitle,
          department: department,
          phone: phone,
          updated_at: new Date().toISOString()
        })
        .eq('id', userProfile.id)

      if (profileError) {
        throw profileError
      }

      // Update auth user email if changed
      if (email !== userProfile.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: email
        })
        
        if (emailError) {
          throw emailError
        }
      }

      // Update local state
      setUserProfile({
        ...userProfile,
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        email: email,
        professional_title: professionalTitle,
        department: department,
        phone: phone
      })

      await logActivity('profile_updated', { 
        fields: ['full_name', 'professional_title', 'department', 'phone'] 
      })

      toast({
        title: "Success",
        description: "Profile updated successfully!",
      })
      
    } catch (error: any) {
      console.error('Error updating profile:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  // Update settings
  const updateSettings = async (settingsType: string, newSettings: Partial<any>) => {
    if (!currentUser) return

    try {
      const allSettings = {
        ...notificationSettings,
        ...privacySettings,
        ...appearanceSettings,
        ...newSettings,
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase
        .from('user_settings')
        .upsert({
          user_id: currentUser.id,
          ...allSettings
        })

      if (error) throw error

      await logActivity(`${settingsType}_updated`, newSettings)
      
      toast({
        title: "Success",
        description: `${settingsType} settings updated!`,
      })
      
    } catch (error: any) {
      console.error(`Error updating ${settingsType}:`, error)
      toast({
        title: "Error",
        description: `Failed to update ${settingsType} settings`,
        variant: "destructive",
      })
    }
  }

  // Handle theme change
  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme)
    setAppearanceSettings(prev => ({ ...prev, theme: newTheme }))
    updateSettings('appearance', { theme: newTheme })
  }

  // Export data function
  const exportData = async (dataType: string) => {
    if (!userProfile) return

    try {
      setExportLoading(dataType)
      let data: any[] = []
      let filename = ''

      switch (dataType) {
        case 'appointments':
          const { data: appointments } = await supabase
            .from('appointments')
            .select(`
              *,
              student:student_id(full_name, email),
              counsellor:counsellor_id(full_name)
            `)
            .eq('counsellor_id', userProfile.id)
          data = appointments || []
          filename = 'appointments'
          break

        case 'screenings':
          const { data: screenings } = await supabase
            .from('mental_health_screenings')
            .select(`
              *,
              student:student_id(full_name, email)
            `)
            .eq('counsellor_id', userProfile.id)
          data = screenings || []
          filename = 'mental_health_screenings'
          break

        case 'profile':
          data = [userProfile]
          filename = 'profile'
          break

        case 'activity':
          const { data: activities } = await supabase
            .from('activity_logs')
            .select('*')
            .eq('user_id', userProfile.id)
            .order('created_at', { ascending: false })
          data = activities || []
          filename = 'activity_logs'
          break
      }

      if (data.length > 0) {
        const csv = convertToCSV(data)
        downloadCSV(csv, `${filename}_${new Date().toISOString().split('T')[0]}.csv`)
        
        await logActivity('data_exported', { type: dataType, count: data.length })
        
        toast({
          title: "Success",
          description: `${dataType} exported successfully!`,
        })
      } else {
        toast({
          title: "Info",
          description: `No ${dataType} data to export`,
        })
      }
    } catch (error: any) {
      console.error(`Error exporting ${dataType}:`, error)
      toast({
        title: "Error",
        description: `Failed to export ${dataType}`,
        variant: "destructive",
      })
    } finally {
      setExportLoading(null)
    }
  }

  // Helper functions
  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return ''
    
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(row => 
      Object.values(row).map(value => 
        typeof value === 'object' ? JSON.stringify(value) : value
      ).join(',')
    ).join('\n')
    return `${headers}\n${rows}`
  }

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  // Real-time subscription for settings changes
  useEffect(() => {
    fetchUserData()

    if (!currentUser) return

    const subscription = supabase
      .channel('settings_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_settings',
        filter: `user_id=eq.${currentUser.id}`
      }, (payload) => {
        console.log('Settings changed:', payload)
        // Optionally refetch settings or update local state
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [currentUser?.id])

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">Loading settings...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center">
                  <Settings className="w-8 h-8 mr-3 text-primary" />
                  Settings
                </h1>
                <p className="text-muted-foreground">Manage your dashboard preferences and account settings</p>
              </div>
              <Button
                onClick={fetchUserData}
                variant="outline"
                disabled={loading}
                className="border-primary/20 hover:bg-primary/5"
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="privacy" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Privacy
                </TabsTrigger>
                <TabsTrigger value="appearance" className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Appearance
                </TabsTrigger>
                <TabsTrigger value="data" className="flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Data
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Profile Information
                    </CardTitle>
                    <CardDescription>Update your personal and professional details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      {/* Avatar Section */}
                      <div className="flex items-center space-x-6">
                        <Avatar className="h-24 w-24">
                          <AvatarImage src={userProfile?.avatar_url} />
                          <AvatarFallback className="text-lg">
                            {userProfile?.first_name?.[0]}{userProfile?.last_name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <Button type="button" variant="outline" className="mb-2">
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Photo
                          </Button>
                          <p className="text-sm text-muted-foreground">
                            Recommended: Square image, at least 400x400px
                          </p>
                        </div>
                      </div>

                      <Separator />

                      {/* Basic Information */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name *</Label>
                          <Input 
                            id="firstName" 
                            name="firstName"
                            defaultValue={userProfile?.first_name || ''} 
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name *</Label>
                          <Input 
                            id="lastName" 
                            name="lastName"
                            defaultValue={userProfile?.last_name || ''} 
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address *</Label>
                          <Input 
                            id="email" 
                            name="email"
                            type="email" 
                            defaultValue={userProfile?.email || ''} 
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input 
                            id="phone" 
                            name="phone"
                            type="tel" 
                            defaultValue={userProfile?.phone || ''} 
                          />
                        </div>
                      </div>

                      {/* Professional Information */}
                      <Separator />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="professionalTitle">Professional Title</Label>
                          <Input 
                            id="professionalTitle" 
                            name="professionalTitle"
                            defaultValue={userProfile?.professional_title || ''} 
                            placeholder="Licensed Clinical Counselor"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="department">Department</Label>
                          <Input 
                            id="department" 
                            name="department"
                            defaultValue={userProfile?.department || ''} 
                            placeholder="Student Wellness Center"
                          />
                        </div>
                      </div>

                      <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                        {saving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5" />
                      Notification Preferences
                    </CardTitle>
                    <CardDescription>Choose what notifications you want to receive</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      {
                        key: 'new_appointments',
                        title: 'New Appointment Requests',
                        description: 'Get notified when students request appointments with you',
                        icon: Calendar
                      },
                      {
                        key: 'high_risk_alerts',
                        title: 'High-Risk Screening Results',
                        description: 'Immediate alerts for critical and high-risk screening results',
                        icon: AlertTriangle
                      },
                      {
                        key: 'daily_summary',
                        title: 'Daily Summary',
                        description: 'Daily email summary of your dashboard activity',
                        icon: Activity
                      },
                      {
                        key: 'system_updates',
                        title: 'System Updates',
                        description: 'Notifications about system maintenance and new features',
                        icon: Settings
                      }
                    ].map((item, index) => (
                      <div key={item.key}>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5 flex items-center space-x-3">
                            <item.icon className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <Label className="font-medium">{item.title}</Label>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                          <Switch 
                            checked={notificationSettings[item.key as keyof NotificationSettings]}
                            onCheckedChange={(checked) => {
                              setNotificationSettings(prev => ({ ...prev, [item.key]: checked }))
                              updateSettings('notification', { [item.key]: checked })
                            }}
                          />
                        </div>
                        {index < 3 && <Separator className="mt-4" />}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Privacy Tab */}
              <TabsContent value="privacy" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Privacy & Security
                    </CardTitle>
                    <CardDescription>Manage your privacy settings and security preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Session Timeout</Label>
                      <Select 
                        value={privacySettings.session_timeout.toString()}
                        onValueChange={(value) => {
                          const timeout = parseInt(value)
                          setPrivacySettings(prev => ({ ...prev, session_timeout: timeout }))
                          updateSettings('privacy', { session_timeout: timeout })
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                          <SelectItem value="120">2 hours</SelectItem>
                          <SelectItem value="240">4 hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Two-Factor Authentication
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          const newStatus = !privacySettings.two_factor_enabled
                          setPrivacySettings(prev => ({ ...prev, two_factor_enabled: newStatus }))
                          updateSettings('privacy', { two_factor_enabled: newStatus })
                        }}
                      >
                        {privacySettings.two_factor_enabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Activity className="h-4 w-4" />
                          Activity Logging
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Log all dashboard activities for audit and security purposes
                        </p>
                      </div>
                      <Switch 
                        checked={privacySettings.activity_logging}
                        onCheckedChange={(checked) => {
                          setPrivacySettings(prev => ({ ...prev, activity_logging: checked }))
                          updateSettings('privacy', { activity_logging: checked })
                        }}
                      />
                    </div>

                    {/* Recent Activity */}
                    {activityLogs.length > 0 && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            Recent Activity
                          </Label>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {activityLogs.slice(0, 5).map((log) => (
                              <div key={log.id} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded">
                                <span className="font-medium">{log.action.replace('_', ' ')}</span>
                                <span className="text-muted-foreground">{formatDate(log.created_at)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Appearance Tab */}
              <TabsContent value="appearance" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="h-5 w-5" />
                      Appearance Settings
                    </CardTitle>
                    <CardDescription>Customize the look and feel of your dashboard</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <Select 
                        value={appearanceSettings.theme}
                        onValueChange={handleThemeChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Dashboard Density</Label>
                      <Select 
                        value={appearanceSettings.dashboard_density}
                        onValueChange={(value) => {
                          setAppearanceSettings(prev => ({ ...prev, dashboard_density: value }))
                          updateSettings('appearance', { dashboard_density: value })
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="comfortable">Comfortable</SelectItem>
                          <SelectItem value="spacious">Spacious</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Animations</Label>
                        <p className="text-sm text-muted-foreground">Enable smooth animations and transitions</p>
                      </div>
                      <Switch 
                        checked={appearanceSettings.animations_enabled}
                        onCheckedChange={(checked) => {
                          setAppearanceSettings(prev => ({ ...prev, animations_enabled: checked }))
                          updateSettings('appearance', { animations_enabled: checked })
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Data Tab */}
              <TabsContent value="data" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Data Management
                    </CardTitle>
                    <CardDescription>Export your data and manage data retention</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <Label>Export Data</Label>
                      <p className="text-sm text-muted-foreground">
                        Download your data in CSV format for backup or analysis
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { key: 'profile', label: 'Profile Data', icon: User },
                          { key: 'appointments', label: 'Appointments', icon: Calendar },
                          { key: 'screenings', label: 'Screenings', icon: Activity },
                          { key: 'activity', label: 'Activity Logs', icon: Eye }
                        ].map((item) => (
                          <Button 
                            key={item.key}
                            variant="outline"
                            onClick={() => exportData(item.key)}
                            disabled={exportLoading === item.key}
                            className="h-auto p-4 flex-col gap-2"
                          >
                            {exportLoading === item.key ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                              <item.icon className="h-5 w-5" />
                            )}
                            <span className="text-xs">{item.label}</span>
                          </Button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label className="text-destructive flex items-center gap-2">
                        <Trash2 className="h-4 w-4" />
                        Danger Zone
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Permanently delete your account and all associated data
                      </p>
                      <Button 
                        variant="destructive" 
                        className="w-full sm:w-auto"
                        onClick={() => {
                          if (confirm('Are you sure? This action cannot be undone.')) {
                            // Handle account deletion
                            toast({
                              title: "Feature Coming Soon",
                              description: "Account deletion will be available in a future update",
                            })
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Account
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
