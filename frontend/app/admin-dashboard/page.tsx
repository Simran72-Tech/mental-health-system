// "use client"

// import { useState, useEffect } from 'react'
// import { supabase } from '@/lib/supabaseClient'
// import Link from 'next/link'
// import { 
//   Users, 
//   FileText, 
//   BarChart3, 
//   Settings,
//   Calendar, 
//   Shield,
//   Activity,
//   Download,
//   UserCheck,
//   Brain,
//   TrendingUp,
//   AlertCircle,
//   Clock,
//   Target,
//   Zap,
//   Star,
//   CheckCircle,
//   XCircle,
//   AlertTriangle,
//   Bell,
//   Eye,
//   MessageSquare,
//   BookOpen,
//   Award,
//   Percent
// } from 'lucide-react'

// export default function AdminDashboard() {
//   const [user, setUser] = useState<any>(null)
//   const [stats, setStats] = useState({
//     totalUsers: 0,
//     totalCounsellors: 0,
//     totalSessions: 0,
//     totalResources: 0,
//     activeUsers: 0,
//     pendingApprovals: 0,
//     completionRate: 0,
//     satisfactionRate: 0,
//     responseTime: 0
//   })
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     checkAuth()
//     loadStats()
//   }, [])

//   const checkAuth = async () => {
//     const { data: { user } } = await supabase.auth.getUser()
//     setUser(user)
//   }

//   const loadStats = async () => {
//     try {
//       // Get real data from your database
//       const [
//         { count: totalUsers },
//         { count: totalCounsellors },
//         { count: totalSessions },
//         { count: totalResources }
//       ] = await Promise.all([
//         supabase.from('profiles').select('*', { count: 'exact', head: true }),
//         supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'counsellor'),
//         supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
//         supabase.from('resources').select('*', { count: 'exact', head: true })
//       ])

//       setStats({
//         totalUsers: totalUsers || 0,
//         totalCounsellors: totalCounsellors || 0,
//         totalSessions: totalSessions || 0,
//         totalResources: totalResources || 0,
//         activeUsers: Math.floor((totalUsers || 0) * 0.7), 
//         pendingApprovals: 3,
//         completionRate: 89.5,
//         satisfactionRate: 94.2,
//         responseTime: 2.3
//       })
//     } catch (error) {
//       console.error('Error loading stats:', error)
//       // Fallback to demo data
//       setStats({
//         totalUsers: 1247,
//         totalCounsellors: 23,
//         totalSessions: 456,
//         totalResources: 89,
//         activeUsers: 872,
//         pendingApprovals: 5,
//         completionRate: 89.5,
//         satisfactionRate: 94.2,
//         responseTime: 2.3
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleSignOut = async () => {
//     await supabase.auth.signOut()
//     window.location.href = '/auth/sign-in'
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="flex items-center space-x-3">
//           <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
//           <span className="text-gray-600 font-medium">Loading Admin Dashboard...</span>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <div className="bg-white shadow-sm border-b sticky top-0 z-10">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <div className="flex items-center space-x-4">
//               <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
//                 <Shield className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
//                 <p className="text-xs text-gray-500">Mental Health System</p>
//               </div>
//             </div>
//             <div className="flex items-center space-x-4">
//               {/* Notification Bell */}
//               <div className="relative">
//                 <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
//                   <Bell className="w-5 h-5" />
//                 </button>
//                 <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
//               </div>
              
//               {user && (
//                 <div className="text-right">
//                   <p className="text-sm font-medium text-gray-900">{user.email}</p>
//                   <p className="text-xs text-gray-500">Administrator</p>
//                 </div>
//               )}
              
//               <button
//                 onClick={handleSignOut}
//                 className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
//               >
//                 Sign Out
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Welcome Section */}
//         <div className="mb-8">
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back! 👋</h2>
//           <p className="text-gray-600">Here's what's happening with your mental health system today.</p>
//         </div>

//         {/* Enhanced Stats Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//           <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-blue-100 text-sm font-medium">Total Users</p>
//                 <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
//                 <div className="flex items-center mt-2">
//                   <TrendingUp className="w-4 h-4 mr-1" />
//                   <span className="text-sm">+12% from last month</span>
//                 </div>
//               </div>
//               <div className="p-3 bg-blue-400/30 rounded-lg">
//                 <Users className="w-8 h-8" />
//               </div>
//             </div>
//           </div>

//           <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-green-100 text-sm font-medium">Counsellors</p>
//                 <p className="text-3xl font-bold">{stats.totalCounsellors}</p>
//                 <div className="flex items-center mt-2">
//                   <CheckCircle className="w-4 h-4 mr-1" />
//                   <span className="text-sm">+2 this week</span>
//                 </div>
//               </div>
//               <div className="p-3 bg-green-400/30 rounded-lg">
//                 <UserCheck className="w-8 h-8" />
//               </div>
//             </div>
//           </div>

//           <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-purple-100 text-sm font-medium">Sessions</p>
//                 <p className="text-3xl font-bold">{stats.totalSessions.toLocaleString()}</p>
//                 <div className="flex items-center mt-2">
//                   <Target className="w-4 h-4 mr-1" />
//                   <span className="text-sm">{stats.completionRate}% completion</span>
//                 </div>
//               </div>
//               <div className="p-3 bg-purple-400/30 rounded-lg">
//                 <Calendar className="w-8 h-8" />
//               </div>
//             </div>
//           </div>

//           <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-orange-100 text-sm font-medium">Resources</p>
//                 <p className="text-3xl font-bold">{stats.totalResources}</p>
//                 <div className="flex items-center mt-2">
//                   <Zap className="w-4 h-4 mr-1" />
//                   <span className="text-sm">+5 this week</span>
//                 </div>
//               </div>
//               <div className="p-3 bg-orange-400/30 rounded-lg">
//                 <FileText className="w-8 h-8" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Mini Charts Section */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
//           {/* Mini Bar Chart - User Growth */}
//           <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-semibold text-gray-900">Weekly Growth</h3>
//               <div className="text-right">
//                 <p className="text-2xl font-bold text-blue-600">+28</p>
//                 <p className="text-xs text-gray-500">New Users</p>
//               </div>
//             </div>
//             <div className="h-32 flex items-end justify-between space-x-1">
//               {[12, 19, 15, 25, 22, 30, 28].map((value, index) => (
//                 <div key={index} className="flex flex-col items-center flex-1">
//                   <div 
//                     className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t w-full transition-all hover:from-blue-600 hover:to-blue-500 cursor-pointer"
//                     style={{ height: `${(value / 30) * 100}px` }}
//                     title={`${value} users`}
//                   ></div>
//                   <span className="text-xs text-gray-500 mt-1">
//                     {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//             <div className="mt-4 flex items-center text-sm text-green-600">
//               <TrendingUp className="w-4 h-4 mr-1" />
//               <span>+15% vs last week</span>
//             </div>
//           </div>

//           {/* Circular Progress - Session Success */}
//           <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-semibold text-gray-900">Session Success</h3>
//               <div className="text-right">
//                 <p className="text-2xl font-bold text-green-600">89.5%</p>
//                 <p className="text-xs text-gray-500">Completion Rate</p>
//               </div>
//             </div>
//             <div className="flex items-center justify-center h-32">
//               <div className="relative w-28 h-28">
//                 <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 36 36">
//                   <path
//                     d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
//                     fill="none"
//                     stroke="#e5e7eb"
//                     strokeWidth="2"
//                   />
//                   <path
//                     d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
//                     fill="none"
//                     stroke="#10b981"
//                     strokeWidth="2"
//                     strokeDasharray={`${89.5}, 100`}
//                     className="transition-all duration-1000 ease-out"
//                   />
//                 </svg>
//                 <div className="absolute inset-0 flex items-center justify-center">
//                   <div className="text-center">
//                     <p className="text-lg font-bold text-green-600">89.5%</p>
//                     <p className="text-xs text-gray-500">Success</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div className="flex items-center justify-center text-sm text-gray-600">
//               <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
//               <span>Above target (85%)</span>
//             </div>
//           </div>

//           {/* Performance Metrics */}
//           <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-semibold text-gray-900">Key Metrics</h3>
//               <div className="text-right">
//                 <p className="text-2xl font-bold text-purple-600">94%</p>
//                 <p className="text-xs text-gray-500">Satisfaction</p>
//               </div>
//             </div>
//             <div className="space-y-4">
//               <div>
//                 <div className="flex justify-between text-sm mb-1">
//                   <span className="text-gray-600">Satisfaction Rate</span>
//                   <span className="font-medium text-gray-900">94.2%</span>
//                 </div>
//                 <div className="w-full bg-gray-200 rounded-full h-2">
//                   <div 
//                     className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-1000 ease-out" 
//                     style={{ width: '94.2%' }}
//                   ></div>
//                 </div>
//               </div>
//               <div>
//                 <div className="flex justify-between text-sm mb-1">
//                   <span className="text-gray-600">Response Time</span>
//                   <span className="font-medium text-gray-900">2.3 hrs</span>
//                 </div>
//                 <div className="w-full bg-gray-200 rounded-full h-2">
//                   <div 
//                     className="bg-gradient-to-r from-blue-400 to-blue-500 h-2 rounded-full transition-all duration-1000 ease-out" 
//                     style={{ width: '85%' }}
//                   ></div>
//                 </div>
//               </div>
//               <div>
//                 <div className="flex justify-between text-sm mb-1">
//                   <span className="text-gray-600">Active Users</span>
//                   <span className="font-medium text-gray-900">87%</span>
//                 </div>
//                 <div className="w-full bg-gray-200 rounded-full h-2">
//                   <div 
//                     className="bg-gradient-to-r from-purple-400 to-purple-500 h-2 rounded-full transition-all duration-1000 ease-out" 
//                     style={{ width: '87%' }}
//                   ></div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Quick Actions Enhanced */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
//           <Link
//             href="/admin-dashboard/analytics"
//             className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
//           >
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg group-hover:from-blue-600 group-hover:to-purple-700 transition-all">
//                 <BarChart3 className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
//                     Analytics
//                   </h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-blue-600">↗ 12%</p>
//                     <p className="text-xs text-gray-500">Growth</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">Detailed system analytics & reports</p>
//                 <div className="flex items-center mt-2">
//                   <Eye className="w-4 h-4 text-blue-500 mr-1" />
//                   <span className="text-xs text-blue-600">View insights →</span>
//                 </div>
//               </div>
//             </div>
//           </Link>

//           <Link
//             href="/admin-dashboard/counsellors"
//             className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
//           >
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-green-500 to-teal-600 rounded-lg group-hover:from-green-600 group-hover:to-teal-700 transition-all">
//                 <Users className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
//                     Counsellors
//                   </h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-orange-600">{stats.pendingApprovals}</p>
//                     <p className="text-xs text-gray-500">Pending</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">Manage counsellor accounts & permissions</p>
//                 <div className="flex items-center mt-2">
//                   <UserCheck className="w-4 h-4 text-green-500 mr-1" />
//                   <span className="text-xs text-green-600">Manage team →</span>
//                 </div>
//               </div>
//             </div>
//           </Link>

//           <Link
//             href="/admin-dashboard/resources"
//             className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
//           >
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg group-hover:from-purple-600 group-hover:to-pink-700 transition-all">
//                 <FileText className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
//                     Resources
//                   </h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-purple-600">89</p>
//                     <p className="text-xs text-gray-500">Total</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">Upload & manage educational content</p>
//                 <div className="flex items-center mt-2">
//                   <BookOpen className="w-4 h-4 text-purple-500 mr-1" />
//                   <span className="text-xs text-purple-600">Manage content →</span>
//                 </div>
//               </div>
//             </div>
//           </Link>

//           <Link
//             href="/admin-dashboard/settings"
//             className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
//           >
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg group-hover:from-orange-600 group-hover:to-red-700 transition-all">
//                 <Settings className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
//                     Settings
//                   </h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-green-600">✓</p>
//                     <p className="text-xs text-gray-500">Updated</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">System configuration & preferences</p>
//                 <div className="flex items-center mt-2">
//                   <Settings className="w-4 h-4 text-orange-500 mr-1" />
//                   <span className="text-xs text-orange-600">Configure →</span>
//                 </div>
//               </div>
//             </div>
//           </Link>

//           {/* System Health Card */}
//           <div className="bg-white p-6 rounded-xl shadow-sm border">
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg">
//                 <Activity className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-green-600">99.9%</p>
//                     <p className="text-xs text-gray-500">Uptime</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">All systems operational</p>
//                 <div className="flex items-center mt-2">
//                   <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
//                   <span className="text-xs text-green-600">Excellent performance</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Alerts Card */}
//           <div className="bg-white p-6 rounded-xl shadow-sm border">
//             <div className="flex items-center space-x-4">
//               <div className="p-4 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-lg">
//                 <AlertCircle className="w-8 h-8 text-white" />
//               </div>
//               <div className="flex-1">
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-lg font-semibold text-gray-900">Alerts</h3>
//                   <div className="text-right">
//                     <p className="text-sm font-bold text-orange-600">3</p>
//                     <p className="text-xs text-gray-500">Active</p>
//                   </div>
//                 </div>
//                 <p className="text-sm text-gray-600">Recent notifications</p>
//                 <div className="mt-2 space-y-1">
//                   <div className="flex items-center text-xs text-gray-500">
//                     <div className="w-1 h-1 bg-orange-500 rounded-full mr-2"></div>
//                     <span>New counsellor registration</span>
//                   </div>
//                   <div className="flex items-center text-xs text-gray-500">
//                     <div className="w-1 h-1 bg-blue-500 rounded-full mr-2"></div>
//                     <span>Resource uploaded</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Enhanced Recent Activity */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Recent Activity */}
//           <div className="bg-white rounded-xl shadow-sm border p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
//               <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
//                 View All
//               </button>
//             </div>
//             <div className="space-y-4">
//               {[
//                 { action: 'New counsellor registered', user: 'Dr. Emily Rodriguez', time: '2 hours ago', type: 'user', status: 'success' },
//                 { action: 'Resource uploaded', user: 'Admin', time: '4 hours ago', type: 'resource', status: 'success' },
//                 { action: 'Session completed', user: 'Dr. Sarah Johnson', time: '6 hours ago', type: 'session', status: 'success' },
//                 { action: 'System backup completed', user: 'System', time: '12 hours ago', type: 'system', status: 'success' },
//                 { action: 'New student registration', user: 'John Doe', time: '1 day ago', type: 'user', status: 'pending' }
//               ].map((activity, index) => (
//                 <div key={index} className="flex items-center space-x-4 py-3 hover:bg-gray-50 rounded-lg transition-colors">
//                   <div className={`p-2 rounded-lg ${
//                     activity.type === 'user' ? 'bg-blue-100' :
//                     activity.type === 'resource' ? 'bg-green-100' :
//                     activity.type === 'session' ? 'bg-purple-100' : 'bg-gray-100'
//                   }`}>
//                     {activity.type === 'user' ? <Users className="w-4 h-4 text-blue-600" /> :
//                      activity.type === 'resource' ? <FileText className="w-4 h-4 text-green-600" /> :
//                      activity.type === 'session' ? <Calendar className="w-4 h-4 text-purple-600" /> :
//                      <Activity className="w-4 h-4 text-gray-600" />}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-sm font-medium text-gray-900 truncate">{activity.action}</p>
//                     <p className="text-xs text-gray-500">by {activity.user} • {activity.time}</p>
//                   </div>
//                   <div className={`px-2 py-1 rounded-full text-xs font-medium ${
//                     activity.status === 'success' ? 'bg-green-100 text-green-800' :
//                     activity.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
//                     'bg-gray-100 text-gray-800'
//                   }`}>
//                     {activity.status}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Quick Stats */}
//           <div className="bg-white rounded-xl shadow-sm border p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
//               <select className="text-sm border border-gray-300 rounded-lg px-3 py-1">
//                 <option>Last 7 days</option>
//                 <option>Last 30 days</option>
//                 <option>Last 3 months</option>
//               </select>
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="text-center p-4 bg-blue-50 rounded-lg">
//                 <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
//                   <Eye className="w-6 h-6 text-blue-600" />
//                 </div>
//                 <h4 className="text-2xl font-bold text-gray-900">{stats.activeUsers}</h4>
//                 <p className="text-sm text-gray-600">Active Users</p>
//                 <div className="mt-2">
//                   <div className="w-full bg-gray-200 rounded-full h-1.5">
//                     <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '75%' }}></div>
//                   </div>
//                 </div>
//               </div>

//               <div className="text-center p-4 bg-green-50 rounded-lg">
//                 <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
//                   <Target className="w-6 h-6 text-green-600" />
//                 </div>
//                 <h4 className="text-2xl font-bold text-gray-900">{stats.completionRate}%</h4>
//                 <p className="text-sm text-gray-600">Success Rate</p>
//                 <div className="mt-2">
//                   <div className="w-full bg-gray-200 rounded-full h-1.5">
//                     <div className="bg-green-600 h-1.5 rounded-full" style={{ width: '89.5%' }}></div>
//                   </div>
//                 </div>
//               </div>

//               <div className="text-center p-4 bg-purple-50 rounded-lg">
//                 <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
//                   <Clock className="w-6 h-6 text-purple-600" />
//                 </div>
//                 <h4 className="text-2xl font-bold text-gray-900">2.3h</h4>
//                 <p className="text-sm text-gray-600">Avg. Response</p>
//                 <div className="mt-2">
//                   <div className="w-full bg-gray-200 rounded-full h-1.5">
//                     <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: '75%' }}></div>
//                   </div>
//                 </div>
//               </div>

//               <div className="text-center p-4 bg-orange-50 rounded-lg">
//                 <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
//                   <Star className="w-6 h-6 text-orange-600" />
//                 </div>
//                 <h4 className="text-2xl font-bold text-gray-900">{stats.satisfactionRate}%</h4>
//                 <p className="text-sm text-gray-600">Satisfaction</p>
//                 <div className="mt-2">
//                   <div className="w-full bg-gray-200 rounded-full h-1.5">
//                     <div className="bg-orange-600 h-1.5 rounded-full" style={{ width: '94.2%' }}></div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { 
  Users, 
  FileText, 
  BarChart3, 
  Settings,
  Calendar, 
  Shield,
  Activity,
  Download,
  UserCheck,
  Brain,
  TrendingUp,
  AlertCircle,
  Clock,
  Target,
  Zap,
  Star,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Bell,
  Eye,
  MessageSquare,
  BookOpen,
  Award,
  Percent,
  X,
  MoreVertical,
  Phone,
  Mail,
  UserPlus,
  Database,
  Server,
  Globe,
  Trash2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

interface AdminNotification {
  id: string
  type: 'system' | 'user' | 'counsellor' | 'security' | 'performance' | 'approval'
  title: string
  message: string
  time: string
  read: boolean
  priority: 'low' | 'medium' | 'high' | 'critical'
  avatar?: string
  username?: string
  actionRequired?: boolean
}

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCounsellors: 0,
    totalSessions: 0,
    totalResources: 0,
    activeUsers: 0,
    pendingApprovals: 0,
    completionRate: 0,
    satisfactionRate: 0,
    responseTime: 0
  })
  const [loading, setLoading] = useState(true)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<AdminNotification[]>([])

  // Sample admin notifications - replace with real data from your backend
  const sampleNotifications: AdminNotification[] = [
    {
      id: '1',
      type: 'approval',
      title: 'New Counsellor Registration',
      message: 'Dr. Emily Rodriguez has applied to join as a counsellor and needs approval',
      time: '5 minutes ago',
      read: false,
      priority: 'high',
      username: 'Dr. Emily Rodriguez',
      avatar: 'ER',
      actionRequired: true
    },
    {
      id: '2',
      type: 'security',
      title: 'Multiple Failed Login Attempts',
      message: 'Suspicious login activity detected from IP 192.168.1.100',
      time: '15 minutes ago',
      read: false,
      priority: 'critical',
      actionRequired: true
    },
    {
      id: '3',
      type: 'system',
      title: 'Server Performance Alert',
      message: 'Database response time is above normal threshold (2.5s average)',
      time: '30 minutes ago',
      read: false,
      priority: 'medium'
    },
    {
      id: '4',
      type: 'user',
      title: 'High User Activity',
      message: '50+ new user registrations in the last hour',
      time: '1 hour ago',
      read: true,
      priority: 'low'
    },
    {
      id: '5',
      type: 'counsellor',
      title: 'Session Capacity Alert',
      message: 'Dr. Sarah Johnson has reached 95% of weekly session capacity',
      time: '2 hours ago',
      read: true,
      priority: 'medium',
      username: 'Dr. Sarah Johnson',
      avatar: 'SJ'
    },
    {
      id: '6',
      type: 'performance',
      title: 'Monthly Report Generated',
      message: 'September 2025 system performance report is ready for review',
      time: '3 hours ago',
      read: true,
      priority: 'low'
    },
    {
      id: '7',
      type: 'approval',
      title: 'Resource Upload Pending',
      message: 'New mental health guide requires admin approval before publishing',
      time: '4 hours ago',
      read: true,
      priority: 'medium',
      actionRequired: true
    }
  ]

  useEffect(() => {
    checkAuth()
    loadStats()
    setNotifications(sampleNotifications)
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const loadStats = async () => {
    try {
      // Get real data from your database
      const [
        { count: totalUsers },
        { count: totalCounsellors },
        { count: totalSessions },
        { count: totalResources }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'counsellor'),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase.from('resources').select('*', { count: 'exact', head: true })
      ])

      setStats({
        totalUsers: totalUsers || 0,
        totalCounsellors: totalCounsellors || 0,
        totalSessions: totalSessions || 0,
        totalResources: totalResources || 0,
        activeUsers: Math.floor((totalUsers || 0) * 0.7), 
        pendingApprovals: 3,
        completionRate: 89.5,
        satisfactionRate: 94.2,
        responseTime: 2.3
      })
    } catch (error) {
      console.error('Error loading stats:', error)
      // Fallback to demo data
      setStats({
        totalUsers: 1247,
        totalCounsellors: 23,
        totalSessions: 456,
        totalResources: 89,
        activeUsers: 872,
        pendingApprovals: 5,
        completionRate: 89.5,
        satisfactionRate: 94.2,
        responseTime: 2.3
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/auth/sign-in'
  }

  // Notification functions
  const unreadCount = notifications.filter(n => !n.read).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'approval':
        return <UserPlus className="h-4 w-4 text-blue-500" />
      case 'security':
        return <Shield className="h-4 w-4 text-red-500" />
      case 'system':
        return <Server className="h-4 w-4 text-orange-500" />
      case 'user':
        return <Users className="h-4 w-4 text-green-500" />
      case 'counsellor':
        return <UserCheck className="h-4 w-4 text-purple-500" />
      case 'performance':
        return <BarChart3 className="h-4 w-4 text-indigo-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getNotificationBg = (priority: string, type: string) => {
    if (priority === 'critical') return 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
    if (priority === 'high') return 'bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800'
    if (priority === 'medium') return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800'
    return 'bg-gray-50 border-gray-200 dark:bg-gray-950/20 dark:border-gray-800'
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-500'
      case 'high':
        return 'bg-orange-500'
      case 'medium':
        return 'bg-yellow-500'
      default:
        return 'bg-gray-400'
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600 font-medium">Loading Admin Dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-xs text-gray-500">Mental Health System Control Panel</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Enhanced Notification Bell */}
              <div className="relative">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative hover:bg-gray-100 transition-all duration-200"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <Badge
                      className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs border-0 bg-red-500 text-white flex items-center justify-center animate-pulse"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                  )}
                </Button>

                {/* Notification Panel */}
                {showNotifications && (
                  <Card className="absolute right-0 top-14 w-96 shadow-2xl border-2 z-50 bg-white animate-in slide-in-from-top-2 duration-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold flex items-center">
                          <Shield className="h-5 w-5 mr-2 text-blue-600" />
                          Admin Notifications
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
                                    ? getNotificationBg(notification.priority, notification.type)
                                    : 'bg-gray-50 border-gray-200'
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
                                        {/* ✅ FIXED: Changed from <p> to <div> to prevent hydration error */}
                                        <div className={`text-sm font-medium truncate flex items-center ${!notification.read ? 'text-gray-900' : 'text-gray-600'}`}>
                                          {notification.title}
                                          <div className={`w-2 h-2 rounded-full ml-2 ${getPriorityColor(notification.priority)}`} />
                                          {notification.priority === 'critical' && (
                                            <Badge className="ml-1 bg-red-500 text-white text-xs px-1">
                                              CRITICAL
                                            </Badge>
                                          )}
                                          {notification.actionRequired && (
                                            <Badge className="ml-1 bg-orange-500 text-white text-xs px-1">
                                              ACTION
                                            </Badge>
                                          )}
                                        </div>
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
                                              <Trash2 className="h-4 w-4 mr-2" />
                                              Delete
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </div>
                                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                        {notification.message}
                                      </p>
                                      <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center text-xs text-gray-500">
                                          <Clock className="h-3 w-3 mr-1" />
                                          {notification.time}
                                          {!notification.read && (
                                            <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                                          )}
                                        </div>
                                        <Badge variant="outline" className="text-xs capitalize">
                                          {notification.type}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Action buttons for specific notification types */}
                                {notification.type === 'approval' && (
                                  <div className="flex space-x-2 mt-3">
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Approve
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                                      <XCircle className="h-3 w-3 mr-1" />
                                      Reject
                                    </Button>
                                  </div>
                                )}

                                {notification.type === 'security' && (
                                  <div className="flex space-x-2 mt-3">
                                    <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                                      <Shield className="h-3 w-3 mr-1" />
                                      Block IP
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      <Eye className="h-3 w-3 mr-1" />
                                      Investigate
                                    </Button>
                                  </div>
                                )}

                                {notification.type === 'system' && (
                                  <div className="flex space-x-2 mt-3">
                                    <Button size="sm" variant="outline">
                                      <BarChart3 className="h-3 w-3 mr-1" />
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
                            <p className="text-sm">All systems running smoothly!</p>
                          </div>
                        )}
                      </ScrollArea>
                      {notifications.length > 0 && (
                        <div className="border-t p-3">
                          <Button variant="ghost" className="w-full text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                            View all system alerts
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
              
              {user && (
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500">System Administrator</p>
                </div>
              )}
              
              <Button
                onClick={handleSignOut}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back, Admin! 👋</h2>
          <p className="text-gray-600">Here's what's happening with your mental health system today.</p>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span className="text-sm">+12% from last month</span>
                </div>
              </div>
              <div className="p-3 bg-blue-400/30 rounded-lg">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Counsellors</p>
                <p className="text-3xl font-bold">{stats.totalCounsellors}</p>
                <div className="flex items-center mt-2">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  <span className="text-sm">+2 this week</span>
                </div>
              </div>
              <div className="p-3 bg-green-400/30 rounded-lg">
                <UserCheck className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Sessions</p>
                <p className="text-3xl font-bold">{stats.totalSessions.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <Target className="w-4 h-4 mr-1" />
                  <span className="text-sm">{stats.completionRate}% completion</span>
                </div>
              </div>
              <div className="p-3 bg-purple-400/30 rounded-lg">
                <Calendar className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl text-white shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Resources</p>
                <p className="text-3xl font-bold">{stats.totalResources}</p>
                <div className="flex items-center mt-2">
                  <Zap className="w-4 h-4 mr-1" />
                  <span className="text-sm">+5 this week</span>
                </div>
              </div>
              <div className="p-3 bg-orange-400/30 rounded-lg">
                <FileText className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Mini Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Mini Bar Chart - User Growth */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Weekly Growth</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">+28</p>
                <p className="text-xs text-gray-500">New Users</p>
              </div>
            </div>
            <div className="h-32 flex items-end justify-between space-x-1">
              {[12, 19, 15, 25, 22, 30, 28].map((value, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div 
                    className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t w-full transition-all hover:from-blue-600 hover:to-blue-500 cursor-pointer"
                    style={{ height: `${(value / 30) * 100}px` }}
                    title={`${value} users`}
                  ></div>
                  <span className="text-xs text-gray-500 mt-1">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+15% vs last week</span>
            </div>
          </div>

          {/* Circular Progress - Session Success */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Session Success</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">89.5%</p>
                <p className="text-xs text-gray-500">Completion Rate</p>
              </div>
            </div>
            <div className="flex items-center justify-center h-32">
              <div className="relative w-28 h-28">
                <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="2"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeDasharray={`${89.5}, 100`}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-lg font-bold text-green-600">89.5%</p>
                    <p className="text-xs text-gray-500">Success</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
              <span>Above target (85%)</span>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Key Metrics</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">94%</p>
                <p className="text-xs text-gray-500">Satisfaction</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Satisfaction Rate</span>
                  <span className="font-medium text-gray-900">94.2%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: '94.2%' }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Response Time</span>
                  <span className="font-medium text-gray-900">2.3 hrs</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-blue-500 h-2 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: '85%' }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Active Users</span>
                  <span className="font-medium text-gray-900">87%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-400 to-purple-500 h-2 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: '87%' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Enhanced */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link
            href="/admin-dashboard/analytics"
            className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg group-hover:from-blue-600 group-hover:to-purple-700 transition-all">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    Analytics
                  </h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-blue-600">↗ 12%</p>
                    <p className="text-xs text-gray-500">Growth</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">Detailed system analytics & reports</p>
                <div className="flex items-center mt-2">
                  <Eye className="w-4 h-4 text-blue-500 mr-1" />
                  <span className="text-xs text-blue-600">View insights →</span>
                </div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin-dashboard/counsellors"
            className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-green-500 to-teal-600 rounded-lg group-hover:from-green-600 group-hover:to-teal-700 transition-all">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                    Counsellors
                  </h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-orange-600">{stats.pendingApprovals}</p>
                    <p className="text-xs text-gray-500">Pending</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">Manage counsellor accounts & permissions</p>
                <div className="flex items-center mt-2">
                  <UserCheck className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">Manage team →</span>
                </div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin-dashboard/resources"
            className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg group-hover:from-purple-600 group-hover:to-pink-700 transition-all">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                    Resources
                  </h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-purple-600">89</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">Upload & manage educational content</p>
                <div className="flex items-center mt-2">
                  <BookOpen className="w-4 h-4 text-purple-500 mr-1" />
                  <span className="text-xs text-purple-600">Manage content →</span>
                </div>
              </div>
            </div>
          </Link>

          <Link
            href="/admin-dashboard/settings"
            className="group bg-white p-6 rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg group-hover:from-orange-600 group-hover:to-red-700 transition-all">
                <Settings className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                    Settings
                  </h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-600">✓</p>
                    <p className="text-xs text-gray-500">Updated</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">System configuration & preferences</p>
                <div className="flex items-center mt-2">
                  <Settings className="w-4 h-4 text-orange-500 mr-1" />
                  <span className="text-xs text-orange-600">Configure →</span>
                </div>
              </div>
            </div>
          </Link>

          {/* System Health Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-600">99.9%</p>
                    <p className="text-xs text-gray-500">Uptime</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">All systems operational</p>
                <div className="flex items-center mt-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  <span className="text-xs text-green-600">Excellent performance</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alerts Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-lg">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
                  <div className="text-right">
                    <p className="text-sm font-bold text-orange-600">{unreadCount}</p>
                    <p className="text-xs text-gray-500">Unread</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">System notifications & alerts</p>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center text-xs text-gray-500">
                    <div className="w-1 h-1 bg-red-500 rounded-full mr-2"></div>
                    <span>Security alerts</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <div className="w-1 h-1 bg-orange-500 rounded-full mr-2"></div>
                    <span>Pending approvals</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Recent System Activity</h3>
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                View All
              </button>
            </div>
            <div className="space-y-4">
              {[
                { action: 'New counsellor registered', user: 'Dr. Emily Rodriguez', time: '2 hours ago', type: 'user', status: 'success' },
                { action: 'Security alert resolved', user: 'System Admin', time: '4 hours ago', type: 'security', status: 'success' },
                { action: 'Database backup completed', user: 'System', time: '6 hours ago', type: 'system', status: 'success' },
                { action: 'Resource content updated', user: 'Admin', time: '8 hours ago', type: 'resource', status: 'success' },
                { action: 'User account suspended', user: 'Moderation System', time: '12 hours ago', type: 'user', status: 'warning' }
              ].map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 py-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'user' ? 'bg-blue-100' :
                    activity.type === 'security' ? 'bg-red-100' :
                    activity.type === 'system' ? 'bg-green-100' :
                    activity.type === 'resource' ? 'bg-purple-100' : 'bg-gray-100'
                  }`}>
                    {activity.type === 'user' ? <Users className="w-4 h-4 text-blue-600" /> :
                     activity.type === 'security' ? <Shield className="w-4 h-4 text-red-600" /> :
                     activity.type === 'system' ? <Server className="w-4 h-4 text-green-600" /> :
                     activity.type === 'resource' ? <FileText className="w-4 h-4 text-purple-600" /> :
                     <Activity className="w-4 h-4 text-gray-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.action}</p>
                    <p className="text-xs text-gray-500">by {activity.user} • {activity.time}</p>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    activity.status === 'success' ? 'bg-green-100 text-green-800' :
                    activity.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                    activity.status === 'error' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {activity.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
              <select className="text-sm border border-gray-300 rounded-lg px-3 py-1">
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>Last 3 months</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Eye className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900">{stats.activeUsers}</h4>
                <p className="text-sm text-gray-600">Active Users</p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900">{stats.completionRate}%</h4>
                <p className="text-sm text-gray-600">Success Rate</p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-green-600 h-1.5 rounded-full" style={{ width: '89.5%' }}></div>
                  </div>
                </div>
              </div>

              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900">2.3h</h4>
                <p className="text-sm text-gray-600">Avg. Response</p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>

              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Star className="w-6 h-6 text-orange-600" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900">{stats.satisfactionRate}%</h4>
                <p className="text-sm text-gray-600">Satisfaction</p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-orange-600 h-1.5 rounded-full" style={{ width: '94.2%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
