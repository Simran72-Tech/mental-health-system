
"use client"

import React, { useState, useEffect } from "react"
import { ThemeProvider } from "@/app/contexts/ThemeContext"
import Navbar from "@/components/Navbar"
import DashboardContent from "@/components/dashboard"
import Chatbot from "@/components/Chatbot"
import Booking from "@/components/Booking"
import Resources from "@/components/Resources"
import Forum from "@/components/Forum"
import MentalHealthPlaces from "@/components/MentalHealthPlaces"
import AIPersonalization from "@/components/AIPersonalization" // NEW IMPORT
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import {
  Smile,
  Heart,
  TrendingUp,
  Users,
  BookOpen,
  MessageCircle,
  Calendar,
  LogOut,
  Bot,
  Activity,
  Brain,
  ChevronRight,
  Star,
  Target,
  Shield,
  Award,
  BarChart3,
  Clock,
  Flame,
  Phone,
  AlertCircle,
  Stethoscope,
  MapPin,
  Navigation,
  Sparkles // NEW IMPORT FOR AI
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface UserStats {
  days_active: number
  total_activities: number
  resources_used: number
  chat_sessions: number
  appointments_booked: number
  forum_posts: number
  first_activity_date: string
  last_activity_date: string
  active_today: boolean
}

interface MoodStats {
  avg_mood_score: number
  total_mood_logs: number
  mood_logs_this_week: number
}

interface StreakData {
  current_streak: number
  longest_streak: number
  total_active_days: number
}

function DashboardPage() {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentQuote, setCurrentQuote] = useState(0)
  const [selectedMood, setSelectedMood] = useState<string>("")
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [moodStats, setMoodStats] = useState<MoodStats | null>(null)
  const [streakData, setStreakData] = useState<StreakData | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()

  const quotes = [
    "You are stronger than you think, braver than you believe, and more loved than you know.",
    "Every step forward, no matter how small, is progress worth celebrating.",
    "Your mental health is a priority. Your happiness is essential. Your self-care is necessary.",
    "Healing isn't linear, and that's perfectly okay. Take it one day at a time.",
    "You have survived 100% of your worst days. You're doing amazing.",
    "Finding help is a sign of strength, not weakness. You're taking control of your wellbeing.",
    "There are people and resources ready to support you on your journey to better mental health.",
    "AI can help personalize your wellness journey, but you are the hero of your own story." // NEW AI QUOTE
  ]

  const moods = [
    { emoji: "😊", label: "Great", value: "great", score: 5, color: "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300" },
    { emoji: "🙂", label: "Good", value: "good", score: 4, color: "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300" },
    { emoji: "😐", label: "Okay", value: "okay", score: 3, color: "bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300" },
    { emoji: "😔", label: "Low", value: "low", score: 2, color: "bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300" },
    { emoji: "😢", label: "Struggling", value: "struggling", score: 1, color: "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300" },
  ]

  // ENHANCED: Updated quickActions with AI Personalization
  const quickActions = [
    {
      id: "chatbot",
      title: "AI Support Chat",
      description: "Get instant help from our AI assistant",
      icon: Bot,
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
      activityType: "chat_session" as const
    },
    {
      id: "ai-personalization", // NEW ACTION
      title: "AI Wellness Coach",
      description: "Get personalized recommendations and schedule",
      icon: Brain,
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
      activityType: "ai_recommendation" as const
    },
    {
      id: "booking",
      title: "Book Appointment",
      description: "Schedule a session with a counselor",
      icon: Calendar,
      color: "bg-green-500",
      hoverColor: "hover:bg-green-600",
      activityType: "appointment_book" as const
    },
    {
      id: "resources",
      title: "Mental Health Resources",
      description: "Explore helpful articles and guides",
      icon: BookOpen,
      color: "bg-amber-500",
      hoverColor: "hover:bg-amber-600",
      activityType: "resource_view" as const
    },
    {
      id: "mental-health-places",
      title: "Find Help Nearby",
      description: "Locate mental health facilities in your area",
      icon: Stethoscope,
      color: "bg-teal-500",
      hoverColor: "hover:bg-teal-600",
      activityType: "health_places_search" as const
    },
    {
      id: "forum",
      title: "Community Forum",
      description: "Connect with others in a safe space",
      icon: MessageCircle,
      color: "bg-indigo-500",
      hoverColor: "hover:bg-indigo-600",
      activityType: "forum_post" as const
    }
  ]

  const logActivity = async (activityType: string, details = {}) => {
    if (!user?.id) return

    try {
      const { data, error } = await supabase.rpc('log_user_activity', {
        p_user_id: user.id,
        p_activity_type: activityType,
        p_details: details
      })

      if (error) {
        console.warn('Activity logging failed:', error.message)
      }
    } catch (error: any) {
      console.warn('Activity logging error:', error.message)
    }
  }

  // Enhanced mood selection with better error handling
  const handleMoodSelect = async (mood: typeof moods[0]) => {
    if (!user?.id) {
      setError("Please login to log your mood")
      return
    }

    setSelectedMood(mood.value)
    setError(null)
    
    try {
      const today = new Date().toISOString().split('T')[0]
      
      const { data, error } = await supabase
        .from('mood_logs')
        .upsert(
          {
            user_id: user.id,
            mood_value: mood.value,
            mood_score: mood.score,
            logged_date: today
          },
          {
            onConflict: 'user_id,logged_date'
          }
        )
        .select()

      if (error) {
        console.error('Error saving mood:', error)
        setError(`Failed to save mood: ${error.message}`)
        return
      }

      await logActivity('mood_log', { 
        mood: mood.value, 
        score: mood.score,
        timestamp: new Date().toISOString()
      })
      
      await fetchUserStats()
      
    } catch (error: any) {
      console.error('Error handling mood selection:', error)
      setError(`Failed to save mood: ${error.message}`)
    }
  }

  const fetchStreakData = async () => {
    if (!user?.id) return

    try {
      const { data, error } = await supabase.rpc('calculate_user_streak', {
        p_user_id: user.id
      })

      if (error) {
        console.error('Error fetching streak data:', error)
        setStreakData({
          current_streak: 0,
          longest_streak: 0,
          total_active_days: 0
        })
        return
      }

      if (data && data.length > 0) {
        setStreakData(data[0])
      } else {
        setStreakData({
          current_streak: 0,
          longest_streak: 0,
          total_active_days: 0
        })
      }
    } catch (error: any) {
      console.error('Error in fetchStreakData:', error)
      setStreakData({
        current_streak: 0,
        longest_streak: 0,
        total_active_days: 0
      })
    }
  }

  const fetchUserStats = async () => {
    if (!user?.id) return

    try {
      setStatsLoading(true)
      setError(null)

      const { data: activityStats, error: activityError } = await supabase
        .from('user_dashboard_stats')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (activityError) {
        if (activityError.code === 'PGRST116') {
          setUserStats({
            days_active: 0,
            total_activities: 0,
            resources_used: 0,
            chat_sessions: 0,
            appointments_booked: 0,
            forum_posts: 0,
            first_activity_date: new Date().toISOString(),
            last_activity_date: new Date().toISOString(),
            active_today: false
          })
        } else {
          console.error('Error fetching activity stats:', activityError)
        }
      } else if (activityStats) {
        setUserStats(activityStats)
      }

      const { data: moodStatsData, error: moodError } = await supabase
        .from('user_mood_stats')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (moodError) {
        if (moodError.code === 'PGRST116') {
          setMoodStats({
            avg_mood_score: 0,
            total_mood_logs: 0,
            mood_logs_this_week: 0
          })
        } else {
          console.error('Error fetching mood stats:', moodError)
        }
      } else if (moodStatsData) {
        setMoodStats(moodStatsData)
      }

      await fetchStreakData()

    } catch (error: any) {
      console.error('Error fetching user stats:', error)
      setError("Failed to load dashboard statistics")
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        if (error || !user) {
          router.push("/auth/sign-up")
          return
        }
        setUser(user)
        await logActivity('login', { login_method: 'session_check' })
      } catch (error: any) {
        console.error("Error:", error)
        router.push("/auth/sign-up")
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router])

  useEffect(() => {
    if (user?.id) {
      fetchUserStats()
    }
  }, [user?.id])

  useEffect(() => {
    const today = new Date().getDate()
    setCurrentQuote(today % quotes.length)
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  const handleQuickAction = async (action: typeof quickActions[0]) => {
    await logActivity(action.activityType, { 
      action_id: action.id, 
      action_title: action.title,
      timestamp: new Date().toISOString()
    })
    
    setCurrentPage(action.id)
    setTimeout(() => fetchUserStats(), 1000)
  }

  // ENHANCED: Updated renderCurrentPage to include AI Personalization
  const renderCurrentPage = () => {
    switch (currentPage) {
      case "chatbot":
        return <Chatbot />
      case "ai-personalization": // NEW CASE
        return <AIPersonalization />
      case "booking":
        return <Booking />
      case "resources":
        return <Resources />
      case "mental-health-places":
        return <MentalHealthPlaces />
      case "forum":
        return <Forum />
      default:
        return <DashboardContent />
    }
  }

  const formatMoodScore = (score: number) => {
    return (score || 0).toFixed(1)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Error Alert */}
          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-red-800">
                {error}
                <Button 
                  variant="link" 
                  className="p-0 h-auto ml-2 text-red-600"
                  onClick={() => setError(null)}
                >
                  Dismiss
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 space-y-4 sm:space-y-0">
            <div className="flex-1">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Welcome back,
                <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent ml-2">
                  {user.user_metadata?.full_name || user.email}
                </span>{" "}
                👋
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                How are you feeling today? We're here to support you with AI-powered personalization.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <Button 
                onClick={fetchUserStats}
                variant="outline" 
                disabled={statsLoading}
                className="flex items-center space-x-2 w-full sm:w-auto"
              >
                <BarChart3 className={`h-4 w-4 ${statsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Stats</span>
              </Button>
              <Button onClick={handleSignOut} variant="outline" className="flex items-center space-x-2 w-full sm:w-auto">
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>

          {/* Daily Affirmation */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-teal-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center mb-4">
                <Heart className="h-6 w-6 mr-2" />
                <h2 className="text-xl font-semibold">Daily Affirmation</h2>
              </div>
              <p className="text-lg leading-relaxed italic">"{quotes[currentQuote]}"</p>
            </div>
          </div>

          {/* Dynamic Page Content */}
          {currentPage !== "dashboard" && (
            <main className="mb-8">{renderCurrentPage()}</main>
          )}

          {/* Dashboard Content */}
          {currentPage === "dashboard" && (
            <>
              {/* Real-Time Stats with Streak */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {/* Days Active & Streak */}
                <Card className="shadow-lg border-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-blue-100 flex items-center mb-2">
                          <Clock className="h-4 w-4 mr-1" />
                          Days Active
                        </p>
                        <p className="text-3xl font-bold">
                          {statsLoading ? '...' : userStats?.days_active || 0}
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <div className="flex items-center">
                            <Flame className="h-4 w-4 text-orange-200 mr-1" />
                            <span className="text-xs text-blue-200">
                              {streakData?.current_streak || 0} day streak
                            </span>
                          </div>
                          {userStats?.active_today && (
                            <Badge className="bg-green-500 text-white text-xs px-2 py-1">
                              Active Today!
                            </Badge>
                          )}
                        </div>
                      </div>
                      <TrendingUp className="h-12 w-12 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>

                {/* Mood Score */}
                <Card className="shadow-lg border-0 bg-gradient-to-r from-green-500 to-teal-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-green-100 flex items-center mb-2">
                          <Heart className="h-4 w-4 mr-1" />
                          Mood Score
                        </p>
                        <p className="text-3xl font-bold">
                          {statsLoading ? '...' : formatMoodScore(moodStats?.avg_mood_score || 0)}
                        </p>
                        <p className="text-xs text-green-200 mt-2">
                          {moodStats?.total_mood_logs || 0} logs recorded
                        </p>
                      </div>
                      <Smile className="h-12 w-12 text-green-200" />
                    </div>
                  </CardContent>
                </Card>

                {/* Resources Used */}
                <Card className="shadow-lg border-0 bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-purple-100 flex items-center mb-2">
                          <BookOpen className="h-4 w-4 mr-1" />
                          Resources Used
                        </p>
                        <p className="text-3xl font-bold">
                          {statsLoading ? '...' : userStats?.resources_used || 0}
                        </p>
                        <p className="text-xs text-purple-200 mt-2">
                          {userStats?.total_activities || 0} total activities
                        </p>
                      </div>
                      <Activity className="h-12 w-12 text-purple-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* NEW: AI Wellness Coach Spotlight */}
              <div className="mb-8">
                <Card className="shadow-lg border-0 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                      <div className="flex-shrink-0">
                        <div className="p-3 bg-white/20 rounded-full">
                          <Brain className="h-8 w-8 text-purple-200" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold mb-2 flex items-center">
                          <Sparkles className="h-5 w-5 mr-2" />
                          AI Personal Wellness Coach
                        </h3>
                        <p className="text-purple-100 mb-4">
                          Get personalized mental health recommendations powered by advanced AI. Answer a few questions about your current state and receive customized wellness activities and an optimized daily schedule.
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <Button 
                            onClick={() => handleQuickAction(quickActions[1])} // AI Personalization action
                            className="bg-white text-purple-600 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Brain className="h-4 w-4" />
                            <span>Get AI Recommendations</span>
                          </Button>
                          <Badge className="bg-white/20 text-white px-3 py-1 flex items-center space-x-1">
                            <Sparkles className="h-3 w-3" />
                            <span>AI Powered</span>
                          </Badge>
                          <Badge className="bg-white/20 text-white px-3 py-1 flex items-center space-x-1">
                            <Target className="h-3 w-3" />
                            <span>Personalized</span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Mental Health Places Quick Access */}
              <div className="mb-8">
                <Card className="shadow-lg border-0 bg-gradient-to-r from-teal-500 to-cyan-600 text-white hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                      <div className="flex-shrink-0">
                        <div className="p-3 bg-white/20 rounded-full">
                          <MapPin className="h-8 w-8 text-teal-200" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold mb-2 flex items-center">
                          <Stethoscope className="h-5 w-5 mr-2" />
                          Find Mental Health Resources Near You
                        </h3>
                        <p className="text-teal-100 mb-4">
                          Discover mental health professionals, clinics, and support centers in your area. Get directions, contact information, and find the right help when you need it.
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <Button 
                            onClick={() => handleQuickAction(quickActions[4])} // Mental Health Places action
                            className="bg-white text-teal-600 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Navigation className="h-4 w-4" />
                            <span>Find Places Near Me</span>
                          </Button>
                          <Badge className="bg-white/20 text-white px-3 py-1 flex items-center space-x-1">
                            <MapPin className="h-3 w-3" />
                            <span>Location-based Search</span>
                          </Badge>
                          <Badge className="bg-white/20 text-white px-3 py-1 flex items-center space-x-1">
                            <Phone className="h-3 w-3" />
                            <span>Direct Contact</span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Streak Achievement Card */}
              {(streakData?.current_streak || 0) > 0 && (
                <div className="mb-8">
                  <Card className="shadow-lg border-0 bg-gradient-to-r from-orange-400 to-red-500 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-white/20 rounded-full">
                          <Flame className="h-8 w-8 text-orange-200" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold mb-1">🔥 You're on Fire!</h3>
                          <p className="text-orange-100">
                            You've been active for <strong>{streakData?.current_streak}</strong> consecutive days! 
                            {(streakData?.longest_streak || 0) > (streakData?.current_streak || 0) && (
                              <span> Your best streak is {streakData?.longest_streak} days.</span>
                            )}
                          </p>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold">{streakData?.current_streak}</div>
                          <div className="text-xs text-orange-200">DAYS</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Mood Tracker */}
              <div className="mb-8">
                <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Smile className="h-6 w-6 text-yellow-500" />
                      <span>How are you feeling today?</span>
                    </CardTitle>
                    <CardDescription>
                      Track your mood to help us provide better support and personalized AI recommendations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                      {moods.map((mood) => (
                        <button
                          key={mood.value}
                          onClick={() => handleMoodSelect(mood)}
                          disabled={statsLoading}
                          className={`p-4 rounded-xl text-center transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                            selectedMood === mood.value
                              ? `${mood.color} ring-2 ring-offset-2 ring-blue-500`
                              : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                          }`}
                        >
                          <div className="text-2xl sm:text-3xl mb-2">{mood.emoji}</div>
                          <div className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                            {mood.label}
                          </div>
                        </button>
                      ))}
                    </div>
                    {selectedMood && !error && (
                      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          Thanks for sharing! Your mood has been recorded and will help improve your AI recommendations.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* ENHANCED: Quick Actions with AI Personalization */}
              <div className="mb-8">
                <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="h-6 w-6 text-blue-500" />
                      <span>Quick Actions</span>
                    </CardTitle>
                    <CardDescription>
                      Access our comprehensive mental health tools and AI-powered resources
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                      {quickActions.map((action) => (
                        <button
                          key={action.id}
                          onClick={() => handleQuickAction(action)}
                          className={`group relative p-6 rounded-xl ${action.color} ${action.hoverColor} text-white transition-all duration-200 hover:scale-105 hover:shadow-lg transform`}
                        >
                          <div className="flex flex-col items-center text-center space-y-3">
                            <action.icon className="h-8 w-8" />
                            <div>
                              <h3 className="font-semibold text-base sm:text-lg mb-1">{action.title}</h3>
                              <p className="text-xs sm:text-sm opacity-90">{action.description}</p>
                            </div>
                            <ChevronRight className="h-5 w-5 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Emergency Support Section */}
              <div className="mb-8">
                <Card className="shadow-lg border-0 overflow-hidden">
                  <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-4">
                        <div className="flex-shrink-0">
                          <Shield className="h-8 w-8 text-orange-200" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xl font-semibold mb-2">Need Immediate Help?</h3>
                          <p className="text-orange-100 mb-4 text-sm sm:text-base">
                            If you're experiencing a mental health crisis, don't hesitate to reach out for immediate support.
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            <Button 
                              onClick={() => handleQuickAction(quickActions[0])}
                              className="bg-white text-orange-600 hover:bg-gray-100 w-full justify-start"
                              size="sm"
                            >
                              <Bot className="h-4 w-4 mr-2" />
                              Chat Now
                            </Button>
                            <Button 
                              onClick={() => handleQuickAction(quickActions[1])}
                              variant="outline" 
                              className="border-white text-white hover:bg-white hover:text-orange-600 w-full justify-start"
                              size="sm"
                            >
                              <Brain className="h-4 w-4 mr-2" />
                              AI Coach
                            </Button>
                            <Button 
                              onClick={() => handleQuickAction(quickActions[2])}
                              variant="outline" 
                              className="border-white text-white hover:bg-white hover:text-orange-600 w-full justify-start"
                              size="sm"
                            >
                              <Calendar className="h-4 w-4 mr-2" />
                              Emergency Session
                            </Button>
                            <Button 
                              onClick={() => handleQuickAction(quickActions[4])}
                              variant="outline" 
                              className="border-white text-white hover:bg-white hover:text-orange-600 w-full justify-start"
                              size="sm"
                            >
                              <MapPin className="h-4 w-4 mr-2" />
                              Find Help Nearby
                            </Button>
                            <Button 
                              variant="outline" 
                              className="border-white text-white hover:bg-white hover:text-orange-600 w-full justify-start"
                              onClick={() => window.open('tel:988', '_blank')}
                              size="sm"
                            >
                              <Phone className="h-4 w-4 mr-2" />
                              Call 988
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </ThemeProvider>
  )
}

export default DashboardPage
