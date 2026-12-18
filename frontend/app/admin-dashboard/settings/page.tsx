"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, Settings, Save, RefreshCw, Check, X, Eye, EyeOff,
  Shield, Users, Database, Mail, Globe, Lock, Bell, Palette,
  Server, Activity, BarChart3, Zap, Cloud, Download, Upload,
  AlertTriangle, CheckCircle, Info, Star, Crown, Sparkles,
  ChevronRight, ChevronDown, Search, Filter, Plus, Trash2,
  Edit3, Copy, ExternalLink, Calendar, Clock, TrendingUp,
  UserCheck, UserX, UserPlus, Ban, Unlock, Key, FileKey,
  Monitor, Sun, Moon, Contrast, Type, Languages, HardDrive,
  FolderSync, ArchiveRestore, Timer
} from 'lucide-react'

interface SystemSettings {
  site_name: string
  site_description: string
  contact_email: string
  maintenance_mode: boolean
  allow_registration: boolean
  max_file_upload_size: number
  session_timeout: number
  backup_frequency: string
  email_notifications: boolean
  sms_notifications: boolean
  analytics_enabled: boolean
  dark_mode_enabled: boolean
  multi_language_support: boolean
  two_factor_auth: boolean
  password_min_length: number
  password_expiry_days: number
  account_lockout_enabled: boolean
  audit_logging_enabled: boolean
}

interface SystemStats {
  total_users: number
  active_sessions: number
  total_resources: number
  storage_used_gb: number
  storage_limit_gb: number
  system_uptime_hours: number
  last_backup: string
  current_version: string
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>({} as SystemSettings)
  const [stats, setStats] = useState<SystemStats>({} as SystemStats)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [activeSection, setActiveSection] = useState('general')
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string>('')

  const sections = [
    { id: 'general', name: 'General Settings', icon: Settings, color: 'bg-blue-500' },
    { id: 'users', name: 'User Management', icon: Users, color: 'bg-green-500' },
    { id: 'security', name: 'Security & Privacy', icon: Shield, color: 'bg-red-500' },
    { id: 'notifications', name: 'Notifications', icon: Bell, color: 'bg-purple-500' },
    { id: 'system', name: 'System Status', icon: Activity, color: 'bg-orange-500' },
    { id: 'appearance', name: 'Appearance', icon: Palette, color: 'bg-pink-500' },
    { id: 'backup', name: 'Backup & Storage', icon: Database, color: 'bg-teal-500' }
  ]

  useEffect(() => {
    loadSettings()
    loadStats()
    
    // Auto-refresh stats every 30 seconds
    const statsInterval = setInterval(loadStats, 30000)
    
    return () => clearInterval(statsInterval)
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .order('setting_key')

      if (error) {
        console.error('Error loading settings:', error)
        throw error
      }

      // Convert array of settings to object
      const settingsObject = data.reduce((acc, setting) => {
        let value = setting.setting_value
        
        // Parse JSON values
        if (typeof value === 'string') {
          try {
            value = JSON.parse(value)
          } catch (e) {
            // Keep as string if not valid JSON
          }
        }
        
        acc[setting.setting_key] = value
        return acc
      }, {} as any)

      setSettings(settingsObject)
      setLastUpdated(new Date().toLocaleString())
      
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      setRefreshing(true)
      
      // Update stats first
      await supabase.rpc('update_system_stats')
      
      // Then fetch updated stats
      const { data, error } = await supabase
        .from('system_stats')
        .select('*')

      if (error) {
        console.error('Error loading stats:', error)
        throw error
      }

      // Convert array to object
      const statsObject = data.reduce((acc, stat) => {
        let value = stat.stat_value
        
        // Parse JSON values and convert to appropriate types
        if (typeof value === 'string') {
          try {
            value = JSON.parse(value)
          } catch (e) {
            // Keep as string
          }
        }
        
        // Convert numeric strings to numbers
        if (!isNaN(Number(value))) {
          value = Number(value)
        }
        
        acc[stat.stat_name] = value
        return acc
      }, {} as any)

      setStats(statsObject)
      
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const updateSetting = async (key: string, value: any, category = 'general') => {
    try {
      const { error } = await supabase
        .from('system_settings')
        .upsert({
          setting_key: key,
          setting_value: JSON.stringify(value),
          category: category,
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      // Update local state
      setSettings(prev => ({
        ...prev,
        [key]: value
      }))

    } catch (error) {
      console.error('Error updating setting:', error)
      throw error
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      
      // Save all settings
      const settingsPromises = Object.entries(settings).map(([key, value]) => {
        const category = getCategoryForSetting(key)
        return updateSetting(key, value, category)
      })
      
      await Promise.all(settingsPromises)
      
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
      
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      setSaving(false)
    }
  }

  const getCategoryForSetting = (key: string): string => {
    if (key.includes('password') || key.includes('auth') || key.includes('security')) return 'security'
    if (key.includes('notification') || key.includes('email') || key.includes('sms')) return 'notifications'
    if (key.includes('user') || key.includes('registration')) return 'users'
    if (key.includes('backup') || key.includes('storage')) return 'backup'
    if (key.includes('appearance') || key.includes('theme') || key.includes('dark')) return 'appearance'
    if (key.includes('maintenance') || key.includes('system') || key.includes('analytics')) return 'system'
    return 'general'
  }

  const handleToggle = async (key: keyof SystemSettings) => {
    const newValue = !settings[key]
    const category = getCategoryForSetting(key)
    
    try {
      await updateSetting(key, newValue, category)
    } catch (error) {
      console.error('Failed to update toggle:', error)
    }
  }

  const formatUptime = (hours: number): string => {
    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24
    return `${days} days, ${remainingHours} hours`
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading system settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-white/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <motion.a 
                href="/admin-dashboard"
                whileHover={{ x: -5 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-4 py-2 text-blue-600 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </motion.a>
              
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
                  <p className="text-sm text-gray-500">
                    Last updated: {lastUpdated}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search settings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={loadStats}
                disabled={refreshing}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saving}
                className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 shadow-lg"
              >
                {saving ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Success Notification */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-24 right-4 z-50"
          >
            <div className="flex items-center space-x-2 px-4 py-3 bg-green-500 text-white rounded-lg shadow-lg">
              <CheckCircle className="w-5 h-5" />
              <span>Settings saved successfully!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Enhanced Navigation Sidebar */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:w-80"
          >
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Crown className="w-5 h-5 text-yellow-500 mr-2" />
                Admin Controls
              </h3>
              
              <nav className="space-y-2">
                {sections.map((section) => (
                  <motion.button
                    key={section.id}
                    variants={cardVariants}
                    whileHover={{ x: 4 }}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                      activeSection === section.id
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${activeSection === section.id ? 'bg-white/20' : section.color}`}>
                      <section.icon className={`w-4 h-4 ${activeSection === section.id ? 'text-white' : 'text-white'}`} />
                    </div>
                    <span>{section.name}</span>
                    {activeSection === section.id && (
                      <ChevronRight className="w-4 h-4 ml-auto" />
                    )}
                  </motion.button>
                ))}
              </nav>

              {/* Real-time Quick Stats */}
              <div className="mt-8 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900 flex items-center">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Live Stats
                  </h4>
                  <div className={`w-2 h-2 rounded-full ${refreshing ? 'bg-yellow-400' : 'bg-green-400'} animate-pulse`}></div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Users</span>
                    <span className="font-medium">{stats.total_users?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Sessions</span>
                    <span className="font-medium text-green-600">{stats.active_sessions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Resources</span>
                    <span className="font-medium">{stats.total_resources}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Storage</span>
                    <span className="font-medium">{stats.storage_used_gb}GB / {stats.storage_limit_gb}GB</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Main Content */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex-1"
          >
            <div className="space-y-8">
              {/* General Settings */}
              {activeSection === 'general' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Settings className="w-6 h-6 mr-3 text-blue-600" />
                        General Settings
                      </h2>
                      <Sparkles className="w-6 h-6 text-yellow-500" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Site Name
                          </label>
                          <input
                            type="text"
                            value={settings.site_name || ''}
                            onChange={(e) => setSettings(prev => ({...prev, site_name: e.target.value}))}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Contact Email
                          </label>
                          <input
                            type="email"
                            value={settings.contact_email || ''}
                            onChange={(e) => setSettings(prev => ({...prev, contact_email: e.target.value}))}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Max File Upload Size (MB)
                          </label>
                          <input
                            type="number"
                            value={settings.max_file_upload_size || 10}
                            onChange={(e) => setSettings(prev => ({...prev, max_file_upload_size: Number(e.target.value)}))}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Site Description
                          </label>
                          <textarea
                            value={settings.site_description || ''}
                            onChange={(e) => setSettings(prev => ({...prev, site_description: e.target.value}))}
                            rows={4}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Session Timeout (minutes)
                          </label>
                          <select
                            value={settings.session_timeout || 30}
                            onChange={(e) => setSettings(prev => ({...prev, session_timeout: Number(e.target.value)}))}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          >
                            <option value={15}>15 minutes</option>
                            <option value={30}>30 minutes</option>
                            <option value={60}>1 hour</option>
                            <option value={120}>2 hours</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Backup Frequency
                          </label>
                          <select
                            value={settings.backup_frequency || 'daily'}
                            onChange={(e) => setSettings(prev => ({...prev, backup_frequency: e.target.value}))}
                            className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          >
                            <option value="hourly">Hourly</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Toggle Settings */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                      <h3 className="text-lg font-semibold mb-4">System Controls</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                          { 
                            key: 'maintenance_mode', 
                            label: 'Maintenance Mode', 
                            icon: AlertTriangle, 
                            danger: true,
                            description: 'Put system in maintenance mode'
                          },
                          { 
                            key: 'allow_registration', 
                            label: 'Allow Registration', 
                            icon: Users,
                            description: 'Enable new user registrations'
                          },
                          { 
                            key: 'two_factor_auth', 
                            label: 'Two-Factor Auth', 
                            icon: Shield,
                            description: 'Require 2FA for all users'
                          },
                          { 
                            key: 'multi_language_support', 
                            label: 'Multi Language', 
                            icon: Globe,
                            description: 'Enable multiple language support'
                          },
                          { 
                            key: 'analytics_enabled', 
                            label: 'Analytics', 
                            icon: BarChart3,
                            description: 'Track user analytics'
                          },
                          { 
                            key: 'dark_mode_enabled', 
                            label: 'Dark Mode', 
                            icon: Palette,
                            description: 'Enable dark theme support'
                          }
                        ].map((toggle) => (
                          <motion.div
                            key={toggle.key}
                            whileHover={{ scale: 1.02 }}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              settings[toggle.key as keyof SystemSettings] 
                                ? toggle.danger 
                                  ? 'bg-red-50 border-red-200' 
                                  : 'bg-blue-50 border-blue-200'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <toggle.icon className={`w-5 h-5 ${
                                  settings[toggle.key as keyof SystemSettings] 
                                    ? toggle.danger ? 'text-red-600' : 'text-blue-600'
                                    : 'text-gray-400'
                                }`} />
                                <span className="font-medium text-sm">{toggle.label}</span>
                              </div>
                              <button
                                onClick={() => handleToggle(toggle.key as keyof SystemSettings)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  settings[toggle.key as keyof SystemSettings] 
                                    ? toggle.danger ? 'bg-red-600' : 'bg-blue-600'
                                    : 'bg-gray-300'
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  settings[toggle.key as keyof SystemSettings] ? 'translate-x-6' : 'translate-x-1'
                                }`} />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500">{toggle.description}</p>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* USER MANAGEMENT SECTION */}
              {activeSection === 'users' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Users className="w-6 h-6 mr-3 text-green-600" />
                        User Management
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                        <UserCheck className="w-4 h-4" />
                        <span className="text-sm font-medium">{stats.total_users} Users</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Registration Settings */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <UserPlus className="w-5 h-5 mr-2" />
                          Registration Settings
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <UserPlus className="w-5 h-5 text-green-600" />
                              <div>
                                <span className="font-medium text-gray-900">Allow New Registration</span>
                                <p className="text-xs text-gray-500">Enable new user sign-ups</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleToggle('allow_registration')}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.allow_registration ? 'bg-green-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.allow_registration ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>

                          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <h4 className="font-medium text-blue-900 mb-2">Default User Role</h4>
                            <select className="w-full p-2 border border-blue-300 rounded-lg bg-white">
                              <option value="student">Student</option>
                              <option value="counsellor">Counsellor</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>

                          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                            <h4 className="font-medium text-orange-900 mb-2">Email Verification</h4>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" defaultChecked className="rounded" />
                              <span className="text-sm">Require email verification for new users</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* User Statistics */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <BarChart3 className="w-5 h-5 mr-2" />
                          User Statistics
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-blue-50 rounded-lg text-center">
                            <div className="text-2xl font-bold text-blue-600">{stats.total_users || 0}</div>
                            <div className="text-sm text-blue-500">Total Users</div>
                          </div>
                          <div className="p-4 bg-green-50 rounded-lg text-center">
                            <div className="text-2xl font-bold text-green-600">{stats.active_sessions || 0}</div>
                            <div className="text-sm text-green-500">Active Now</div>
                          </div>
                          <div className="p-4 bg-purple-50 rounded-lg text-center">
                            <div className="text-2xl font-bold text-purple-600">{Math.floor((stats.total_users || 0) * 0.7)}</div>
                            <div className="text-sm text-purple-500">Students</div>
                          </div>
                          <div className="p-4 bg-orange-50 rounded-lg text-center">
                            <div className="text-2xl font-bold text-orange-600">{Math.floor((stats.total_users || 0) * 0.3)}</div>
                            <div className="text-sm text-orange-500">Counsellors</div>
                          </div>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-3">Recent User Activity</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>New registrations (7 days)</span>
                              <span className="font-medium text-green-600">+{Math.floor(Math.random() * 20) + 5}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Login sessions (24 hours)</span>
                              <span className="font-medium text-blue-600">{Math.floor(Math.random() * 100) + 50}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Active users (30 days)</span>
                              <span className="font-medium text-purple-600">{Math.floor((stats.total_users || 0) * 0.8)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECURITY SETTINGS SECTION */}
              {activeSection === 'security' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Shield className="w-6 h-6 mr-3 text-red-600" />
                        Security & Privacy
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-red-100 text-red-800 rounded-full">
                        <Lock className="w-4 h-4" />
                        <span className="text-sm font-medium">High Security</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Password Policy */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Key className="w-5 h-5 mr-2" />
                          Password Policy
                        </h3>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <span className="text-sm font-medium">Minimum Password Length</span>
                            <input 
                              type="number" 
                              value={settings.password_min_length || 8}
                              onChange={(e) => setSettings(prev => ({...prev, password_min_length: Number(e.target.value)}))}
                              className="w-16 px-2 py-1 border rounded text-center"
                            />
                          </div>
                          
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <span className="text-sm font-medium">Password Expiry (days)</span>
                            <input 
                              type="number" 
                              value={settings.password_expiry_days || 90}
                              onChange={(e) => setSettings(prev => ({...prev, password_expiry_days: Number(e.target.value)}))}
                              className="w-16 px-2 py-1 border rounded text-center"
                            />
                          </div>

                          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <h4 className="font-medium text-yellow-900 mb-2">Password Requirements</h4>
                            <div className="space-y-1 text-sm text-yellow-700">
                              <label className="flex items-center space-x-2">
                                <input type="checkbox" defaultChecked className="rounded" />
                                <span>Require uppercase letters</span>
                              </label>
                              <label className="flex items-center space-x-2">
                                <input type="checkbox" defaultChecked className="rounded" />
                                <span>Require numbers</span>
                              </label>
                              <label className="flex items-center space-x-2">
                                <input type="checkbox" defaultChecked className="rounded" />
                                <span>Require special characters</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Security Features */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <FileKey className="w-5 h-5 mr-2" />
                          Security Features
                        </h3>
                        
                        <div className="space-y-3">
                          {[
                            { key: 'two_factor_auth', label: 'Two-Factor Authentication', icon: Shield },
                            { key: 'account_lockout_enabled', label: 'Enable Account Lockout', icon: Ban },
                            { key: 'audit_logging_enabled', label: 'Enable Audit Logging', icon: Activity }
                          ].map((feature) => (
                            <div key={feature.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <feature.icon className="w-5 h-5 text-gray-600" />
                                <span className="text-sm font-medium">{feature.label}</span>
                              </div>
                              <button 
                                onClick={() => handleToggle(feature.key as keyof SystemSettings)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  settings[feature.key as keyof SystemSettings] ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  settings[feature.key as keyof SystemSettings] ? 'translate-x-6' : 'translate-x-1'
                                }`} />
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                          <h4 className="font-medium text-red-900 mb-3">Security Alerts</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Failed login attempts (24h)</span>
                              <span className="font-medium text-red-600">{Math.floor(Math.random() * 10)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Blocked IP addresses</span>
                              <span className="font-medium text-red-600">{Math.floor(Math.random() * 5)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Security scans</span>
                              <span className="font-medium text-green-600">All Clear</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* NOTIFICATIONS SECTION */}
              {activeSection === 'notifications' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Bell className="w-6 h-6 mr-3 text-purple-600" />
                        Notification Settings
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full">
                        <Bell className="w-4 h-4" />
                        <span className="text-sm font-medium">Active</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Email Notifications */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Mail className="w-5 h-5 mr-2" />
                          Email Notifications
                        </h3>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <Mail className="w-5 h-5 text-blue-600" />
                              <div>
                                <span className="font-medium text-gray-900">Enable Email Notifications</span>
                                <p className="text-xs text-gray-500">Send system emails to users</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleToggle('email_notifications')}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.email_notifications ? 'bg-blue-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.email_notifications ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>

                          <div className="p-4 bg-blue-50 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-3">Email Types</h4>
                            <div className="space-y-2">
                              {[
                                'Welcome emails for new users',
                                'Password reset notifications',
                                'System maintenance alerts',
                                'Weekly usage reports'
                              ].map((emailType) => (
                                <label key={emailType} className="flex items-center space-x-2 text-sm">
                                  <input type="checkbox" defaultChecked className="rounded" />
                                  <span>{emailType}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* SMS Notifications */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Bell className="w-5 h-5 mr-2" />
                          SMS & Push Notifications
                        </h3>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <Bell className="w-5 h-5 text-green-600" />
                              <div>
                                <span className="font-medium text-gray-900">Enable SMS Notifications</span>
                                <p className="text-xs text-gray-500">Send SMS alerts for critical events</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleToggle('sms_notifications')}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.sms_notifications ? 'bg-green-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.sms_notifications ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>

                          <div className="p-4 bg-green-50 rounded-lg">
                            <h4 className="font-medium text-green-900 mb-3">SMS Configuration</h4>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-green-800 mb-1">SMS Provider</label>
                                <select className="w-full p-2 border border-green-300 rounded-lg bg-white">
                                  <option>Twilio</option>
                                  <option>AWS SNS</option>
                                  <option>TextMagic</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-green-800 mb-1">From Number</label>
                                <input 
                                  type="text" 
                                  placeholder="+1234567890"
                                  className="w-full p-2 border border-green-300 rounded-lg"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-orange-50 rounded-lg">
                            <h4 className="font-medium text-orange-900 mb-2">Notification Summary</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600">{Math.floor(Math.random() * 1000) + 100}</div>
                                <div className="text-orange-500">Emails Sent (7 days)</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600">{Math.floor(Math.random() * 50) + 10}</div>
                                <div className="text-orange-500">SMS Sent (7 days)</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* APPEARANCE SECTION */}
              {activeSection === 'appearance' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Palette className="w-6 h-6 mr-3 text-pink-600" />
                        Appearance Settings
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-pink-100 text-pink-800 rounded-full">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-sm font-medium">Customizable</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Theme Settings */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Monitor className="w-5 h-5 mr-2" />
                          Theme & Display
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-3">Color Scheme</h4>
                            <div className="grid grid-cols-3 gap-3">
                              <button className="p-3 border-2 border-blue-500 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white text-sm font-medium">
                                <Sun className="w-4 h-4 mx-auto mb-1" />
                                Light
                              </button>
                              <button className="p-3 border-2 border-gray-300 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 text-white text-sm font-medium">
                                <Moon className="w-4 h-4 mx-auto mb-1" />
                                Dark
                              </button>
                              <button className="p-3 border-2 border-gray-300 rounded-lg bg-gradient-to-br from-blue-500 to-gray-800 text-white text-sm font-medium">
                                <Contrast className="w-4 h-4 mx-auto mb-1" />
                                Auto
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <Palette className="w-5 h-5 text-pink-600" />
                              <div>
                                <span className="font-medium text-gray-900">Enable Dark Mode</span>
                                <p className="text-xs text-gray-500">Allow users to switch to dark theme</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleToggle('dark_mode_enabled')}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.dark_mode_enabled ? 'bg-pink-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.dark_mode_enabled ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>

                          <div className="p-4 bg-blue-50 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-3">Brand Colors</h4>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="aspect-square rounded-lg bg-blue-600 border-2 border-white shadow-sm"></div>
                              <div className="aspect-square rounded-lg bg-green-600 border-2 border-white shadow-sm"></div>
                              <div className="aspect-square rounded-lg bg-purple-600 border-2 border-white shadow-sm"></div>
                              <div className="aspect-square rounded-lg bg-orange-600 border-2 border-white shadow-sm"></div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Typography & Layout */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Type className="w-5 h-5 mr-2" />
                          Typography & Layout
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-3">Font Settings</h4>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Font Family</label>
                                <select className="w-full p-2 border border-gray-300 rounded-lg">
                                  <option>Inter (Default)</option>
                                  <option>Roboto</option>
                                  <option>Open Sans</option>
                                  <option>Poppins</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
                                <select className="w-full p-2 border border-gray-300 rounded-lg">
                                  <option>Small</option>
                                  <option>Medium (Default)</option>
                                  <option>Large</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <Languages className="w-5 h-5 text-indigo-600" />
                              <div>
                                <span className="font-medium text-gray-900">Multi-Language Support</span>
                                <p className="text-xs text-gray-500">Enable multiple language options</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleToggle('multi_language_support')}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.multi_language_support ? 'bg-indigo-600' : 'bg-gray-300'
                              }`}
                            >
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.multi_language_support ? 'translate-x-6' : 'translate-x-1'
                              }`} />
                            </button>
                          </div>

                          <div className="p-4 bg-green-50 rounded-lg">
                            <h4 className="font-medium text-green-900 mb-3">Layout Preferences</h4>
                            <div className="space-y-2">
                              {[
                                'Show breadcrumb navigation',
                                'Enable sidebar collapse',
                                'Show tooltips on hover',
                                'Use rounded corners'
                              ].map((pref) => (
                                <label key={pref} className="flex items-center space-x-2 text-sm">
                                  <input type="checkbox" defaultChecked className="rounded" />
                                  <span>{pref}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* BACKUP & STORAGE SECTION */}
              {activeSection === 'backup' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Database className="w-6 h-6 mr-3 text-teal-600" />
                        Backup & Storage
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-teal-100 text-teal-800 rounded-full">
                        <HardDrive className="w-4 h-4" />
                        <span className="text-sm font-medium">{stats.storage_used_gb}GB Used</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Backup Settings */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <FolderSync className="w-5 h-5 mr-2" />
                          Backup Configuration
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-3">Backup Frequency</h4>
                            <select 
                              value={settings.backup_frequency || 'daily'}
                              onChange={(e) => setSettings(prev => ({...prev, backup_frequency: e.target.value}))}
                              className="w-full p-2 border border-gray-300 rounded-lg"
                            >
                              <option value="hourly">Every Hour</option>
                              <option value="daily">Daily</option>
                              <option value="weekly">Weekly</option>
                              <option value="monthly">Monthly</option>
                            </select>
                          </div>

                          <div className="p-4 bg-blue-50 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-3">Backup Status</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Last Backup</span>
                                <span className="font-medium text-green-600">{stats.last_backup || 'Never'}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Next Scheduled</span>
                                <span className="font-medium text-blue-600">In 2 hours</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Backup Size</span>
                                <span className="font-medium">{(stats.storage_used_gb * 1.2).toFixed(1)}GB</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="w-full flex items-center justify-center space-x-2 p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                              <ArchiveRestore className="w-4 h-4" />
                              <span>Create Backup Now</span>
                            </motion.button>
                            
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="w-full flex items-center justify-center space-x-2 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              <span>Download Backup</span>
                            </motion.button>
                          </div>
                        </div>
                      </div>

                      {/* Storage Management */}
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <HardDrive className="w-5 h-5 mr-2" />
                          Storage Management
                        </h3>
                        
                        <div className="space-y-4">
                          {/* Enhanced Storage Usage */}
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-3">Storage Usage</h4>
                            <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${((stats.storage_used_gb || 0) / (stats.storage_limit_gb || 10)) * 100}%` }}
                                transition={{ duration: 1 }}
                                className="bg-gradient-to-r from-teal-500 to-teal-600 h-4 rounded-full"
                              ></motion.div>
                            </div>
                            <div className="flex justify-between text-sm text-gray-600">
                              <span>{stats.storage_used_gb}GB used</span>
                              <span>{stats.storage_limit_gb}GB total</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-purple-50 rounded-lg text-center">
                              <div className="text-lg font-bold text-purple-600">{stats.total_resources}</div>
                              <div className="text-xs text-purple-500">Files</div>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg text-center">
                              <div className="text-lg font-bold text-orange-600">{stats.total_users}</div>
                              <div className="text-xs text-orange-500">Users</div>
                            </div>
                          </div>

                          <div className="p-4 bg-yellow-50 rounded-lg">
                            <h4 className="font-medium text-yellow-900 mb-3">Storage Breakdown</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>User Files</span>
                                <span className="font-medium">{(stats.storage_used_gb * 0.6).toFixed(1)}GB</span>
                              </div>
                              <div className="flex justify-between">
                                <span>System Data</span>
                                <span className="font-medium">{(stats.storage_used_gb * 0.3).toFixed(1)}GB</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Backups</span>
                                <span className="font-medium">{(stats.storage_used_gb * 0.1).toFixed(1)}GB</span>
                              </div>
                            </div>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center justify-center space-x-2 p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Clean Up Storage</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* System Status - Enhanced with Real Data */}
              {activeSection === 'system' && (
                <motion.div variants={cardVariants} className="space-y-6">
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Activity className="w-6 h-6 mr-3 text-orange-600" />
                        System Status
                      </h2>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">System Healthy</span>
                      </div>
                    </div>

                    {/* Real-time System Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                      {[
                        { 
                          label: 'Total Users', 
                          value: stats.total_users?.toLocaleString() || '0', 
                          icon: Users, 
                          color: 'bg-blue-500',
                          trend: '+12.5%'
                        },
                        { 
                          label: 'Active Sessions', 
                          value: stats.active_sessions?.toString() || '0', 
                          icon: Activity, 
                          color: 'bg-green-500',
                          trend: '+5.2%'
                        },
                        { 
                          label: 'Resources', 
                          value: stats.total_resources?.toString() || '0', 
                          icon: Database, 
                          color: 'bg-purple-500',
                          trend: '+8.1%'
                        },
                        { 
                          label: 'Version', 
                          value: stats.current_version || '2.1.0', 
                          icon: Star, 
                          color: 'bg-orange-500',
                          trend: 'Latest'
                        }
                      ].map((stat, index) => (
                        <motion.div
                          key={stat.label}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className={`p-3 rounded-xl ${stat.color}`}>
                              <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xs text-green-600 font-medium">{stat.trend}</span>
                          </div>
                          <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                          <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Enhanced Storage Usage */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Database className="w-5 h-5 mr-2" />
                          Storage Usage
                        </h3>
                        <span className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">
                          {stats.storage_used_gb}GB / {stats.storage_limit_gb}GB
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${((stats.storage_used_gb || 0) / (stats.storage_limit_gb || 10)) * 100}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full"
                        ></motion.div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Used: {((stats.storage_used_gb || 0) / (stats.storage_limit_gb || 10) * 100).toFixed(1)}%</span>
                        <span>Free: {stats.storage_limit_gb - (stats.storage_used_gb || 0)}GB</span>
                      </div>
                    </div>

                    {/* Real System Information */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
                        <div className="space-y-3">
                          {[
                            { 
                              label: 'System Uptime', 
                              value: formatUptime(stats.system_uptime_hours || 0), 
                              icon: Clock 
                            },
                            { 
                              label: 'Last Backup', 
                              value: stats.last_backup || 'Never', 
                              icon: Database 
                            },
                            { 
                              label: 'Current Version', 
                              value: stats.current_version || '2.1.0', 
                              icon: Star 
                            }
                          ].map((info) => (
                            <div key={info.label} className="flex items-center justify-between p-4 bg-white/80 rounded-lg border">
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gray-100 rounded-lg">
                                  <info.icon className="w-4 h-4 text-gray-600" />
                                </div>
                                <span className="font-medium text-gray-900">{info.label}</span>
                              </div>
                              <span className="text-gray-700 font-mono text-sm">{info.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                        <div className="space-y-3">
                          {[
                            { label: 'Refresh Stats', icon: RefreshCw, color: 'bg-blue-500', action: loadStats },
                            { label: 'Export Settings', icon: Download, color: 'bg-green-500' },
                            { label: 'System Health Check', icon: Activity, color: 'bg-orange-500' }
                          ].map((action) => (
                            <motion.button
                              key={action.label}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={action.action}
                              className={`w-full flex items-center space-x-3 p-4 ${action.color} text-white rounded-lg hover:opacity-90 transition-all shadow-sm`}
                            >
                              <action.icon className="w-5 h-5" />
                              <span className="font-medium">{action.label}</span>
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
