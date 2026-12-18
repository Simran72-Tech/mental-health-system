"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Sidebar } from "@/components/counsellorsidebar"
import { Header } from "@/components/counsellorheader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts"
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Users, 
  BarChart3, 
  PieChartIcon, 
  RefreshCw, 
  Search,
  Filter,
  Eye,
  Calendar,
  Activity,
  Brain,
  Heart,
  Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { useToast } from "@/components/ui/use-toast"

interface ScreeningResult {
  id: string
  student_id: string
  counsellor_id?: string
  screening_date: string
  anxiety_score: number
  depression_score: number
  stress_score: number
  overall_risk: "low" | "medium" | "high" | "critical"
  completed: boolean
  screening_type: string
  notes?: string
  recommendations?: string
  follow_up_required: boolean
  follow_up_date?: string
  created_at: string
  updated_at: string
  completed_at?: string
  student_name?: string
  student_email?: string
  counsellor_name?: string
}

interface WeeklyTrend {
  week_start: string
  week_number: number
  total_screenings: number
  avg_anxiety: number
  avg_depression: number
  avg_stress: number
  low_risk_count: number
  medium_risk_count: number
  high_risk_count: number
  critical_risk_count: number
}

const CHART_COLORS = {
  primary: "#3b82f6",
  anxiety: "#8b5cf6",
  depression: "#f97316", 
  stress: "#ef4444",
  lowRisk: "#10b981",
  mediumRisk: "#f59e0b",
  highRisk: "#ef4444",
  criticalRisk: "#dc2626",
}

export default function ScreeningPage() {
  const [screeningData, setScreeningData] = useState<ScreeningResult[]>([])
  const [weeklyTrends, setWeeklyTrends] = useState<WeeklyTrend[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [timeFilter, setTimeFilter] = useState("week")
  const [riskFilter, setRiskFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [animationComplete, setAnimationComplete] = useState(false)
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setAnimationComplete(true), 500)
    return () => clearTimeout(timer)
  }, [])

  // Fetch screening data from Supabase
  const fetchScreeningData = async () => {
    try {
      setLoading(true)
      
      // Determine date filter based on timeFilter
      let dateFilter = new Date()
      if (timeFilter === 'week') {
        dateFilter.setDate(dateFilter.getDate() - 7)
      } else if (timeFilter === 'month') {
        dateFilter.setMonth(dateFilter.getMonth() - 1)
      } else if (timeFilter === 'quarter') {
        dateFilter.setMonth(dateFilter.getMonth() - 3)
      }

      const { data, error } = await supabase
        .from('mental_health_screenings')
        .select(`
          *,
          student:student_id (
            id,
            full_name,
            email
          ),
          counsellor:counsellor_id (
            id,
            full_name
          )
        `)
        .gte('screening_date', dateFilter.toISOString().split('T')[0])
        .order('screening_date', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching screening data:', error)
        toast({
          title: "Error",
          description: "Failed to load screening data",
          variant: "destructive",
        })
        return
      }

      // Transform data
      const transformedData = (data || []).map((screening: any) => ({
        id: screening.id,
        student_id: screening.student_id,
        counsellor_id: screening.counsellor_id,
        screening_date: screening.screening_date,
        anxiety_score: screening.anxiety_score,
        depression_score: screening.depression_score,
        stress_score: screening.stress_score,
        overall_risk: screening.overall_risk,
        completed: screening.completed,
        screening_type: screening.screening_type,
        notes: screening.notes,
        recommendations: screening.recommendations,
        follow_up_required: screening.follow_up_required,
        follow_up_date: screening.follow_up_date,
        created_at: screening.created_at,
        updated_at: screening.updated_at,
        completed_at: screening.completed_at,
        student_name: screening.student?.full_name,
        student_email: screening.student?.email,
        counsellor_name: screening.counsellor?.full_name,
      }))

      setScreeningData(transformedData)

    } catch (error: any) {
      console.error('Error in fetchScreeningData:', error)
      toast({
        title: "Error",
        description: "Failed to load screening data",
        variant: "destructive",
      })
    }
  }

  // Fetch weekly trends
  const fetchWeeklyTrends = async () => {
    try {
      const { data, error } = await supabase
        .from('weekly_screening_trends')
        .select('*')
        .limit(8)
        .order('week_start', { ascending: true })

      if (error) {
        console.error('Error fetching weekly trends:', error)
        return
      }

      // Transform data for chart
      const transformedTrends = (data || []).map((trend: any) => ({
        week: `Week ${trend.week_number}`,
        anxiety: trend.avg_anxiety,
        depression: trend.avg_depression,
        stress: trend.avg_stress,
        total: trend.total_screenings
      }))

      setWeeklyTrends(transformedTrends)

    } catch (error: any) {
      console.error('Error in fetchWeeklyTrends:', error)
    } finally {
      setLoading(false)
    }
  }

  // Real-time subscription
  useEffect(() => {
    fetchScreeningData()
    fetchWeeklyTrends()

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('screening_changes')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'mental_health_screenings' 
        }, 
        (payload) => {
          console.log('Real-time screening update:', payload)
          fetchScreeningData()
          fetchWeeklyTrends()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [timeFilter])

  // Filter data
  const filteredData = screeningData.filter((result) => {
    const matchesSearch = 
      result.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.student_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.id.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRisk = riskFilter === "all" || result.overall_risk === riskFilter
    const matchesType = typeFilter === "all" || result.screening_type === typeFilter
    
    return matchesSearch && matchesRisk && matchesType
  })

  const isDark = mounted && resolvedTheme === "dark"

  const getRiskBadgeStyle = (risk: string) => {
    switch (risk) {
      case "critical":
        return "bg-red-600 text-white hover:bg-red-700 shadow-red-200"
      case "high":
        return "bg-red-500 text-white hover:bg-red-600 shadow-red-200"
      case "medium":
        return "bg-orange-500 text-white hover:bg-orange-600 shadow-orange-200"
      case "low":
        return "bg-green-500 text-white hover:bg-green-600 shadow-green-200"
      default:
        return "bg-gray-500 text-white hover:bg-gray-600"
    }
  }

  const getScoreColor = (score: number) => {
    if (isDark) {
      if (score >= 80) return "text-red-400 font-bold"
      if (score >= 65) return "text-orange-400 font-bold"
      if (score >= 50) return "text-yellow-400 font-semibold"
      return "text-green-400 font-medium"
    } else {
      if (score >= 80) return "text-red-600 font-bold"
      if (score >= 65) return "text-orange-600 font-bold"
      if (score >= 50) return "text-yellow-600 font-semibold"
      return "text-green-600 font-medium"
    }
  }

  // Calculate statistics
  const stats = {
    totalScreenings: screeningData.length,
    highRiskCases: screeningData.filter(s => s.overall_risk === 'high' || s.overall_risk === 'critical').length,
    criticalCases: screeningData.filter(s => s.overall_risk === 'critical').length,
    followUpRequired: screeningData.filter(s => s.follow_up_required).length,
    avgAnxiety: screeningData.length > 0 ? Math.round(screeningData.reduce((sum, item) => sum + item.anxiety_score, 0) / screeningData.length) : 0,
    avgDepression: screeningData.length > 0 ? Math.round(screeningData.reduce((sum, item) => sum + item.depression_score, 0) / screeningData.length) : 0,
    avgStress: screeningData.length > 0 ? Math.round(screeningData.reduce((sum, item) => sum + item.stress_score, 0) / screeningData.length) : 0,
    completionRate: screeningData.length > 0 ? Math.round((screeningData.filter(s => s.completed).length / screeningData.length) * 100) : 0
  }

  // Risk distribution for pie chart
  const riskDistribution = [
    { 
      name: "Low Risk", 
      value: screeningData.filter(s => s.overall_risk === 'low').length,
      color: CHART_COLORS.lowRisk 
    },
    { 
      name: "Medium Risk", 
      value: screeningData.filter(s => s.overall_risk === 'medium').length,
      color: CHART_COLORS.mediumRisk 
    },
    { 
      name: "High Risk", 
      value: screeningData.filter(s => s.overall_risk === 'high').length,
      color: CHART_COLORS.highRisk 
    },
    { 
      name: "Critical Risk", 
      value: screeningData.filter(s => s.overall_risk === 'critical').length,
      color: CHART_COLORS.criticalRisk 
    },
  ].filter(item => item.value > 0)

  // Custom tooltip styles
  const tooltipStyle = {
    backgroundColor: isDark ? '#1f2937' : 'white',
    border: 'none',
    borderRadius: '8px',
    boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.1)',
    color: isDark ? '#f9fafb' : '#111827'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!mounted) {
    return <div className="flex h-screen bg-background" />
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <RefreshCw className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">Loading screening data...</p>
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
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Mental Health Screening Analytics</h1>
                <p className="text-muted-foreground">
                  Comprehensive mental health screening data and insights ({filteredData.length} of {screeningData.length} screenings)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => {
                    fetchScreeningData()
                    fetchWeeklyTrends()
                  }}
                  variant="outline"
                  disabled={loading}
                  className="border-primary/20 hover:bg-primary/5"
                >
                  <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                  Refresh
                </Button>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64 bg-background/50 border-border/50 focus:bg-background"
                  />
                </div>
                <Select value={timeFilter} onValueChange={setTimeFilter}>
                  <SelectTrigger className="w-32 bg-card">
                    <Calendar className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-40 bg-card">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk Levels</SelectItem>
                    <SelectItem value="critical">Critical Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className={cn(
                "hover:shadow-md transition-all duration-300 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Screenings</CardTitle>
                  <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{stats.totalScreenings}</div>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                    {timeFilter === 'week' ? 'This week' : timeFilter === 'month' ? 'This month' : 'This quarter'}
                  </p>
                </CardContent>
              </Card>

              <Card className={cn(
                "hover:shadow-md transition-all duration-300 delay-100 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Critical/High Risk</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{stats.highRiskCases}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.criticalCases} critical cases
                  </p>
                </CardContent>
              </Card>

              <Card className={cn(
                "hover:shadow-md transition-all duration-300 delay-200 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg Anxiety Score</CardTitle>
                  <Brain className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className={cn("text-2xl font-bold", getScoreColor(stats.avgAnxiety))}>
                    {stats.avgAnxiety}
                  </div>
                  <p className="text-xs text-muted-foreground">Out of 100</p>
                </CardContent>
              </Card>

              <Card className={cn(
                "hover:shadow-md transition-all duration-300 delay-300 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Follow-up Required</CardTitle>
                  <Activity className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{stats.followUpRequired}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.completionRate}% completion rate
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Weekly Trends Chart */}
              <Card className={cn(
                "transition-all duration-500 delay-400 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader>
                  <CardTitle className="text-foreground">Weekly Screening Trends</CardTitle>
                  <CardDescription className="text-muted-foreground">Average scores over recent weeks</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weeklyTrends}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#f0f0f0'} />
                        <XAxis 
                          dataKey="week" 
                          tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis 
                          tick={{ fontSize: 12, fill: isDark ? '#9ca3af' : '#6b7280' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line
                          type="monotone"
                          dataKey="anxiety"
                          stroke={CHART_COLORS.anxiety}
                          strokeWidth={3}
                          dot={{ fill: CHART_COLORS.anxiety, strokeWidth: 2, r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="depression"
                          stroke={CHART_COLORS.depression}
                          strokeWidth={3}
                          dot={{ fill: CHART_COLORS.depression, strokeWidth: 2, r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="stress"
                          stroke={CHART_COLORS.stress}
                          strokeWidth={3}
                          dot={{ fill: CHART_COLORS.stress, strokeWidth: 2, r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-8 mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: CHART_COLORS.anxiety }} />
                      <span className="text-sm font-medium text-muted-foreground">Anxiety</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: CHART_COLORS.depression }} />
                      <span className="text-sm font-medium text-muted-foreground">Depression</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: CHART_COLORS.stress }} />
                      <span className="text-sm font-medium text-muted-foreground">Stress</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Distribution Chart */}
              <Card className={cn(
                "transition-all duration-500 delay-500 bg-card border",
                animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
              )}>
                <CardHeader>
                  <CardTitle className="text-foreground">Risk Level Distribution</CardTitle>
                  <CardDescription className="text-muted-foreground">Current risk assessment breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {riskDistribution.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color} 
                              stroke={isDark ? '#1f2937' : 'white'}
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-4 pt-4 border-t border-border flex-wrap">
                    {riskDistribution.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm text-muted-foreground">
                          {item.name}: {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Individual Results */}
            <Card className={cn(
              "transition-all duration-500 delay-600 bg-card border",
              animationComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
            )}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Recent Screening Results</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Individual screening data and risk assessments
                    </CardDescription>
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-40 bg-background/50">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="anxiety">Anxiety</SelectItem>
                      <SelectItem value="depression">Depression</SelectItem>
                      <SelectItem value="stress">Stress</SelectItem>
                      <SelectItem value="crisis">Crisis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredData.slice(0, 10).map((result, index) => (
                    <div
                      key={result.id}
                      className={cn(
                        "flex items-center justify-between p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border",
                        isDark 
                          ? "bg-card text-card-foreground border-border" 
                          : "bg-white text-gray-900 border-gray-200",
                        animationComplete ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4",
                      )}
                      style={{ animationDelay: `${700 + index * 100}ms` }}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn("font-bold text-lg", isDark ? "text-foreground" : "text-gray-900")}>
                          {result.student_name || `Student ${result.student_id.slice(0, 8)}`}
                        </div>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-sm font-medium border",
                          isDark ? "bg-accent text-accent-foreground border-border" : "bg-gray-100 text-gray-700 border-gray-300"
                        )}>
                          {formatDate(result.screening_date)}
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {result.screening_type}
                        </Badge>
                        <Badge className={cn("font-semibold px-3 py-1 shadow-lg", getRiskBadgeStyle(result.overall_risk))}>
                          {result.overall_risk} risk
                        </Badge>
                        {result.follow_up_required && (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                            Follow-up Required
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-8">
                        <div className="text-center">
                          <div className={cn("text-2xl font-bold", getScoreColor(result.anxiety_score))}>
                            {result.anxiety_score}
                          </div>
                          <div className={cn("text-sm mt-1", isDark ? "text-muted-foreground" : "text-gray-600")}>
                            Anxiety
                          </div>
                        </div>
                        <div className="text-center">
                          <div className={cn("text-2xl font-bold", getScoreColor(result.depression_score))}>
                            {result.depression_score}
                          </div>
                          <div className={cn("text-sm mt-1", isDark ? "text-muted-foreground" : "text-gray-600")}>
                            Depression
                          </div>
                        </div>
                        <div className="text-center">
                          <div className={cn("text-2xl font-bold", getScoreColor(result.stress_score))}>
                            {result.stress_score}
                          </div>
                          <div className={cn("text-sm mt-1", isDark ? "text-muted-foreground" : "text-gray-600")}>
                            Stress
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className={cn(
                            "font-semibold transition-all",
                            isDark 
                              ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" 
                              : "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                          )}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Show more button */}
                {filteredData.length > 10 && (
                  <div className="mt-6 text-center">
                    <Button variant="outline" className="w-full">
                      Show {filteredData.length - 10} more results
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Empty State */}
            {filteredData.length === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <Brain className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold text-foreground mb-2">No screening results found</h3>
                  <p className="text-muted-foreground">
                    {searchTerm || riskFilter !== "all" || typeFilter !== "all"
                      ? "Try adjusting your search or filter criteria"
                      : "No screening results available for the selected time period"}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
