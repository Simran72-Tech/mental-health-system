"use client"

import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { 
  Sun, 
  Moon, 
  Bell, 
  Search, 
  Menu, 
  LogOut, 
  User, 
  Settings,
  Calendar,
  MessageCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  MoreVertical,
  Heart,
  Users,
  BookOpen,
  Phone
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

interface HeaderProps {
  onMobileMenuToggle?: () => void
}

interface Notification {
  id: string
  type: 'appointment' | 'message' | 'alert' | 'system' | 'emergency'
  title: string
  message: string
  time: string
  read: boolean
  urgent?: boolean
  avatar?: string
  studentName?: string
}

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const router = useRouter()

  // Sample notifications data - replace with real data from your backend
  const sampleNotifications: Notification[] = [
    {
      id: '1',
      type: 'emergency',
      title: 'Emergency Session Request',
      message: 'Sarah Chen has requested an emergency counseling session',
      time: '2 minutes ago',
      read: false,
      urgent: true,
      studentName: 'Sarah Chen',
      avatar: 'SC'
    },
    {
      id: '2',
      type: 'appointment',
      title: 'Upcoming Appointment',
      message: 'Session with Alex Johnson starts in 15 minutes',
      time: '13 minutes ago',
      read: false,
      studentName: 'Alex Johnson',
      avatar: 'AJ'
    },
    {
      id: '3',
      type: 'message',
      title: 'New Message',
      message: 'Maya Patel sent you a follow-up message about their progress',
      time: '1 hour ago',
      read: true,
      studentName: 'Maya Patel',
      avatar: 'MP'
    },
    {
      id: '4',
      type: 'alert',
      title: 'Wellness Check Due',
      message: 'Weekly wellness check-in for 3 students is overdue',
      time: '2 hours ago',
      read: true
    },
    {
      id: '5',
      type: 'system',
      title: 'AI Report Ready',
      message: 'Monthly mental health trends report is now available',
      time: '3 hours ago',
      read: true
    },
    {
      id: '6',
      type: 'appointment',
      title: 'Session Completed',
      message: 'Session with David Kim was successfully completed',
      time: '5 hours ago',
      read: true,
      studentName: 'David Kim',
      avatar: 'DK'
    }
  ]

  useEffect(() => {
    setMounted(true)
    setNotifications(sampleNotifications)
    
    // Get user data
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', user.id)
          .single()
        
        setUser({
          email: user.email,
          name: profile?.full_name || 'Dr. John',
          role: profile?.role || 'counsellor'
        })
      }
    }
    
    getUser()
  }, [])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/')
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'appointment':
        return <Calendar className="h-4 w-4 text-blue-500" />
      case 'message':
        return <MessageCircle className="h-4 w-4 text-green-500" />
      case 'alert':
        return <Bell className="h-4 w-4 text-orange-500" />
      case 'system':
        return <Settings className="h-4 w-4 text-gray-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getNotificationBg = (type: string, urgent?: boolean) => {
    if (urgent) return 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
    switch (type) {
      case 'emergency':
        return 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
      case 'appointment':
        return 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800'
      case 'message':
        return 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800'
      case 'alert':
        return 'bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800'
      default:
        return 'bg-gray-50 border-gray-200 dark:bg-gray-950/20 dark:border-gray-800'
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }

  if (!mounted) {
    return (
      <header className="flex h-16 items-center justify-between border-b-2 border-border bg-card/95 backdrop-blur-sm px-4 lg:px-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-foreground">Counsellor Dashboard</h1>
            <p className="text-xs lg:text-sm text-muted-foreground font-medium hidden sm:block">
              Welcome back, Dr. John
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 lg:gap-4">
          <Button
            variant="outline"
            size="icon"
            className="bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground"
          >
            <Sun className="h-5 w-5" />
          </Button>
        </div>
      </header>
    )
  }

  return (
    <header className="flex h-16 items-center justify-between border-b-2 border-border bg-card/95 backdrop-blur-sm px-4 lg:px-6 shadow-lg relative z-50">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={onMobileMenuToggle}
          className="lg:hidden bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground transition-all duration-200"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="animate-fade-in">
          <h1 className="text-xl lg:text-2xl font-bold text-foreground">Counsellor Dashboard</h1>
          <p className="text-xs lg:text-sm text-muted-foreground font-medium hidden sm:block">
            Welcome back, {user?.name || 'Dr. Chen'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search students, appointments..."
            className="w-48 xl:w-64 pl-10 bg-background text-foreground border-2 border-border focus:ring-2 focus:ring-ring transition-all duration-200"
          />
        </div>

        <Button
          variant="outline"
          size="icon"
          className="lg:hidden bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground transition-all duration-200"
        >
          <Search className="h-5 w-5" />
        </Button>

        {/* Enhanced Notification Button with Dropdown */}
        <div className="relative">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground transition-all duration-200"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs border-0 animate-pulse bg-destructive text-destructive-foreground flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>

          {/* Notification Panel */}
          {showNotifications && (
            <Card className="absolute right-0 top-14 w-80 sm:w-96 shadow-2xl border-2 z-50 bg-background/95 backdrop-blur-sm animate-in slide-in-from-top-2 duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center">
                    <Bell className="h-5 w-5 mr-2" />
                    Notifications
                    {unreadCount > 0 && (
                      <Badge className="ml-2 bg-red-500 text-white">
                        {unreadCount}
                      </Badge>
                    )}
                  </CardTitle>
                  <div className="flex items-center space-x-1">
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={markAllAsRead}
                        className="text-xs hover:bg-blue-50 text-blue-600 hover:text-blue-700"
                      >
                        Mark all read
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowNotifications(false)}
                      className="h-8 w-8 hover:bg-gray-100"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96">
                  {notifications.length > 0 ? (
                    <div className="space-y-1">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-l-4 mx-2 mb-2 rounded-r-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                            !notification.read 
                              ? getNotificationBg(notification.type, notification.urgent)
                              : 'bg-gray-50 border-gray-200 dark:bg-gray-800/50 dark:border-gray-700'
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3 flex-1">
                              <div className="flex-shrink-0 mt-1">
                                {notification.avatar ? (
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                                      {notification.avatar}
                                    </AvatarFallback>
                                  </Avatar>
                                ) : (
                                  <div className="p-1 rounded-full bg-white shadow-sm">
                                    {getNotificationIcon(notification.type)}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                  <p className={`text-sm font-medium truncate ${!notification.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                                    {notification.title}
                                    {notification.urgent && (
                                      <Badge className="ml-2 bg-red-500 text-white text-xs">
                                        URGENT
                                      </Badge>
                                    )}
                                  </p>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-gray-600">
                                        <MoreVertical className="h-3 w-3" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={() => markAsRead(notification.id)}>
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Mark as read
                                      </DropdownMenuItem>
                                      <DropdownMenuItem 
                                        onClick={() => deleteNotification(notification.id)}
                                        className="text-red-600"
                                      >
                                        <X className="h-4 w-4 mr-2" />
                                        Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                  {notification.message}
                                </p>
                                <div className="flex items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {notification.time}
                                  {!notification.read && (
                                    <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action buttons for specific notification types */}
                          {notification.type === 'emergency' && (
                            <div className="flex space-x-2 mt-3">
                              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                                <Phone className="h-3 w-3 mr-1" />
                                Call Now
                              </Button>
                              <Button size="sm" variant="outline">
                                <Calendar className="h-3 w-3 mr-1" />
                                Schedule
                              </Button>
                            </div>
                          )}

                          {notification.type === 'appointment' && !notification.urgent && (
                            <div className="flex space-x-2 mt-3">
                              <Button size="sm" variant="outline">
                                <Calendar className="h-3 w-3 mr-1" />
                                View Details
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium">No notifications</p>
                      <p className="text-sm">You're all caught up!</p>
                    </div>
                  )}
                </ScrollArea>
                {notifications.length > 0 && (
                  <div className="border-t p-3">
                    <Button variant="ghost" className="w-full text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                      View all notifications
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Backdrop */}
          {showNotifications && (
            <div 
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setShowNotifications(false)}
            />
          )}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="bg-background text-foreground border-2 border-border hover:bg-accent hover:text-accent-foreground transition-all duration-200"
        >
          {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* User Profile Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="relative h-10 w-10 rounded-full bg-background border-2 border-border hover:bg-accent hover:text-accent-foreground transition-all duration-200"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Dr Chen')}&background=0ea5e9&color=fff`} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {user?.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'DC'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <div className="flex flex-col space-y-1 p-2">
              <p className="text-sm font-medium leading-none">{user?.name || 'Dr. Chen'}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {user?.email || 'counsellor@mindwell.com'}
              </p>
              <p className="text-xs leading-none text-muted-foreground capitalize">
                {user?.role || 'Counsellor'}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/counsellor-dashboard/profile')}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/counsellor-dashboard/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleLogout}
              className="text-red-600 focus:text-red-600 focus:bg-red-50"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
