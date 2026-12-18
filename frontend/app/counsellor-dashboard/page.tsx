"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Sidebar } from "@/components/counsellorsidebar"
import { Header } from "@/components/counsellorheader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users,
  BarChart3,
  TrendingUp,
  ArrowRight,
  UserCheck,
  Brain,
  BookOpen,
  Calendar,
  Bell, 
  Shield, 
  Palette, 
  Database, 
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
  EyeOff,
  Clock,
  Cog,
  MessageSquare,
  Send,
  Video,
  Phone,
  MessageCircle,
  X,
  Star,
  Award,
  DollarSign,
  Search,
  MoreHorizontal,
  Plus,
  Filter,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Smile,
  Heart,
  ThumbsUp
} from "lucide-react"

interface DashboardStats {
  todayAppointments: number
  activeStudents: number
  pendingAppointments: number
  completedToday: number
  activeChats: number
  monthlyEarnings: number
  totalAppointments: number
}

interface RecentAppointment {
  id: string
  student_name: string
  student_id: string
  appointment_time: string
  appointment_date: string
  status: string
  session_type: string
  duration_minutes: number
  created_at: string
  student_email?: string
  student_avatar?: string
  notes?: string
  priority?: string
}

interface ChatRoom {
  id: string
  appointment_id: string
  student_id: string
  counselor_id: string
  is_active: boolean
  created_at: string
  updated_at: string
  student_name: string
  student_avatar?: string
  last_message?: string
  last_message_time?: string
  unread_count: number
}

interface ChatMessage {
  id: string
  room_id: string
  sender_id: string
  message: string
  message_type: string
  created_at: string
  is_read: boolean
}

// FIXED: Removed email field to prevent database errors
interface CounselorProfile {
  id: string
  user_id: string
  full_name: string
  professional_title: string
  specializations: string[]
  bio: string
  experience_years: number
  avatar_url?: string
  hourly_rate: number
  is_available: boolean
  languages: string[]
  // REMOVED: email: string
}

export default function DashboardPage() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentTab, setCurrentTab] = useState("overview")
  const [counselor, setCounselor] = useState<CounselorProfile | null>(null)
  const [user, setUser] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Dashboard data
  const [stats, setStats] = useState<DashboardStats>({
    todayAppointments: 0,
    activeStudents: 0,
    pendingAppointments: 0,
    completedToday: 0,
    activeChats: 0,
    monthlyEarnings: 0,
    totalAppointments: 0
  })
  
  const [appointments, setAppointments] = useState<RecentAppointment[]>([])
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([])
  const [selectedChatRoom, setSelectedChatRoom] = useState<ChatRoom | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [chatError, setChatError] = useState<string | null>(null)
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [appointmentError, setAppointmentError] = useState<string | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // UUID validation regex
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

  // Memoized computed values
  const todaysAppointments = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.filter(apt => apt.appointment_date === today)
  }, [appointments])

  const pendingAppointments = useMemo(() => {
    return appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending')
  }, [appointments])

  const filteredChatRooms = useMemo(() => {
    if (!searchQuery) return chatRooms
    return chatRooms.filter(room =>
      room.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.last_message?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [chatRooms, searchQuery])

  // Initialize dashboard
  useEffect(() => {
    initializeDashboard()
  }, [])

  const initializeDashboard = async () => {
    try {
      setLoading(true)
      setError(null)

      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      
      if (!user) {
        setError('Please log in to access the dashboard')
        return
      }

      console.log('🔍 User authenticated:', { id: user.id, email: user.email })
      setUser(user)

      // Load counselor profile
      await loadCounselorProfile(user.id)

    } catch (err: any) {
      console.error('Dashboard initialization error:', err)
      setError('Failed to initialize dashboard. Please refresh and try again.')
    } finally {
      setLoading(false)
    }
  }

  const loadCounselorProfile = async (userId: string) => {
    try {
      if (!userId || !uuidRegex.test(userId)) {
        throw new Error('Invalid user ID format')
      }

      const { data, error } = await supabase
        .from('counselors')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          // No counselor profile found, create one
          console.log('Creating new counselor profile...')
          await createCounselorProfile(userId)
          return
        }
        throw error
      }

      // Ensure safe data
      const safeCounselor: CounselorProfile = {
        ...data,
        specializations: data.specializations || ['General Counseling'],
        languages: data.languages || ['English'],
        bio: data.bio || 'Dedicated counselor helping students achieve mental wellness.',
        professional_title: data.professional_title || 'Licensed Counselor',
        experience_years: data.experience_years || 0,
        hourly_rate: data.hourly_rate || 75,
        is_available: data.is_available !== undefined ? data.is_available : true
      }

      setCounselor(safeCounselor)

      // Load dashboard data
      await Promise.all([
        loadStats(safeCounselor.id),
        loadAppointments(safeCounselor.id),
        loadChatRoomsWithMockData(safeCounselor.id)
      ])

    } catch (err: any) {
      console.error('Error loading counselor profile:', {
        code: err?.code,
        message: err?.message,
        details: err?.details,
        hint: err?.hint,
      })
      setError(`Failed to load counselor profile: ${err?.message || err?.code || 'Unknown error'}`)
    }
  }

  // FIXED: Removed email field from createCounselorProfile
  const createCounselorProfile = async (userId: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser()
      // REMOVED: const userEmail = userData.user?.email || 'counselor@example.com'
      const userName = userData.user?.user_metadata?.full_name || 'Dr. Counselor'

      const newProfile = {
        user_id: userId,
        full_name: userName,
        // REMOVED: email: userEmail,
        professional_title: 'Licensed Counselor',
        specializations: ['General Counseling', 'Student Support'],
        bio: 'Dedicated counselor helping students achieve mental wellness.',
        experience_years: 5,
        hourly_rate: 75,
        is_available: true,
        languages: ['English']
      }

      const { data, error } = await supabase
        .from('counselors')
        .insert(newProfile)
        .select()
        .single()

      if (error) {
        if (error.code === '42501') {
          console.warn('Counselor profile insert blocked by RLS policy; using local fallback profile.', {
            code: error.code,
            message: error.message,
          })
          const fallbackProfile: CounselorProfile = {
            id: userId,
            ...newProfile,
          }
          setCounselor(fallbackProfile)
          await Promise.all([
            loadStats(fallbackProfile.id),
            loadAppointments(fallbackProfile.id),
            loadChatRoomsWithMockData(fallbackProfile.id),
          ])
          return
        }
        throw error
      }

      console.log('✅ Counselor profile created successfully')
      await loadCounselorProfile(userId)

    } catch (err: any) {
      console.error('Error creating counselor profile:', {
        code: err?.code,
        message: err?.message,
        details: err?.details,
        hint: err?.hint,
      })
      throw err
    }
  }

  // Load dashboard stats
  const loadStats = async (counselorId: string) => {
    try {
      // Get today's date
      const today = new Date().toISOString().split('T')[0]
      const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM
      
      // Load appointments count for today
      const { data: todayAppointments } = await supabase
        .from('appointments')
        .select('id, duration_minutes, status')
        .eq('counselor_id', counselorId)
        .eq('appointment_date', today)

      // Load total patients (unique students with appointments)
      const { data: totalPatients } = await supabase
        .from('appointments')
        .select('student_id')
        .eq('counselor_id', counselorId)

      // Load this month's completed appointments for revenue
      const now = new Date()
      const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
        .toISOString()
        .split('T')[0]
      const { data: monthlyAppointments } = await supabase
        .from('appointments')
        .select('duration_minutes')
        .eq('counselor_id', counselorId)
        .eq('status', 'completed')
        .gte('appointment_date', `${currentMonth}-01`)
        .lt('appointment_date', nextMonthStart)

      const uniquePatients = new Set(totalPatients?.map(apt => apt.student_id) || []).size
      const todayTotal = todayAppointments?.length || 0
      const todayPending = todayAppointments?.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length || 0
      const todayCompleted = todayAppointments?.filter(apt => apt.status === 'completed').length || 0
      
      const monthlyRevenue = (monthlyAppointments || []).reduce((total, apt) => {
        const hours = (apt.duration_minutes || 50) / 60
        return total + (hours * (counselor?.hourly_rate || 75))
      }, 0)

      setStats({
        todayAppointments: todayTotal,
        activeStudents: uniquePatients,
        pendingAppointments: todayPending,
        completedToday: todayCompleted,
        activeChats: 0, // Will be updated by chat loading
        monthlyEarnings: monthlyRevenue,
        totalAppointments: totalPatients?.length || 0
      })

    } catch (err: any) {
      console.error('Error loading stats:', err)
    }
  }

  // Load appointments with enhanced error handling
  const loadAppointments = async (counselorId: string) => {
    try {
      setAppointmentsLoading(true)
      setAppointmentError(null)

      if (!counselorId || !uuidRegex.test(counselorId)) {
        throw new Error('Invalid counselor ID format')
      }

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          student_id,
          session_type,
          appointment_date,
          appointment_time,
          status,
          priority,
          notes,
          duration_minutes,
          created_at
        `)
        .eq('counselor_id', counselorId)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true })
        .limit(50)

      if (error) {
        console.error('Appointments loading error:', error)
        if (error.code === '42P01') {
          setAppointmentError('Appointments table not found. Please run database setup.')
        } else {
          setAppointmentError(`Failed to load appointments: ${error.message}`)
        }
        return
      }

      // Process appointments with safe student names
      const processedAppointments: RecentAppointment[] = (data || []).map(apt => ({
        ...apt,
        student_name: `Student ${apt.student_id?.slice(-4) || 'Unknown'}`,
        duration_minutes: apt.duration_minutes || 50,
        priority: apt.priority || 'normal',
        student_email: '',
        student_avatar: ''
      }))

      setAppointments(processedAppointments)

    } catch (err: any) {
      console.error('Error loading appointments:', err)
      setAppointmentError(`Failed to load appointments: ${err.message}`)
    } finally {
      setAppointmentsLoading(false)
    }
  }

  // Enhanced mock chat system with more realistic data
  const loadChatRoomsWithMockData = async (counselorId: string) => {
    try {
      setChatError(null)
      
      console.log('🎭 Loading enhanced mock chat rooms for demonstration')
      
      // Create comprehensive mock chat rooms
      const mockRooms: ChatRoom[] = [
        {
          id: `mock-room-${counselorId}-1`,
          appointment_id: 'apt-demo-001',
          student_id: 'student-demo-001',
          counselor_id: counselorId,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          student_name: 'Alex Johnson',
          student_avatar: '',
          last_message: 'Hello Dr., I would like to discuss my anxiety about upcoming exams. Can we schedule a session?',
          last_message_time: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
          unread_count: 2
        },
        {
          id: `mock-room-${counselorId}-2`,
          appointment_id: 'apt-demo-002',
          student_id: 'student-demo-002',
          counselor_id: counselorId,
          is_active: true,
          created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          updated_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          student_name: 'Sarah Chen',
          student_avatar: '',
          last_message: 'Thank you for yesterday\'s session. I\'m feeling much better about handling stress.',
          last_message_time: new Date(Date.now() - 3600000).toISOString(),
          unread_count: 0
        },
        {
          id: `mock-room-${counselorId}-3`,
          appointment_id: 'apt-demo-003',
          student_id: 'student-demo-003',
          counselor_id: counselorId,
          is_active: true,
          created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          updated_at: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
          student_name: 'Michael Rodriguez',
          student_avatar: '',
          last_message: 'Could we discuss coping strategies for social anxiety in our next meeting?',
          last_message_time: new Date(Date.now() - 7200000).toISOString(),
          unread_count: 1
        }
      ]

      setChatRooms(mockRooms)
      setStats(prev => ({ 
        ...prev, 
        activeChats: mockRooms.length 
      }))
      
      console.log('✅ Enhanced mock chat rooms loaded successfully:', mockRooms.length)

    } catch (err: any) {
      console.error('Error loading mock chat rooms:', err)
      setChatError('Demo chat system temporarily unavailable')
    }
  }

  // Mock chat messages loading
  const loadChatMessages = async (roomId: string) => {
    try {
      // Create mock messages for demonstration
      const mockMessages: ChatMessage[] = [
        {
          id: 'msg-1',
          room_id: roomId,
          sender_id: 'mock-student-1',
          message: 'Hello doctor, I hope you are doing well',
          message_type: 'text',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          is_read: true
        },
        {
          id: 'msg-2',
          room_id: roomId,
          sender_id: user?.id || 'counselor',
          message: 'Hello! Thank you for reaching out. How can I help you today?',
          message_type: 'text',
          created_at: new Date(Date.now() - 3500000).toISOString(),
          is_read: true
        },
        {
          id: 'msg-3',
          room_id: roomId,
          sender_id: 'mock-student-1',
          message: 'I have been feeling quite anxious lately, especially about my upcoming exams. Could we discuss some coping strategies?',
          message_type: 'text',
          created_at: new Date(Date.now() - 3000000).toISOString(),
          is_read: true
        }
      ]

      setMessages(mockMessages)
      scrollToBottom()
      
    } catch (err: any) {
      console.error('Error loading messages:', err)
    }
  }

  // Mock send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChatRoom || sendingMessage) return

    const messageText = newMessage.trim()
    setNewMessage('')
    setSendingMessage(true)

    try {
      // Create mock message
      const mockMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        room_id: selectedChatRoom.id,
        sender_id: user?.id || 'counselor',
        message: messageText,
        message_type: 'text',
        created_at: new Date().toISOString(),
        is_read: false
      }

      // Add message to local state
      setMessages(prev => [...prev, mockMessage])
      scrollToBottom()

      // Update room's last message
      setChatRooms(prev => prev.map(room => 
        room.id === selectedChatRoom.id 
          ? { ...room, last_message: messageText, last_message_time: new Date().toISOString() }
          : room
      ))

      console.log('✅ Mock message sent successfully')

    } catch (error: any) {
      console.error('Error sending message:', error)
      setNewMessage(messageText) // Restore message
    } finally {
      setSendingMessage(false)
    }
  }

  // Create chat room for appointment (mock version)
  const createChatRoom = async (appointmentId: string, studentId: string) => {
    try {
      // Create mock chat room
      const mockRoom: ChatRoom = {
        id: `room-${Date.now()}`,
        appointment_id: appointmentId,
        student_id: studentId,
        counselor_id: counselor?.id || '',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        student_name: `Student ${studentId.slice(-4)}`,
        student_avatar: '',
        last_message: 'Chat room created for appointment',
        last_message_time: new Date().toISOString(),
        unread_count: 0
      }

      setChatRooms(prev => [...prev, mockRoom])
      setStats(prev => ({ ...prev, activeChats: prev.activeChats + 1 }))
      
      alert('✅ Chat room created successfully! (Demo mode)')

    } catch (error: any) {
      console.error('Error creating chat room:', error)
      alert('❌ Failed to create chat room')
    }
  }

  // Update appointment status
  const updateAppointmentStatus = async (appointmentId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId)

      if (error) throw error

      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId ? { ...apt, status } : apt
        )
      )
      
      alert(`✅ Appointment ${status.replace('_', ' ')} successfully`)
    } catch (err: any) {
      console.error('Error updating appointment:', err)
      alert(`❌ Failed to update appointment status: ${err.message}`)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in_progress': return 'bg-green-100 text-green-800 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200'
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatTime = (timeString: string) => {
    try {
      return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    } catch {
      return timeString
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 1) {
      return 'Just now'
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  // Render overview
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.todayAppointments}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingAppointments} pending, {stats.completedToday} completed
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.activeStudents}
            </div>
            <p className="text-xs text-muted-foreground">Unique students served</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
            <MessageCircle className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {stats.activeChats}
            </div>
            <p className="text-xs text-muted-foreground">Live conversations</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              ${stats.monthlyEarnings.toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground">This month's revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Today's Schedule ({todaysAppointments.length})
            </CardTitle>
            <Button variant="outline" size="sm" onClick={() => setCurrentTab('appointments')}>
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {todaysAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No appointments scheduled for today</p>
              <p className="text-sm mt-2 text-gray-400">Take some time to review your upcoming schedule</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todaysAppointments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white">
                        {appointment.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{appointment.student_name}</p>
                      <p className="text-sm text-gray-600">
                        {formatTime(appointment.appointment_time)} • {appointment.session_type} • {appointment.duration_minutes}min
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={`text-xs ${getStatusColor(appointment.status)}`}>
                      {appointment.status.replace('_', ' ')}
                    </Badge>
                    {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => createChatRoom(appointment.id, appointment.student_id)}
                        >
                          Start Chat
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateAppointmentStatus(appointment.id, 'in_progress')}
                        >
                          Start Session
                        </Button>
                      </div>
                    )}
                    {appointment.status === 'in_progress' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Appointments Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest appointments and sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {appointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent appointments</p>
              <p className="text-sm mt-2 text-gray-400">Your appointment history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-r from-teal-400 to-blue-500 text-white text-sm">
                        {appointment.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{appointment.student_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {appointment.session_type}
                    </Badge>
                    <Badge className={`text-xs ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  // FIXED: Messages tab with corrected HTML structure
  const renderMessages = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Messages</h2>
          <p className="text-muted-foreground">Chat with your students (Demo Mode)</p>
        </div>
        <div className="flex space-x-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            Demo Mode
          </Badge>
          <Button 
            onClick={() => counselor && loadChatRoomsWithMockData(counselor.id)}
            variant="outline"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Chat Rooms List */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Chats ({filteredChatRooms.length})
              </CardTitle>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-320px)]">
              {filteredChatRooms.map((room) => (
                <div
                  key={room.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedChatRoom?.id === room.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                  onClick={() => {
                    setSelectedChatRoom(room)
                    loadChatMessages(room.id)
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-gradient-to-r from-green-400 to-blue-500 text-white">
                        {room.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium truncate">{room.student_name}</p>
                        <p className="text-xs text-gray-500">
                          {formatMessageTime(room.last_message_time || room.updated_at)}
                        </p>
                      </div>
                      
                      <p className="text-sm text-gray-600 truncate mt-1">
                        {room.last_message || 'No messages yet'}
                      </p>
                      
                      <div className="flex items-center mt-2 space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {room.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        {room.unread_count > 0 && (
                          <Badge className="text-xs bg-blue-500 text-white">
                            {room.unread_count}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredChatRooms.length === 0 && (
                <div className="p-8 text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">
                    {searchQuery ? 'No conversations found' : 'No active chats'}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Start a chat from an appointment to begin
                  </p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Interface */}
        <Card className="lg:col-span-2">
          {selectedChatRoom ? (
            <div className="h-full flex flex-col">
              {/* FIXED: Chat Header with proper HTML structure */}
              <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-gradient-to-r from-green-400 to-blue-500 text-white">
                        {selectedChatRoom.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <h3 className="font-semibold text-lg">{selectedChatRoom.student_name}</h3>
                      {/* FIXED: Changed <p> to <div> to prevent hydration error */}
                      <div className="text-sm text-gray-600 flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        Active Session • Demo Mode
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" disabled>
                      <Video className="h-4 w-4 mr-1" />
                      Video
                    </Button>
                    <Button size="sm" variant="outline" disabled>
                      <Phone className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* Messages Area */}
              <CardContent className="flex-1 p-0 bg-gradient-to-b from-gray-50/30 to-white/30">
                <ScrollArea className="h-[calc(100vh-400px)] p-4">
                  <div className="space-y-4">
                    {messages.map((message, index) => {
                      const isOwn = message.sender_id === user?.id
                      
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className="flex items-start space-x-2 max-w-[70%]">
                            {!isOwn && (
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-gray-300 text-gray-700 text-xs">
                                  S
                                </AvatarFallback>
                              </Avatar>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2 ${
                                message.message_type === 'system'
                                  ? 'bg-gray-100 text-center text-sm text-gray-600 mx-auto'
                                  : isOwn
                                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                  : 'bg-white border shadow-sm text-gray-900'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                              <p className={`text-xs mt-1 ${
                                isOwn ? 'text-blue-100' : 'text-gray-500'
                              }`}>
                                {formatMessageTime(message.created_at)}
                              </p>
                            </div>
                            {isOwn && (
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-blue-500 text-white text-xs">
                                  {counselor?.full_name.split(' ').map(n => n[0]).join('') || 'C'}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        </div>
                      )
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex items-end space-x-2">
                  <div className="flex-1 relative">
                    <Textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          sendMessage()
                        }
                      }}
                      disabled={sendingMessage}
                      rows={1}
                      className="resize-none min-h-[40px] max-h-32 pr-12"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 bottom-2"
                      disabled
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <Button 
                    onClick={sendMessage} 
                    disabled={sendingMessage || !newMessage.trim()}
                    className="shrink-0"
                    size="sm"
                  >
                    {sendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  💡 This is a demo chat system. Real messages will be stored in the database.
                </p>
              </div>
            </div>
          ) : (
            <CardContent className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold mb-2 text-gray-600">
                  Select a Conversation
                </h3>
                <p className="text-gray-500 mb-4">
                  Choose a student from the left to start messaging
                </p>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  Demo chat system active
                </Badge>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )

  // Appointments tab
  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">All Appointments</h2>
          <p className="text-muted-foreground">Manage your appointments and sessions ({appointments.length} total)</p>
        </div>
        <Button onClick={() => counselor && loadAppointments(counselor.id)} variant="outline" disabled={appointmentsLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${appointmentsLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {appointmentError && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-800">
            {appointmentError}
          </AlertDescription>
        </Alert>
      )}

      {appointmentsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="ml-2">Loading appointments...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Card key={appointment.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-gradient-to-r from-purple-400 to-pink-500 text-white">
                        {appointment.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">{appointment.student_name}</h3>
                      <p className="text-sm text-gray-600">Student ID: {appointment.student_id.slice(-8)}</p>
                      <p className="text-sm text-gray-600">
                        📅 {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-medium capitalize">{appointment.session_type.replace('_', ' ')}</p>
                      <p className="text-sm text-gray-600">⏱️ {appointment.duration_minutes} minutes</p>
                      {appointment.priority && appointment.priority !== 'normal' && (
                        <Badge variant="outline" className="mt-1">
                          {appointment.priority} priority
                        </Badge>
                      )}
                    </div>
                    <Badge className={`text-xs ${getStatusColor(appointment.status)}`}>
                      {appointment.status.replace('_', ' ')}
                    </Badge>
                    <div className="flex flex-col space-y-1">
                      {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => createChatRoom(appointment.id, appointment.student_id)}
                          >
                            💬 Start Chat
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateAppointmentStatus(appointment.id, 'in_progress')}
                          >
                            ▶️ Start Session
                          </Button>
                        </>
                      )}
                      {appointment.status === 'in_progress' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                        >
                          ✅ Complete
                        </Button>
                      )}
                      {appointment.status === 'completed' && (
                        <Badge variant="secondary" className="text-center">
                          Session Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                {appointment.notes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border-l-4 border-l-blue-300">
                    <p className="text-sm text-gray-700">
                      <strong>Notes:</strong> {appointment.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          
          {appointments.length === 0 && !appointmentsLoading && (
            <Card>
              <CardContent className="p-12 text-center">
                <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold mb-2 text-gray-600">No Appointments Yet</h3>
                <p className="text-gray-500 mb-4">
                  You don't have any appointments scheduled yet. Students can book appointments with you through the booking system.
                </p>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  Ready for new bookings
                </Badge>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading counselor dashboard...</p>
            <p className="text-sm text-gray-500 mt-2">Please wait while we set up your workspace</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <Alert className="max-w-md border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-800">
            <strong>Dashboard Error:</strong> {error}
            <Button 
              variant="link" 
              className="p-0 h-auto ml-2 text-red-600"
              onClick={() => window.location.reload()}
            >
              Refresh Page
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // No counselor profile
  if (!counselor) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <Alert className="max-w-md border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-orange-800">
            <strong>Access Restricted:</strong> You don't have access to the counselor dashboard. Please contact your administrator.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar 
        isMobileOpen={isMobileSidebarOpen} 
        onMobileClose={() => setIsMobileSidebarOpen(false)} 
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} 
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={counselor.avatar_url} />
                  <AvatarFallback className="bg-gradient-to-r from-teal-500 to-blue-500 text-white">
                    {counselor.full_name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Welcome, {counselor.full_name}
                  </h1>
                  <p className="text-muted-foreground">{counselor.professional_title}</p>
                  <div className="flex items-center mt-1 space-x-4">
                    <Badge className={`${counselor.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {counselor.is_available ? '🟢 Available' : '🔴 Unavailable'}
                    </Badge>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="ml-1 text-sm">5.0 Rating</span>
                    </div>
                    <div className="flex items-center">
                      <Award className="h-4 w-4 text-purple-500" />
                      <span className="ml-1 text-sm">{counselor.experience_years}+ years</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Overview</span>
                </TabsTrigger>
                <TabsTrigger value="appointments" className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Appointments</span>
                  {stats.pendingAppointments > 0 && (
                    <Badge className="ml-2 bg-blue-500 text-white text-xs px-2 py-1">
                      {stats.pendingAppointments}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="messages" className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4" />
                  <span>Messages</span>
                  {stats.activeChats > 0 && (
                    <Badge className="ml-2 bg-green-500 text-white text-xs px-2 py-1">
                      {stats.activeChats}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                {renderOverview()}
              </TabsContent>

              <TabsContent value="appointments">
                {renderAppointments()}
              </TabsContent>

              <TabsContent value="messages">
                {renderMessages()}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
