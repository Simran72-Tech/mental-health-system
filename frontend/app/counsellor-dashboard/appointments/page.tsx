// "use client"

// import { useState, useEffect } from "react"
// import { supabase } from "@/lib/supabaseClient"
// import { Sidebar } from "@/components/counsellorsidebar"
// import { Header } from "@/components/counsellorheader"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
// import { Alert, AlertDescription } from "@/components/ui/alert"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { 
//   Calendar,
//   Clock,
//   Users,
//   Search,
//   Filter,
//   RefreshCw,
//   AlertTriangle,
//   CheckCircle,
//   XCircle,
//   Loader2,
//   MessageSquare,
//   Video,
//   Phone,
//   MoreHorizontal,
//   Edit,
//   Trash2,
//   Eye
// } from "lucide-react"
// import { useToast } from "@/components/ui/use-toast"
// import { cn } from "@/lib/utils"

// interface Appointment {
//   id: string
//   student_id: string
//   counselor_id: string
//   session_type: string
//   appointment_date: string
//   appointment_time: string
//   duration_minutes: number
//   status: string
//   notes?: string
//   priority: string
//   appointment_type: string
//   created_at: string
//   updated_at: string
//   student_name: string
//   student_email: string
//   student_avatar?: string
// }

// interface CounselorProfile {
//   id: string
//   user_id: string
//   full_name: string
//   professional_title: string
// }

// export default function AppointmentsPage() {
//   const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
//   const [loading, setLoading] = useState(true)
//   const [counselor, setCounselor] = useState<CounselorProfile | null>(null)
//   const [user, setUser] = useState<any>(null)
//   const [appointments, setAppointments] = useState<Appointment[]>([])
//   const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([])
//   const [searchQuery, setSearchQuery] = useState('')
//   const [statusFilter, setStatusFilter] = useState('all')
//   const [dateFilter, setDateFilter] = useState('all')
//   const [error, setError] = useState<string | null>(null)
  
//   const { toast } = useToast()

//   // Initialize user and counselor
//   useEffect(() => {
//     const initializeUser = async () => {
//       try {
//         const { data: { user } } = await supabase.auth.getUser()
//         if (!user) {
//           setError("Please log in to access appointments")
//           setLoading(false)
//           return
//         }
//         setUser(user)
        
//         // Get counselor profile
//         const { data: counselorData, error: counselorError } = await supabase
//           .from('counselors')
//           .select('*')
//           .eq('user_id', user.id)
//           .single()

//         if (counselorError || !counselorData) {
//           setError("You don't have access to the counselor dashboard")
//           setLoading(false)
//           return
//         }

//         setCounselor(counselorData)
//         await fetchAppointments(counselorData.id)
//       } catch (err: any) {
//         console.error('Initialization error:', err)
//         setError("Failed to initialize. Please refresh the page.")
//       } finally {
//         setLoading(false)
//       }
//     }

//     initializeUser()
//   }, [])

//   // Fetch appointments with error handling
//   const fetchAppointments = async (counselorId: string) => {
//     try {
//       setError(null)
//       console.log('Fetching appointments for counselor:', counselorId)

//       // First check if appointments table exists
//       const { data, error } = await supabase
//         .from('appointments')
//         .select(`
//           *
//         `)
//         .eq('counselor_id', counselorId)
//         .order('appointment_date', { ascending: false })
//         .order('appointment_time', { ascending: true })

//       if (error) {
//         console.error('Error fetching appointments:', error)
        
//         if (error.code === '42P01') {
//           setError('Appointments table not found. Please run the database setup first.')
//         } else if (error.code === 'PGRST116') {
//           setError('No appointments found for this counselor.')
//         } else {
//           setError(`Database error: ${error.message}`)
//         }
//         return
//       }

//       console.log('Appointments fetched successfully:', data?.length || 0)

//       // Process appointments with student info
//       const processedAppointments = await Promise.all(
//         (data || []).map(async (apt) => {
//           // Try to get student info
//           let studentName = `Student ${apt.student_id?.slice(-4) || 'Unknown'}`
//           let studentEmail = ''
//           let studentAvatar = ''

//           try {
//             const { data: userData } = await supabase.auth.admin.getUserById(apt.student_id)
//             if (userData?.user) {
//               studentName = userData.user.user_metadata?.full_name || 
//                            userData.user.email?.split('@')[0] || 
//                            studentName
//               studentEmail = userData.user.email || ''
//               studentAvatar = userData.user.user_metadata?.avatar_url || ''
//             }
//           } catch (userError) {
//             console.log('Could not fetch student info for:', apt.student_id)
//           }

//           return {
//             ...apt,
//             student_name: studentName,
//             student_email: studentEmail,
//             student_avatar: studentAvatar
//           }
//         })
//       )

//       setAppointments(processedAppointments)
//       setFilteredAppointments(processedAppointments)

//     } catch (err: any) {
//       console.error('Error in fetchAppointments:', err)
//       setError('Failed to load appointments. Please try again.')
//       toast({
//         title: "Error",
//         description: "Failed to load appointments",
//         variant: "destructive",
//       })
//     }
//   }

//   // Filter appointments
//   useEffect(() => {
//     let filtered = appointments

//     // Search filter
//     if (searchQuery) {
//       filtered = filtered.filter(apt => 
//         apt.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         apt.session_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         apt.status.toLowerCase().includes(searchQuery.toLowerCase())
//       )
//     }

//     // Status filter
//     if (statusFilter !== 'all') {
//       filtered = filtered.filter(apt => apt.status === statusFilter)
//     }

//     // Date filter
//     const today = new Date().toISOString().split('T')[0]
//     const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
//     const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

//     if (dateFilter === 'today') {
//       filtered = filtered.filter(apt => apt.appointment_date === today)
//     } else if (dateFilter === 'tomorrow') {
//       filtered = filtered.filter(apt => apt.appointment_date === tomorrow)
//     } else if (dateFilter === 'week') {
//       filtered = filtered.filter(apt => apt.appointment_date <= weekFromNow)
//     } else if (dateFilter === 'past') {
//       filtered = filtered.filter(apt => apt.appointment_date < today)
//     }

//     setFilteredAppointments(filtered)
//   }, [appointments, searchQuery, statusFilter, dateFilter])

//   // Update appointment status
//   const updateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
//     try {
//       const { error } = await supabase
//         .from('appointments')
//         .update({ 
//           status: newStatus,
//           updated_at: new Date().toISOString()
//         })
//         .eq('id', appointmentId)

//       if (error) throw error

//       // Update local state
//       setAppointments(prev => 
//         prev.map(apt => 
//           apt.id === appointmentId 
//             ? { ...apt, status: newStatus, updated_at: new Date().toISOString() }
//             : apt
//         )
//       )

//       toast({
//         title: "Success",
//         description: `Appointment ${newStatus.replace('_', ' ')} successfully`,
//       })
//     } catch (err: any) {
//       console.error('Error updating appointment:', err)
//       toast({
//         title: "Error",
//         description: "Failed to update appointment status",
//         variant: "destructive",
//       })
//     }
//   }

//   // Create chat room for appointment
//   const createChatRoom = async (appointmentId: string, studentId: string) => {
//     try {
//       const { data, error } = await supabase
//         .from('chat_rooms')
//         .insert({
//           appointment_id: appointmentId,
//           student_id: studentId,
//           counselor_id: counselor?.id,
//           is_active: true
//         })
//         .select()
//         .single()

//       if (error) {
//         if (error.code === '42P01') {
//           toast({
//             title: "Chat System Not Ready",
//             description: "Please run the database setup to enable chat functionality.",
//             variant: "destructive",
//           })
//         } else {
//           throw error
//         }
//         return
//       }

//       // Send welcome message
//       await supabase
//         .from('chat_messages')
//         .insert({
//           room_id: data.id,
//           sender_id: user.id,
//           message: `Hello! I'm ready to start our counseling session. How are you feeling today?`,
//           message_type: 'text'
//         })

//       toast({
//         title: "Success",
//         description: "Chat room created successfully",
//       })

//       // Redirect to messages tab
//       window.location.href = '/counsellor-dashboard?tab=messages'

//     } catch (error: any) {
//       console.error('Error creating chat room:', error)
//       toast({
//         title: "Error",
//         description: "Failed to create chat room",
//         variant: "destructive",
//       })
//     }
//   }

//   // Helper functions
//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'confirmed': return 'bg-blue-100 text-blue-800'
//       case 'in_progress': return 'bg-green-100 text-green-800'
//       case 'completed': return 'bg-gray-100 text-gray-800'
//       case 'cancelled': return 'bg-red-100 text-red-800'
//       case 'pending': return 'bg-yellow-100 text-yellow-800'
//       case 'rescheduled': return 'bg-purple-100 text-purple-800'
//       default: return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const getPriorityColor = (priority: string) => {
//     switch (priority) {
//       case 'urgent': return 'bg-red-500'
//       case 'high': return 'bg-orange-500'
//       case 'normal': return 'bg-blue-500'
//       case 'low': return 'bg-gray-500'
//       default: return 'bg-gray-500'
//     }
//   }

//   const formatTime = (timeString: string) => {
//     try {
//       return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true
//       })
//     } catch {
//       return timeString
//     }
//   }

//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString('en-US', {
//       weekday: 'short',
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     })
//   }

//   const getStatusStats = () => {
//     const stats = {
//       pending: appointments.filter(apt => apt.status === 'pending').length,
//       confirmed: appointments.filter(apt => apt.status === 'confirmed').length,
//       in_progress: appointments.filter(apt => apt.status === 'in_progress').length,
//       completed: appointments.filter(apt => apt.status === 'completed').length,
//       cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
//     }
//     return stats
//   }

//   const stats = getStatusStats()

//   if (loading) {
//     return (
//       <div className="flex h-screen bg-background">
//         <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
//         <div className="flex-1 flex flex-col overflow-hidden">
//           <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
//           <main className="flex-1 flex items-center justify-center">
//             <div className="text-center">
//               <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
//               <p className="text-gray-600">Loading appointments...</p>
//             </div>
//           </main>
//         </div>
//       </div>
//     )
//   }

//   if (error && !counselor) {
//     return (
//       <div className="flex h-screen bg-background">
//         <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
//         <div className="flex-1 flex flex-col overflow-hidden">
//           <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
//           <main className="flex-1 flex items-center justify-center">
//             <Alert className="max-w-md border-red-200 bg-red-50">
//               <AlertTriangle className="h-4 w-4" />
//               <AlertDescription className="text-red-800">
//                 {error}
//               </AlertDescription>
//             </Alert>
//           </main>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="flex h-screen bg-background">
//       <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
//       <div className="flex-1 flex flex-col overflow-hidden">
//         <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
//         <main className="flex-1 overflow-y-auto p-4 sm:p-6">
//           <div className="space-y-6">
//             {/* Header */}
//             <div className="flex items-center justify-between">
//               <div>
//                 <h1 className="text-3xl font-bold">Appointments</h1>
//                 <p className="text-muted-foreground">Manage your counseling sessions</p>
//               </div>
//               <div className="flex space-x-2">
//                 <Button
//                   onClick={() => counselor && fetchAppointments(counselor.id)}
//                   variant="outline"
//                 >
//                   <RefreshCw className="h-4 w-4 mr-2" />
//                   Refresh
//                 </Button>
//               </div>
//             </div>

//             {/* Error Alert */}
//             {error && (
//               <Alert className="border-orange-200 bg-orange-50">
//                 <AlertTriangle className="h-4 w-4" />
//                 <AlertDescription className="text-orange-800">
//                   {error}
//                   <Button 
//                     variant="link" 
//                     className="p-0 h-auto ml-2 text-orange-600"
//                     onClick={() => counselor && fetchAppointments(counselor.id)}
//                   >
//                     Retry
//                   </Button>
//                 </AlertDescription>
//               </Alert>
//             )}

//             {/* Stats Cards */}
//             <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
//               <Card>
//                 <CardContent className="p-4">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
//                     <div>
//                       <p className="text-sm text-gray-600">Pending</p>
//                       <p className="text-xl font-bold">{stats.pending}</p>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardContent className="p-4">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
//                     <div>
//                       <p className="text-sm text-gray-600">Confirmed</p>
//                       <p className="text-xl font-bold">{stats.confirmed}</p>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardContent className="p-4">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-2 h-2 bg-green-500 rounded-full"></div>
//                     <div>
//                       <p className="text-sm text-gray-600">In Progress</p>
//                       <p className="text-xl font-bold">{stats.in_progress}</p>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardContent className="p-4">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
//                     <div>
//                       <p className="text-sm text-gray-600">Completed</p>
//                       <p className="text-xl font-bold">{stats.completed}</p>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardContent className="p-4">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-2 h-2 bg-red-500 rounded-full"></div>
//                     <div>
//                       <p className="text-sm text-gray-600">Cancelled</p>
//                       <p className="text-xl font-bold">{stats.cancelled}</p>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Filters */}
//             <div className="flex flex-col sm:flex-row gap-4">
//               <div className="flex-1">
//                 <div className="relative">
//                   <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
//                   <Input
//                     placeholder="Search appointments..."
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                     className="pl-10"
//                   />
//                 </div>
//               </div>
              
//               <select
//                 value={statusFilter}
//                 onChange={(e) => setStatusFilter(e.target.value)}
//                 className="px-3 py-2 border rounded-md"
//               >
//                 <option value="all">All Status</option>
//                 <option value="pending">Pending</option>
//                 <option value="confirmed">Confirmed</option>
//                 <option value="in_progress">In Progress</option>
//                 <option value="completed">Completed</option>
//                 <option value="cancelled">Cancelled</option>
//               </select>

//               <select
//                 value={dateFilter}
//                 onChange={(e) => setDateFilter(e.target.value)}
//                 className="px-3 py-2 border rounded-md"
//               >
//                 <option value="all">All Dates</option>
//                 <option value="today">Today</option>
//                 <option value="tomorrow">Tomorrow</option>
//                 <option value="week">This Week</option>
//                 <option value="past">Past</option>
//               </select>
//             </div>

//             {/* Appointments List */}
//             <div className="space-y-4">
//               {filteredAppointments.map((appointment) => (
//                 <Card key={appointment.id} className="hover:shadow-md transition-shadow">
//                   <CardContent className="p-6">
//                     <div className="flex items-start justify-between">
//                       <div className="flex items-start space-x-4">
//                         <div className={`w-1 h-16 ${getPriorityColor(appointment.priority)} rounded-full`}></div>
                        
//                         <Avatar className="h-12 w-12">
//                           <AvatarImage src={appointment.student_avatar} />
//                           <AvatarFallback>
//                             {appointment.student_name.split(' ').map(n => n[0]).join('')}
//                           </AvatarFallback>
//                         </Avatar>

//                         <div className="flex-1">
//                           <div className="flex items-center space-x-2 mb-1">
//                             <h3 className="font-semibold text-lg">{appointment.student_name}</h3>
//                             <Badge className={cn("text-xs", getStatusColor(appointment.status))}>
//                               {appointment.status.replace('_', ' ')}
//                             </Badge>
//                             {appointment.priority !== 'normal' && (
//                               <Badge variant="outline" className="text-xs">
//                                 {appointment.priority}
//                               </Badge>
//                             )}
//                           </div>
                          
//                           <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
//                             <div className="flex items-center">
//                               <Calendar className="h-4 w-4 mr-1" />
//                               {formatDate(appointment.appointment_date)}
//                             </div>
//                             <div className="flex items-center">
//                               <Clock className="h-4 w-4 mr-1" />
//                               {formatTime(appointment.appointment_time)}
//                             </div>
//                             <div className="flex items-center">
//                               <Users className="h-4 w-4 mr-1" />
//                               {appointment.session_type}
//                             </div>
//                             <span>{appointment.duration_minutes} min</span>
//                           </div>

//                           {appointment.notes && (
//                             <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded mt-2">
//                               {appointment.notes}
//                             </p>
//                           )}
//                         </div>
//                       </div>

//                       <div className="flex flex-col space-y-2">
//                         {appointment.status === 'pending' && (
//                           <div className="flex space-x-2">
//                             <Button
//                               size="sm"
//                               onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
//                             >
//                               <CheckCircle className="h-4 w-4 mr-1" />
//                               Confirm
//                             </Button>
//                             <Button
//                               size="sm"
//                               variant="destructive"
//                               onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
//                             >
//                               <XCircle className="h-4 w-4 mr-1" />
//                               Cancel
//                             </Button>
//                           </div>
//                         )}

//                         {appointment.status === 'confirmed' && (
//                           <div className="flex space-x-2">
//                             <Button
//                               size="sm"
//                               onClick={() => createChatRoom(appointment.id, appointment.student_id)}
//                             >
//                               <MessageSquare className="h-4 w-4 mr-1" />
//                               Start Chat
//                             </Button>
//                             <Button
//                               size="sm"
//                               variant="outline"
//                               onClick={() => updateAppointmentStatus(appointment.id, 'in_progress')}
//                             >
//                               Start Session
//                             </Button>
//                           </div>
//                         )}

//                         {appointment.status === 'in_progress' && (
//                           <div className="flex space-x-2">
//                             <Button
//                               size="sm"
//                               variant="outline"
//                               onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
//                             >
//                               Complete
//                             </Button>
//                             <Button size="sm" variant="ghost">
//                               <Video className="h-4 w-4 mr-1" />
//                               Video Call
//                             </Button>
//                           </div>
//                         )}

//                         {appointment.status === 'completed' && (
//                           <div className="flex space-x-2">
//                             <Button size="sm" variant="ghost">
//                               <Eye className="h-4 w-4 mr-1" />
//                               View Notes
//                             </Button>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}

//               {filteredAppointments.length === 0 && !loading && (
//                 <Card>
//                   <CardContent className="p-12 text-center">
//                     <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
//                     <h3 className="text-xl font-semibold mb-2 text-gray-600">
//                       {appointments.length === 0 ? 'No Appointments Yet' : 'No Matching Appointments'}
//                     </h3>
//                     <p className="text-gray-500">
//                       {appointments.length === 0 
//                         ? 'Appointments will appear here when students book sessions with you.'
//                         : 'Try adjusting your search or filter criteria.'
//                       }
//                     </p>
//                   </CardContent>
//                 </Card>
//               )}
//             </div>
//           </div>
//         </main>
//       </div>
//     </div>
//   )
// }


"use client"

import { useState, useEffect, useRef } from "react"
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
  Calendar,
  Clock,
  MessageSquare,
  Send,
  Video,
  Phone,
  MessageCircle,
  Star,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Search,
  MoreHorizontal,
  UserPlus
} from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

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
}

interface Appointment {
  id: string
  student_id: string
  counselor_id: string
  session_type: string
  appointment_date: string
  appointment_time: string
  duration_minutes: number
  status: string
  notes?: string
  priority: string
  created_at: string
  student_name: string
  student_email: string
}

interface ChatRoom {
  id: string
  appointment_id: string
  student_id: string
  counselor_id: string
  is_active: boolean
  created_at: string
  student_name: string
  last_message?: string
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

export default function DashboardPage() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentTab, setCurrentTab] = useState("overview")
  const [counselor, setCounselor] = useState<CounselorProfile | null>(null)
  const [user, setUser] = useState<any>(null)
  
  // Data states
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([])
  const [selectedChatRoom, setSelectedChatRoom] = useState<ChatRoom | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  
  // Error states
  const [setupError, setSetupError] = useState<string | null>(null)
  const [appointmentsError, setAppointmentsError] = useState<string | null>(null)
  const [chatError, setChatError] = useState<string | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Initialize
  useEffect(() => {
    initializeDashboard()
  }, [])

  const initializeDashboard = async () => {
    try {
      setLoading(true)
      setSetupError(null)

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setSetupError("Please log in to access the counselor dashboard")
        return
      }
      setUser(user)

      // Get or create counselor profile
      let { data: counselorData, error: counselorError } = await supabase
        .from('counselors')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (counselorError) {
        if (counselorError.code === 'PGRST116') {
          // No counselor profile found, create one
          const { data: newCounselor, error: createError } = await supabase
            .from('counselors')
            .insert({
              user_id: user.id,
              full_name: user.user_metadata?.full_name || `Dr. ${user.email?.split('@')[0]}` || 'Dr. Counselor',
              professional_title: 'Licensed Mental Health Counselor'
            })
            .select()
            .single()

          if (createError) {
            if (createError.code === '42501') {
              console.warn('Counselor profile insert blocked by RLS policy; using local fallback profile.', {
                code: createError.code,
                message: createError.message,
              })
              counselorData = {
                id: user.id,
                user_id: user.id,
                full_name: user.user_metadata?.full_name || (user.email ? `Dr. ${user.email.split('@')[0]}` : 'Dr. Counselor'),
                professional_title: 'Licensed Mental Health Counselor',
                specializations: ['General Counseling', 'Student Support'],
                bio: 'Dedicated counselor helping students achieve mental wellness.',
                experience_years: 5,
                hourly_rate: 75,
                is_available: true,
              }
            } else if (createError.code === '42P01') {
              setSetupError('Database not set up. Please run the database setup SQL first.')
              return
            } else {
              setSetupError(`Failed to create counselor profile: ${createError.message}`)
              return
            }
          } else {
            counselorData = newCounselor
          }
        } else if (counselorError.code === '42P01') {
          setSetupError('Database not set up. Please run the database setup SQL first.')
          return
        } else {
          setSetupError(`Database error: ${counselorError.message}`)
          return
        }
      }

      setCounselor(counselorData)

      // Load data
      await Promise.all([
        loadAppointments(counselorData.id),
        loadChatRooms(counselorData.id)
      ])

    } catch (err: any) {
      console.error('Dashboard initialization error:', err)
      setSetupError("Failed to initialize dashboard. Please refresh and try again.")
    } finally {
      setLoading(false)
    }
  }

  const loadAppointments = async (counselorId: string) => {
    try {
      setAppointmentsError(null)
      
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('counselor_id', counselorId)
        .order('appointment_date', { ascending: false })

      if (error) {
        if (error.code === '42P01') {
          setAppointmentsError('Appointments table not found. Run database setup.')
        } else {
          setAppointmentsError(`Failed to load appointments: ${error.message}`)
        }
        return
      }

      // Process appointments with basic student info
      const processedAppointments = (data || []).map(apt => ({
        ...apt,
        student_name: `Student ${apt.student_id?.slice(-4) || 'Unknown'}`,
        student_email: `student${apt.student_id?.slice(-4) || ''}@example.com`
      }))

      setAppointments(processedAppointments)
    } catch (err: any) {
      console.error('Error loading appointments:', err)
      setAppointmentsError('Failed to load appointments')
    }
  }

  const loadChatRooms = async (counselorId: string) => {
    try {
      setChatError(null)
      
      const { data, error } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('counselor_id', counselorId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) {
        if (error.code === '42P01') {
          setChatError('Chat tables not found. Run database setup.')
        } else {
          setChatError(`Failed to load chat rooms: ${error.message}`)
        }
        return
      }

      // Process chat rooms
      const processedRooms = (data || []).map(room => ({
        ...room,
        student_name: `Student ${room.student_id?.slice(-4) || 'Unknown'}`,
        last_message: 'Click to start conversation',
        unread_count: 0
      }))

      setChatRooms(processedRooms)
    } catch (err: any) {
      console.error('Error loading chat rooms:', err)
      setChatError('Failed to load chat rooms')
    }
  }

  const loadChatMessages = async (roomId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true })

      if (error) {
        toast({
          title: "Error",
          description: "Failed to load messages",
          variant: "destructive",
        })
        return
      }

      setMessages(data || [])
      scrollToBottom()
    } catch (err: any) {
      console.error('Error loading messages:', err)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChatRoom || !user || sendingMessage) return

    setSendingMessage(true)
    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          room_id: selectedChatRoom.id,
          sender_id: user.id,
          message: newMessage.trim(),
          message_type: 'text'
        })

      if (error) throw error

      setNewMessage('')
      loadChatMessages(selectedChatRoom.id)
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      })
    } finally {
      setSendingMessage(false)
    }
  }

  const createChatRoom = async (appointmentId: string, studentId: string) => {
    try {
      const { error } = await supabase
        .from('chat_rooms')
        .insert({
          appointment_id: appointmentId,
          student_id: studentId,
          counselor_id: counselor?.id,
          is_active: true
        })

      if (error) {
        if (error.code === '42P01') {
          toast({
            title: "Chat System Not Ready",
            description: "Please run the database setup to enable chat.",
            variant: "destructive",
          })
        } else {
          throw error
        }
        return
      }

      toast({
        title: "Success",
        description: "Chat room created successfully",
      })

      if (counselor) {
        loadChatRooms(counselor.id)
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to create chat room",
        variant: "destructive",
      })
    }
  }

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

      toast({
        title: "Success",
        description: `Appointment ${status.replace('_', ' ')} successfully`,
      })
    } catch (err: any) {
      toast({
        title: "Error",
        description: "Failed to update appointment status",
        variant: "destructive",
      })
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
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'in_progress': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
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
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  // Calculate stats
  const todaysAppointments = appointments.filter(apt => apt.appointment_date === new Date().toISOString().split('T')[0])
  const pendingAppointments = appointments.filter(apt => apt.status === 'confirmed')
  const completedToday = appointments.filter(apt => 
    apt.appointment_date === new Date().toISOString().split('T')[0] && apt.status === 'completed'
  )
  const monthlyEarnings = appointments
    .filter(apt => apt.status === 'completed')
    .reduce((total, apt) => total + ((counselor?.hourly_rate || 75) * (apt.duration_minutes / 60)), 0)

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todaysAppointments.length}</div>
            <p className="text-xs text-muted-foreground">
              {pendingAppointments.length} pending, {completedToday.length} completed
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{appointments.length}</div>
            <p className="text-xs text-muted-foreground">All-time bookings</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
            <MessageCircle className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{chatRooms.length}</div>
            <p className="text-xs text-muted-foreground">Live conversations</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">${monthlyEarnings.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">This month's revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Today's Schedule ({todaysAppointments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {appointmentsError ? (
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-orange-800">
                {appointmentsError}
                <Button 
                  variant="link" 
                  className="p-0 h-auto ml-2 text-orange-600"
                  onClick={() => counselor && loadAppointments(counselor.id)}
                >
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          ) : todaysAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todaysAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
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
                    <Badge className={cn("text-xs", getStatusColor(appointment.status))}>
                      {appointment.status.replace('_', ' ')}
                    </Badge>
                    {appointment.status === 'confirmed' && (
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

      {/* Recent Appointments */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Appointments</CardTitle>
          <CardDescription>Latest bookings and sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appointments.slice(0, 5).map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>
                      {appointment.student_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{appointment.student_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                    </p>
                  </div>
                </div>
                <Badge className={cn("text-xs", getStatusColor(appointment.status))}>
                  {appointment.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
            {appointments.length === 0 && !appointmentsError && (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No appointments yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderMessages = () => (
    <div className="space-y-6">
      {chatError && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-orange-800">
            {chatError}
            <Button 
              variant="link" 
              className="p-0 h-auto ml-2 text-orange-600"
              onClick={() => counselor && loadChatRooms(counselor.id)}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Chat Rooms List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              Chats ({chatRooms.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              {!chatError && chatRooms.map((room) => (
                <div
                  key={room.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedChatRoom?.id === room.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                  onClick={() => {
                    setSelectedChatRoom(room)
                    loadChatMessages(room.id)
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {room.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{room.student_name}</p>
                      <p className="text-sm text-gray-600 truncate">
                        {room.last_message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {!chatError && chatRooms.length === 0 && (
                <div className="p-8 text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No active chats</p>
                  <p className="text-sm text-gray-500 mt-2">Start a chat from an appointment</p>
                </div>
              )}

              {chatError && (
                <div className="p-8 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-orange-400" />
                  <p className="text-gray-600">Chat system not available</p>
                  <p className="text-sm text-gray-500 mt-2">Run database setup to enable chats</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Interface */}
        <Card className="lg:col-span-2">
          {selectedChatRoom && !chatError ? (
            <div className="h-full flex flex-col">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {selectedChatRoom.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{selectedChatRoom.student_name}</h3>
                      <p className="text-sm text-gray-600">Active Session</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline">
                      <Video className="h-4 w-4 mr-1" />
                      Video
                    </Button>
                    <Button size="sm" variant="outline">
                      <Phone className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-0">
                <ScrollArea className="h-[400px] p-4">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${
                          message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            message.sender_id === user?.id
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.message}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender_id === user?.id ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            {new Date(message.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              <div className="p-4 border-t">
                <div className="flex space-x-2">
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
                    rows={2}
                  />
                  <Button 
                    onClick={sendMessage} 
                    disabled={sendingMessage || !newMessage.trim()}
                  >
                    {sendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <CardContent className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold mb-2 text-gray-600">
                  {chatError ? 'Chat System Unavailable' : 'Select a Conversation'}
                </h3>
                <p className="text-gray-500">
                  {chatError 
                    ? 'Please run the database setup to enable chat functionality'
                    : 'Choose a student from the left to start messaging'
                  }
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">All Appointments ({appointments.length})</h2>
        <Button onClick={() => counselor && loadAppointments(counselor.id)} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {appointmentsError && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-orange-800">
            {appointmentsError}
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        {appointments.map((appointment) => (
          <Card key={appointment.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {appointment.student_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{appointment.student_name}</h3>
                    <p className="text-sm text-gray-600">{appointment.student_email}</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-medium capitalize">{appointment.session_type.replace('_', ' ')}</p>
                    <p className="text-sm text-gray-600">{appointment.duration_minutes} minutes</p>
                  </div>
                  <Badge className={cn("text-xs", getStatusColor(appointment.status))}>
                    {appointment.status.replace('_', ' ')}
                  </Badge>
                  <div className="flex space-x-2">
                    {appointment.status === 'confirmed' && (
                      <>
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
                      </>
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
              </div>
            </CardContent>
          </Card>
        ))}
        
        {appointments.length === 0 && !appointmentsError && (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold mb-2 text-gray-600">No Appointments</h3>
              <p className="text-gray-500">Appointments will appear here when students book sessions.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading dashboard...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Setup error state
  if (setupError) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
          <main className="flex-1 flex items-center justify-center">
            <Alert className="max-w-md border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-red-800">
                {setupError}
                <br />
                <Button 
                  variant="link" 
                  className="p-0 h-auto mt-2 text-red-600"
                  onClick={initializeDashboard}
                >
                  Try Again
                </Button>
              </AlertDescription>
            </Alert>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isMobileOpen={isMobileSidebarOpen} onMobileClose={() => setIsMobileSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={counselor?.avatar_url} />
                  <AvatarFallback className="bg-gradient-to-r from-teal-500 to-blue-500 text-white">
                    {counselor?.full_name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    Welcome, {counselor?.full_name}
                  </h1>
                  <p className="text-muted-foreground">{counselor?.professional_title}</p>
                  <div className="flex items-center mt-1 space-x-4">
                    <Badge className="bg-green-100 text-green-800">
                      {counselor?.is_available ? 'Available' : 'Unavailable'}
                    </Badge>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="ml-1 text-sm">5.0 Rating</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="appointments">
                  Appointments
                  {pendingAppointments.length > 0 && (
                    <Badge className="ml-2 bg-blue-500 text-white text-xs px-2 py-1">
                      {pendingAppointments.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="messages">
                  Messages
                  {chatRooms.length > 0 && (
                    <Badge className="ml-2 bg-green-500 text-white text-xs px-2 py-1">
                      {chatRooms.length}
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
