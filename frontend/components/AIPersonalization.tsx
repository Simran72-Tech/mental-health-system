"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"  // Using your existing Progress component
import { 
  Brain,
  Sparkles,
  Trophy,
  Calendar,
  Clock,
  Target,
  Zap,
  Award,
  Star,
  Flame,
  CheckCircle,
  TrendingUp,
  Loader2,
  AlertCircle,
  Play,
  Pause,
  SkipForward,
  Activity,
  Heart,
  Users
} from 'lucide-react'

interface UserProfile {
  user_id: string
  stress_level: number
  sleep_hours: number
  study_hours: number
  social_interaction: number
  exercise_frequency: number
  mood_rating: number
  anxiety_level: number
  productivity_score: number
  today_date: string
}

interface ScheduleItem {
  start_hour: number
  activity: string
  duration_min: number
  end_hour_float: number
}

interface RecommendationResponse {
  cluster: number
  recommended_activities: string[]
  schedule: ScheduleItem[]
  points: number
  streak: number
  streak_badge: string
}

interface GamificationProfile {
  points: number
  streak: number
  badges: string[]
  last_completion_date: string | null
}

const AIPersonalization: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    user_id: 'demo_user',
    stress_level: 5,
    sleep_hours: 7,
    study_hours: 6,
    social_interaction: 3,
    exercise_frequency: 2,
    mood_rating: 6,
    anxiety_level: 4,
    productivity_score: 5,
    today_date: new Date().toISOString().split('T')[0]
  })
  
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null)
  const [gamificationProfile, setGamificationProfile] = useState<GamificationProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set())
  const [currentTime] = useState(new Date().getHours())

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  // Load gamification profile on component mount
  useEffect(() => {
    loadGamificationProfile()
  }, [])

  const loadGamificationProfile = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/ai/profile/${profile.user_id}`)
      if (response.ok) {
        const data = await response.json()
        setGamificationProfile(data)
      }
    } catch (error) {
      console.error('Failed to load gamification profile:', error)
    }
  }

  const getRecommendations = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${apiUrl}/api/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile)
      })
      
      if (!response.ok) {
        if (response.status === 503) {
          throw new Error('AI system is currently unavailable. Please try again later.')
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data: RecommendationResponse = await response.json()
      setRecommendations(data)
      setGamificationProfile({
        points: data.points,
        streak: data.streak,
        badges: [],
        last_completion_date: null
      })
      
    } catch (err: any) {
      console.error('Recommendation error:', err)
      setError(err.message || 'Failed to get AI recommendations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const completeActivity = async (activity: string) => {
    try {
      const response = await fetch(`${apiUrl}/api/ai/complete-activity/${profile.user_id}?activity=${activity}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCompletedActivities(prev => new Set([...prev, activity]))
        
        // Update gamification profile
        if (gamificationProfile) {
          setGamificationProfile({
            ...gamificationProfile,
            points: data.total_points
          })
        }
        
        // Show success feedback
        setError(null)
        
      }
    } catch (error) {
      console.error('Failed to complete activity:', error)
      setError('Failed to complete activity. Please try again.')
    }
  }

  const formatTime = (hour: number) => {
    const h = Math.floor(hour)
    const m = Math.round((hour - h) * 60)
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
  }

  const getActivityIcon = (activity: string) => {
    switch (activity) {
      case 'meditation': return '🧘'
      case 'light_exercise': return '🚶'
      case 'study_break': return '☕'
      case 'social_call': return '📞'
      case 'deep_breathing': return '🫁'
      case 'nature_walk': return '🌳'
      case 'power_nap': return '😴'
      case 'journaling': return '📔'
      default: return '✨'
    }
  }

  const getActivityDescription = (activity: string) => {
    switch (activity) {
      case 'meditation': return 'Practice mindfulness and reduce stress'
      case 'light_exercise': return 'Get your body moving with gentle exercise'
      case 'study_break': return 'Take a productive break from studying'
      case 'social_call': return 'Connect with friends or family'
      case 'deep_breathing': return 'Practice breathing exercises for anxiety'
      case 'nature_walk': return 'Get fresh air and connect with nature'
      case 'power_nap': return 'Rest and recharge with a short nap'
      case 'journaling': return 'Reflect and process your thoughts'
      default: return 'Recommended wellness activity'
    }
  }

  const getBadgeIcon = (badge: string) => {
    if (badge.includes('Eternal')) return '🔥'
    if (badge.includes('Platinum')) return '🏆'
    if (badge.includes('Diamond')) return '💎'
    if (badge.includes('Golden')) return '🥇'
    if (badge.includes('Silver')) return '🥈'
    if (badge.includes('Bronze')) return '🥉'
    return '⭐'
  }

  const getCurrentScheduleItem = () => {
    if (!recommendations?.schedule) return null
    return recommendations.schedule.find(item => 
      item.start_hour <= currentTime && currentTime < item.end_hour_float
    )
  }

  const getNextScheduleItem = () => {
    if (!recommendations?.schedule) return null
    return recommendations.schedule.find(item => item.start_hour > currentTime)
  }

  const getWellnessScore = () => {
    const factors = [
      { name: 'Stress', value: 11 - profile.stress_level, weight: 1.2 },
      { name: 'Sleep', value: Math.min(profile.sleep_hours / 8 * 10, 10), weight: 1.1 },
      { name: 'Mood', value: profile.mood_rating, weight: 1.3 },
      { name: 'Anxiety', value: 11 - profile.anxiety_level, weight: 1.2 },
      { name: 'Productivity', value: profile.productivity_score, weight: 1.0 },
      { name: 'Social', value: profile.social_interaction * 2, weight: 0.8 },
      { name: 'Exercise', value: Math.min(profile.exercise_frequency / 7 * 10, 10), weight: 1.0 }
    ]

    const totalWeightedScore = factors.reduce((sum, factor) => sum + (factor.value * factor.weight), 0)
    const totalWeight = factors.reduce((sum, factor) => sum + factor.weight, 0)
    
    return Math.round((totalWeightedScore / totalWeight) * 10) / 10
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Brain className="h-6 w-6 mr-2 text-purple-600" />
            AI Personal Wellness Coach
          </h2>
          <p className="text-muted-foreground">Get personalized recommendations based on your wellness profile</p>
        </div>
        <Badge variant="outline" className="bg-purple-50 text-purple-700">
          <Sparkles className="h-3 w-3 mr-1" />
          AI Powered
        </Badge>
      </div>

      {/* Wellness Score Overview */}
      <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-full">
                <Heart className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Overall Wellness Score</h3>
                <p className="text-blue-100">Based on your current profile</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{getWellnessScore()}/10</div>
              <div className="text-sm text-blue-200">Wellness Score</div>
            </div>
          </div>
          
          <div className="mt-4">
            <Progress value={getWellnessScore() * 10} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Gamification Profile */}
      {gamificationProfile && (
        <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-full">
                  <Trophy className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">Wellness Journey</h3>
                  <p className="text-emerald-100">Keep up the great work!</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{gamificationProfile.points}</div>
                <div className="text-sm text-emerald-200">Total Points</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">Daily Streak</span>
                  <Flame className="h-5 w-5 text-orange-300" />
                </div>
                <div className="text-2xl font-bold mt-1">{gamificationProfile.streak} days</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">Achievements</span>
                  <Award className="h-5 w-5 text-yellow-300" />
                </div>
                <div className="text-2xl font-bold mt-1">{gamificationProfile.badges.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Wellness Profile Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Your Wellness Profile
          </CardTitle>
          <CardDescription>
            Tell us about your current state to get personalized recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Input Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium">Stress Level</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={profile.stress_level}
                onChange={(e) => setProfile({...profile, stress_level: parseInt(e.target.value) || 1})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low (1)</span>
                <span>High (10)</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Sleep Hours</label>
              <Input
                type="number"
                min="4"
                max="12"
                step="0.5"
                value={profile.sleep_hours}
                onChange={(e) => setProfile({...profile, sleep_hours: parseFloat(e.target.value) || 7})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>4h</span>
                <span>12h</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Study Hours</label>
              <Input
                type="number"
                min="2"
                max="12"
                step="0.5"
                value={profile.study_hours}
                onChange={(e) => setProfile({...profile, study_hours: parseFloat(e.target.value) || 6})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>2h</span>
                <span>12h</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Social Interaction</label>
              <Input
                type="number"
                min="1"
                max="5"
                value={profile.social_interaction}
                onChange={(e) => setProfile({...profile, social_interaction: parseInt(e.target.value) || 3})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low (1)</span>
                <span>High (5)</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Exercise (days/week)</label>
              <Input
                type="number"
                min="0"
                max="7"
                value={profile.exercise_frequency}
                onChange={(e) => setProfile({...profile, exercise_frequency: parseInt(e.target.value) || 2})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0 days</span>
                <span>7 days</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Mood Rating</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={profile.mood_rating}
                onChange={(e) => setProfile({...profile, mood_rating: parseInt(e.target.value) || 6})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low (1)</span>
                <span>High (10)</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Anxiety Level</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={profile.anxiety_level}
                onChange={(e) => setProfile({...profile, anxiety_level: parseInt(e.target.value) || 4})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low (1)</span>
                <span>High (10)</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium">Productivity Score</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={profile.productivity_score}
                onChange={(e) => setProfile({...profile, productivity_score: parseInt(e.target.value) || 5})}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low (1)</span>
                <span>High (10)</span>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={getRecommendations} 
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700"
            size="lg"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Get Personalized AI Recommendations
          </Button>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Current Activity Spotlight */}
      {recommendations && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-green-800 flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Right Now ({formatTime(currentTime)})
                </h3>
                {getCurrentScheduleItem() ? (
                  <div className="flex items-center space-x-3 mt-3">
                    <span className="text-4xl">{getActivityIcon(getCurrentScheduleItem()!.activity)}</span>
                    <div className="flex-1">
                      <p className="font-medium capitalize text-green-700 text-lg">
                        {getCurrentScheduleItem()!.activity.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-green-600">
                        {getCurrentScheduleItem()!.duration_min} minutes • Ends at {formatTime(getCurrentScheduleItem()!.end_hour_float)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {getActivityDescription(getCurrentScheduleItem()!.activity)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3">
                    <p className="text-green-600">No scheduled activity right now.</p>
                    <p className="text-sm text-gray-600">Great time to relax or work on other tasks! 😌</p>
                    {getNextScheduleItem() && (
                      <p className="text-sm text-blue-600 mt-2">
                        Next: {getActivityIcon(getNextScheduleItem()!.activity)} {getNextScheduleItem()!.activity.replace('_', ' ')} at {formatTime(getNextScheduleItem()!.start_hour)}
                      </p>
                    )}
                  </div>
                )}
              </div>
              
              {getCurrentScheduleItem() && (
                <Button
                  onClick={() => completeActivity(getCurrentScheduleItem()!.activity)}
                  disabled={completedActivities.has(getCurrentScheduleItem()!.activity)}
                  className="bg-green-600 hover:bg-green-700 ml-4"
                  size="lg"
                >
                  {completedActivities.has(getCurrentScheduleItem()!.activity) ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Completed ✨
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Activity
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Recommendations Grid */}
      {recommendations && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recommended Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Recommended Activities
              </CardTitle>
              <CardDescription>
                Personalized for your wellness profile (Cluster {recommendations.cluster})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.recommended_activities.map((activity, index) => (
                  <div key={activity} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3 flex-1">
                      <span className="text-3xl">{getActivityIcon(activity)}</span>
                      <div className="flex-1">
                        <p className="font-medium capitalize">{activity.replace('_', ' ')}</p>
                        <p className="text-sm text-gray-500">
                          {getActivityDescription(activity)}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => completeActivity(activity)}
                      disabled={completedActivities.has(activity)}
                      size="sm"
                      variant={completedActivities.has(activity) ? "secondary" : "default"}
                    >
                      {completedActivities.has(activity) ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Optimized Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Your Optimized Schedule
              </CardTitle>
              <CardDescription>
                AI-generated schedule for today
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-2">
                  {recommendations.schedule.map((item, index) => (
                    <div 
                      key={index} 
                      className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                        item.start_hour <= currentTime && currentTime < item.end_hour_float
                          ? 'bg-green-100 border-l-4 border-green-500 shadow-sm'
                          : item.start_hour > currentTime
                          ? 'bg-blue-50 border-l-4 border-blue-300'
                          : 'bg-gray-100 opacity-60 border-l-4 border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        <span className="text-2xl">{getActivityIcon(item.activity)}</span>
                        <div className="flex-1">
                          <p className="font-medium">
                            {formatTime(item.start_hour)} - {formatTime(item.end_hour_float)}
                          </p>
                          <p className="text-sm text-gray-600 capitalize">
                            {item.activity.replace('_', ' ')} ({item.duration_min} min)
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        {item.start_hour <= currentTime && currentTime < item.end_hour_float && (
                          <Badge className="bg-green-500 text-white">Now</Badge>
                        )}
                        {item.start_hour === getNextScheduleItem()?.start_hour && (
                          <Badge variant="outline" className="border-blue-500 text-blue-600">Next</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Achievement Badge Display */}
      {recommendations && recommendations.streak_badge !== "No badge" && (
        <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-white/20 rounded-full">
                <span className="text-4xl">{getBadgeIcon(recommendations.streak_badge)}</span>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-semibold">🎉 Achievement Unlocked!</h3>
                <p className="text-orange-100 text-lg">
                  You've earned the <strong>{recommendations.streak_badge}</strong> badge!
                </p>
                <p className="text-sm text-orange-200 mt-2">
                  Amazing work! You've maintained your wellness routine for {recommendations.streak} consecutive days!
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold">{recommendations.streak}</div>
                <div className="text-sm text-orange-200">Day Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default AIPersonalization
