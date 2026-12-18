"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { 
  Plus, Search, Edit, Trash2, Mail, Calendar, Star, Filter, X, Phone, MapPin, 
  UserCheck, UserX, Eye, MoreHorizontal, Award, BookOpen, Clock, Users, 
  TrendingUp, Activity, GraduationCap, FileText, Shield, RefreshCw,
  ChevronDown, ChevronUp, MessageSquare, Video, Calendar as CalendarIcon,
  Copy, CheckCircle, AlertCircle, Key, Info, Building, Badge, Zap, Database
} from 'lucide-react'

interface Counsellor {
  id: string
  email?: string
  full_name: string
  phone?: string
  specialization?: string[]
  bio?: string
  role: string
  is_active: boolean
  location?: string
  years_experience?: number
  license_number?: string
  education?: string
  created_at: string
  updated_at?: string
  total_sessions?: number
  avg_rating?: number
  total_students?: number
  this_month_sessions?: number
}

interface FormData {
  full_name: string
  email: string
  phone: string
  specialization: string[]
  bio: string
  location: string
  years_experience: number | ''
  license_number: string
  education: string
  is_active: boolean
}

export default function CounsellorsManager() {
  const [counsellors, setCounsellors] = useState<Counsellor[]>([])
  const [filteredCounsellors, setFilteredCounsellors] = useState<Counsellor[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCounsellor, setEditingCounsellor] = useState<Counsellor | null>(null)
  const [message, setMessage] = useState<{type: 'success' | 'error' | 'info', text: string} | null>(null)
  const [expandedCards, setExpandedCards] = useState<string[]>([])
  const [showPasswordModal, setShowPasswordModal] = useState<{show: boolean, password: string, email: string}>({
    show: false, 
    password: '', 
    email: ''
  })

  const [formData, setFormData] = useState<FormData>({
    full_name: '',
    email: '',
    phone: '',
    specialization: [],
    bio: '',
    location: '',
    years_experience: '',
    license_number: '',
    education: '',
    is_active: true
  })

  const specializations = [
    'Anxiety & Depression',
    'Academic Stress',
    'Trauma Therapy',
    'Relationship Counseling',
    'Substance Abuse',
    'ADHD & Learning Disabilities',
    'Eating Disorders',
    'Career Counseling',
    'Family Therapy',
    'Group Therapy',
    'Crisis Intervention',
    'Grief Counseling',
    'Anger Management',
    'Stress Management',
    'Sleep Disorders',
    'Behavioral Issues',
    'Social Anxiety',
    'Study Skills',
    'Test Anxiety',
    'Mindfulness & Meditation'
  ]

  useEffect(() => {
    fetchCounsellors()
  }, [])

  useEffect(() => {
    filterAndSortCounsellors()
  }, [counsellors, searchTerm, filterStatus, sortBy])

  const generateMockStats = () => ({
    total_sessions: Math.floor(Math.random() * 150) + 20,
    avg_rating: +(Math.random() * 1.5 + 3.5).toFixed(1),
    total_students: Math.floor(Math.random() * 80) + 10,
    this_month_sessions: Math.floor(Math.random() * 20) + 5
  })

  const fetchCounsellors = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'counsellor')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      console.log('Fetched counsellors:', data)

      const counsellorsWithStats = (data || []).map(counsellor => ({
        ...counsellor,
        email: counsellor.email || 'No email available',
        specialization: Array.isArray(counsellor.specialization) ? counsellor.specialization : [],
        is_active: counsellor.is_active !== undefined ? counsellor.is_active : true,
        ...generateMockStats()
      }))

      setCounsellors(counsellorsWithStats)
      
    } catch (error: any) {
      console.error('Error fetching counsellors:', error)
      showMessage('error', `Failed to load counsellors: ${error.message || 'Unknown error'}`)
      setCounsellors([])
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortCounsellors = () => {
    let filtered = [...counsellors]

    if (searchTerm) {
      filtered = filtered.filter(counsellor =>
        counsellor.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        counsellor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (counsellor.specialization || []).some(spec => 
          spec.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        counsellor.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        counsellor.education?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'active') {
        filtered = filtered.filter(c => c.is_active)
      } else if (filterStatus === 'inactive') {
        filtered = filtered.filter(c => !c.is_active)
      } else if (filterStatus === 'high_rated') {
        filtered = filtered.filter(c => (c.avg_rating || 0) >= 4.5)
      }
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.full_name || '').localeCompare(b.full_name || '')
        case 'sessions':
          return (b.total_sessions || 0) - (a.total_sessions || 0)
        case 'rating':
          return (b.avg_rating || 0) - (a.avg_rating || 0)
        case 'experience':
          return (b.years_experience || 0) - (a.years_experience || 0)
        case 'recent':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        default:
          return 0
      }
    })

    setFilteredCounsellors(filtered)
  }

  const showMessage = (type: 'success' | 'error' | 'info', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 8000)
  }

  const resetForm = () => {
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      specialization: [],
      bio: '',
      location: '',
      years_experience: '',
      license_number: '',
      education: '',
      is_active: true
    })
    setEditingCounsellor(null)
  }

  // 🔍 Debug function to check table structure
  const checkTableStructure = async () => {
    try {
      // Get a sample record to see the structure
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)

      if (error) {
        console.error('Error fetching sample data:', error)
        showMessage('error', `Failed to check table structure: ${error.message}`)
        return
      }

      console.log('Current table structure:')
      if (data && data.length > 0) {
        console.log('Available columns:', Object.keys(data[0]))
        console.log('Sample record:', data[0])
        showMessage('success', 'Table structure logged to console. Check browser console.')
      } else {
        console.log('No data in profiles table')
        showMessage('info', 'Profiles table is empty')
      }

    } catch (error: any) {
      console.error('Failed to check table structure:', error)
      showMessage('error', `Table check failed: ${error.message}`)
    }
  }

  // 🧪 Test Supabase connection and operations
  const testSupabaseConnection = async () => {
    try {
      console.log('Testing Supabase connection...')
      
      // Test 1: Basic connection
      const { data: connectionTest, error: connectionError } = await supabase
        .from('profiles')
        .select('count(*)')
        .limit(1)

      console.log('Connection test:', { connectionTest, connectionError })

      if (connectionError) {
        showMessage('error', `Connection failed: ${connectionError.message}`)
        return
      }

      // Test 2: Check table structure
      const { data: tableTest, error: tableError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)

      console.log('Table structure test:', { tableTest, tableError })

      if (tableError) {
        showMessage('error', `Table access failed: ${tableError.message}`)
        return
      }

      // Test 3: Try inserting a test record
      const testRecord = {
        email: `test-${Date.now()}@example.com`,
        full_name: 'Test User',
        role: 'counsellor',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data: insertTest, error: insertError } = await supabase
        .from('profiles')
        .insert([testRecord])
        .select()

      console.log('Insert test:', { insertTest, insertError })

      if (insertError) {
        showMessage('error', `Insert failed: ${insertError.message}`)
        return
      }

      // Clean up test record
      if (insertTest && insertTest.length > 0) {
        await supabase
          .from('profiles')
          .delete()
          .eq('id', insertTest[0].id)
        
        console.log('Test record cleaned up')
      }

      showMessage('success', 'All database tests passed! ✅')

    } catch (error: any) {
      console.error('Connection test failed:', error)
      showMessage('error', `Test failed: ${error.message}`)
    }
  }

  // 📊 Check existing users and duplicates
  const checkExistingUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching users:', error)
        showMessage('error', 'Failed to fetch users')
        return
      }

      console.log('All users in database:')
      console.table(data)

      // Group by email to find duplicates
      const emailGroups = data.reduce((acc: any, user: any) => {
        if (!acc[user.email]) {
          acc[user.email] = []
        }
        acc[user.email].push(user)
        return acc
      }, {})

      const duplicates = Object.entries(emailGroups).filter(([email, users]: any) => users.length > 1)
      
      if (duplicates.length > 0) {
        console.log('Found duplicate emails:')
        console.table(duplicates)
        showMessage('info', `Found ${duplicates.length} duplicate email(s). Check console for details.`)
      } else {
        console.log('No duplicate emails found')
        showMessage('success', 'No duplicate emails found in database')
      }

    } catch (error) {
      console.error('Failed to check users:', error)
      showMessage('error', 'Failed to check database')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.full_name.trim() || !formData.email.trim()) {
      showMessage('error', 'Please fill in the full name and email')
      return
    }

    try {
      setSaving(true)

      if (editingCounsellor) {
        // Update existing counsellor
        const updateData: any = {
          full_name: formData.full_name.trim(),
          updated_at: new Date().toISOString()
        }

        // Only update email if it's different and the column exists
        if (formData.email.trim() !== editingCounsellor.email) {
          // Check if new email already exists
          const { data: existingUser, error: checkError } = await supabase
            .from('profiles')
            .select('email, full_name, role')
            .eq('email', formData.email.trim())
            .neq('id', editingCounsellor.id)
            .single()

          if (checkError && checkError.code !== 'PGRST116') {
            console.error('Error checking existing email:', checkError)
            throw new Error('Failed to check for existing email')
          }

          if (existingUser) {
            throw new Error(`Another user with email "${formData.email}" already exists: ${existingUser.full_name} (${existingUser.role})`)
          }

          updateData.email = formData.email.trim()
        }

        // Add other fields safely
        if (formData.phone?.trim()) updateData.phone = formData.phone.trim()
        if (formData.specialization && formData.specialization.length > 0) updateData.specialization = formData.specialization
        if (formData.bio?.trim()) updateData.bio = formData.bio.trim()
        if (formData.location?.trim()) updateData.location = formData.location.trim()
        if (formData.years_experience) updateData.years_experience = Number(formData.years_experience)
        if (formData.license_number?.trim()) updateData.license_number = formData.license_number.trim()
        if (formData.education?.trim()) updateData.education = formData.education.trim()
        updateData.is_active = formData.is_active

        console.log('Updating counsellor with data:', updateData)

        const { error } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('id', editingCounsellor.id)

        if (error) {
          console.error('Update error details:', {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
          })
          throw error
        }

        showMessage('success', 'Counsellor updated successfully!')
      } else {
        // Create new counsellor
        const tempPassword = 'TempPass' + Math.floor(Math.random() * 9000 + 1000) + '!'
        
        console.log('Checking for existing email:', formData.email.trim())
        
        // Check if email already exists
        const { data: existingUsers, error: checkError } = await supabase
          .from('profiles')
          .select('email, full_name, role, is_active')
          .eq('email', formData.email.trim())

        if (checkError && checkError.code !== 'PGRST116') {
          console.error('Error checking existing user:', {
            message: checkError.message,
            details: checkError.details,
            hint: checkError.hint,
            code: checkError.code
          })
          throw new Error(`Failed to check for existing user: ${checkError.message}`)
        }

        if (existingUsers && existingUsers.length > 0) {
          const existingUser = existingUsers[0]
          console.log('Found existing user:', existingUser)
          
          if (existingUser.role === 'counsellor') {
            throw new Error(`A counsellor with email "${formData.email}" already exists: ${existingUser.full_name}. Please use a different email address.`)
          } else {
            throw new Error(`This email is already registered as a ${existingUser.role}: ${existingUser.full_name}. Please use a different email address.`)
          }
        }

        // Create the new counsellor object - only include fields that exist in your table
        const newCounsellor: any = {
          full_name: formData.full_name.trim(),
          role: 'counsellor',
          is_active: formData.is_active,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        // Only add optional fields if they have values
        if (formData.email?.trim()) newCounsellor.email = formData.email.trim()
        if (formData.phone?.trim()) newCounsellor.phone = formData.phone.trim()
        if (formData.location?.trim()) newCounsellor.location = formData.location.trim()
        if (formData.specialization && formData.specialization.length > 0) newCounsellor.specialization = formData.specialization
        if (formData.bio?.trim()) newCounsellor.bio = formData.bio.trim()
        if (formData.years_experience) newCounsellor.years_experience = Number(formData.years_experience)
        if (formData.license_number?.trim()) newCounsellor.license_number = formData.license_number.trim()
        if (formData.education?.trim()) newCounsellor.education = formData.education.trim()

        console.log('Creating counsellor with data:', newCounsellor)

        // Insert the new counsellor
        const { data, error } = await supabase
          .from('profiles')
          .insert([newCounsellor])
          .select()

        // Enhanced error logging
        if (error) {
          console.error('Insert error details:', {
            message: error.message || 'No message',
            details: error.details || 'No details', 
            hint: error.hint || 'No hint',
            code: error.code || 'No code',
            data: newCounsellor,
            fullError: JSON.stringify(error, null, 2)
          })
          
          // Handle specific error types
          if (error.code === '23505') {
            if (error.message?.includes('email')) {
              throw new Error('This email address is already in use. Please use a different email.')
            } else {
              throw new Error('A counsellor with this information already exists.')
            }
          } else if (error.code === '23503') {
            throw new Error('Foreign key constraint violation. Please check your database setup.')
          } else if (error.code === '42501') {
            throw new Error('Permission denied. Please check your Supabase RLS policies.')
          } else if (error.code === '23502') {
            throw new Error('Required field is missing. Please fill in all required fields.')
          } else if (error.code === '42703') {
            throw new Error('Column does not exist. Please run the database update script.')
          } else if (error.message) {
            throw new Error(`Database error: ${error.message}`)
          } else {
            throw new Error('Unknown database error. Please check your database configuration and run the column update script.')
          }
        }

        if (!data || data.length === 0) {
          throw new Error('No data returned from insert. Please check your database configuration.')
        }

        console.log('Successfully created counsellor:', data)

        showMessage('success', 'Counsellor profile created successfully!')
        
        setShowPasswordModal({
          show: true,
          password: tempPassword,
          email: formData.email
        })
      }

      await fetchCounsellors()
      setShowAddForm(false)
      resetForm()

    } catch (error: any) {
      console.error('Complete error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        fullError: error
      })
      
      let errorMessage = 'Failed to save counsellor'
      
      if (error.message?.includes('already exists') || error.message?.includes('already registered')) {
        errorMessage = error.message
      } else if (error.message?.includes('already in use')) {
        errorMessage = error.message
      } else if (error.message?.includes('Column does not exist')) {
        errorMessage = 'Database schema needs updating. Please run the column update script in Supabase SQL Editor.'
      } else if (error.message?.includes('permission') || error.message?.includes('Permission denied')) {
        errorMessage = 'Database permission error. Please check your Supabase RLS policies.'
      } else if (error.message?.includes('foreign key')) {
        errorMessage = 'Database relationship error. Please check your database setup.'
      } else if (error.message?.includes('constraint')) {
        errorMessage = 'Database constraint violation. Please check your data.'
      } else if (error.message) {
        errorMessage = error.message
      } else {
        errorMessage = 'Unknown error. Please check the console and run the database update script.'
      }
      
      showMessage('error', errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (counsellor: Counsellor) => {
    setFormData({
      full_name: counsellor.full_name || '',
      email: counsellor.email || '',
      phone: counsellor.phone || '',
      specialization: counsellor.specialization || [],
      bio: counsellor.bio || '',
      location: counsellor.location || '',
      years_experience: counsellor.years_experience || '',
      license_number: counsellor.license_number || '',
      education: counsellor.education || '',
      is_active: counsellor.is_active !== undefined ? counsellor.is_active : true
    })
    setEditingCounsellor(counsellor)
    setShowAddForm(true)
  }

  const handleStatusToggle = async (counsellor: Counsellor) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          is_active: !counsellor.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', counsellor.id)

      if (error) throw error

      await fetchCounsellors()
      showMessage('success', `Counsellor ${!counsellor.is_active ? 'activated' : 'deactivated'}`)
    } catch (error: any) {
      showMessage('error', `Failed to update status: ${error.message}`)
    }
  }

  const handleDelete = async (counsellor: Counsellor) => {
    if (!confirm(`Are you sure you want to permanently delete ${counsellor.full_name}?`)) return

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', counsellor.id)

      if (error) throw error

      await fetchCounsellors()
      showMessage('success', 'Counsellor deleted successfully')
    } catch (error: any) {
      showMessage('error', `Failed to delete: ${error.message}`)
    }
  }

  const addSpecialization = (spec: string) => {
    if (!formData.specialization.includes(spec)) {
      setFormData(prev => ({
        ...prev,
        specialization: [...prev.specialization, spec]
      }))
    }
  }

  const removeSpecialization = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specialization: prev.specialization.filter(s => s !== spec)
    }))
  }

  const toggleCardExpanded = (counsellorId: string) => {
    setExpandedCards(prev => 
      prev.includes(counsellorId) 
        ? prev.filter(id => id !== counsellorId)
        : [...prev, counsellorId]
    )
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showMessage('success', 'Copied to clipboard!')
    }).catch(() => {
      showMessage('error', 'Failed to copy to clipboard')
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading counsellors...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Enhanced Header with Debug Tools */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Users className="w-8 h-8 mr-3 text-blue-600" />
            Counsellor Management
          </h1>
          <p className="text-gray-600 mt-2">Manage counsellor accounts, profiles, and performance</p>
          <div className="flex items-center space-x-6 mt-4 text-sm text-gray-500">
            <span className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              {counsellors.length} total counsellors
            </span>
            <span className="flex items-center">
              <UserCheck className="w-4 h-4 mr-1" />
              {counsellors.filter(c => c.is_active).length} active
            </span>
            <span className="flex items-center">
              <Star className="w-4 h-4 mr-1" />
              {counsellors.length > 0 ? (counsellors.reduce((sum, c) => sum + (c.avg_rating || 0), 0) / counsellors.length).toFixed(1) : '0'} avg rating
            </span>
            <span className="flex items-center">
              <Activity className="w-4 h-4 mr-1" />
              {counsellors.reduce((sum, c) => sum + (c.total_sessions || 0), 0)} total sessions
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* Debug Tools */}
          <button
            onClick={checkTableStructure}
            className="flex items-center px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm"
          >
            <Database className="w-4 h-4 mr-1" />
            Check Table
          </button>

          <button
            onClick={testSupabaseConnection}
            className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
          >
            <Zap className="w-4 h-4 mr-1" />
            Test DB
          </button>

          <button
            onClick={checkExistingUsers}
            className="flex items-center px-3 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
          >
            <Search className="w-4 h-4 mr-1" />
            Check Users
          </button>

          {/* Main Actions */}
          <button
            onClick={fetchCounsellors}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Counsellor
          </button>
        </div>
      </div>

      {/* Enhanced Messages */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-700 border-green-200' 
            : message.type === 'info'
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          <div className="flex items-center">
            {message.type === 'success' ? 
              <CheckCircle className="w-5 h-5 mr-2" /> : 
              message.type === 'info' ?
              <AlertCircle className="w-5 h-5 mr-2" /> :
              <X className="w-5 h-5 mr-2" />
            }
            {message.text}
          </div>
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <Key className="w-6 h-6 mr-2 text-yellow-500" />
              Counsellor Profile Created!
            </h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-700 font-medium">
                  Profile created successfully in database!
                </p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm bg-white px-2 py-1 rounded border">{showPasswordModal.email}</span>
                    <button
                      onClick={() => copyToClipboard(showPasswordModal.email)}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="Copy email"
                    >
                      <Copy className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Temporary Password</label>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm bg-yellow-100 px-2 py-1 rounded border border-yellow-200">
                      {showPasswordModal.password}
                    </span>
                    <button
                      onClick={() => copyToClipboard(showPasswordModal.password)}
                      className="p-2 hover:bg-gray-200 rounded transition-colors"
                      title="Copy password"
                    >
                      <Copy className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-blue-800 font-medium mb-1">Next Steps:</p>
                    <ol className="text-xs text-blue-700 space-y-1 ml-3 list-decimal">
                      <li>Go to your Supabase Dashboard</li>
                      <li>Navigate to Authentication → Users</li>
                      <li>Click "Add User" and use the email above</li>
                      <li>Set the temporary password provided</li>
                      <li>The counsellor can then login and change their password</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setShowPasswordModal({show: false, password: '', email: ''})}
              className="w-full mt-6 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Got it, thanks!
            </button>
          </div>
        </div>
      )}

      {/* Enhanced Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-lg border mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-white">
                {editingCounsellor ? 'Edit Counsellor Profile' : 'Add New Counsellor'}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  resetForm()
                }}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            <p className="text-blue-100 mt-2">
              {editingCounsellor ? 'Update counsellor information and specializations' : 'Create a new counsellor profile in the system'}
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Basic Information Section */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-600" />
                Basic Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Dr. Sarah Johnson"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="sarah.johnson2@university.edu"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {editingCounsellor 
                      ? 'Email can be changed but must be unique' 
                      : 'Use a unique email address that\'s not already in the system'
                    }
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Office Location
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Building A, Room 205"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    value={formData.years_experience}
                    onChange={(e) => setFormData(prev => ({ ...prev, years_experience: e.target.value ? Number(e.target.value) : '' }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="5"
                    min="0"
                    max="50"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    License Number
                  </label>
                  <div className="relative">
                    <Badge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.license_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, license_number: e.target.value }))}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="LPC-12345"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Information Section */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <GraduationCap className="w-5 h-5 mr-2 text-green-600" />
                Professional Information
              </h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Education & Qualifications
                  </label>
                  <input
                    type="text"
                    value={formData.education}
                    onChange={(e) => setFormData(prev => ({ ...prev, education: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Ph.D. in Clinical Psychology, Stanford University"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specializations
                  </label>
                  <select 
                    onChange={(e) => {
                      if (e.target.value) {
                        addSpecialization(e.target.value)
                        e.target.value = ''
                      }
                    }}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select specializations to add</option>
                    {specializations.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.specialization.map(spec => (
                      <span 
                        key={spec} 
                        className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full border border-blue-200"
                      >
                        {spec}
                        <button
                          type="button"
                          onClick={() => removeSpecialization(spec)}
                          className="ml-2 text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  {formData.specialization.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">Add at least one specialization</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Professional Bio
                  </label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                    rows={4}
                    placeholder="Brief description of experience, approach, and areas of expertise. This will be visible to students when they browse counsellors..."
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.bio.length}/500 characters</p>
                </div>
              </div>
            </div>

            {/* Account Status */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-red-600" />
                Account Settings
              </h4>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                    Active Account
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1 ml-7">
                  Active accounts can receive new appointments and appear in counsellor listings
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center shadow-sm"
              >
                {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                {saving ? 'Saving...' : (editingCounsellor ? 'Update Counsellor' : 'Create Counsellor')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false)
                  resetForm()
                }}
                disabled={saving}
                className="px-6 py-3 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Enhanced Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, specialization, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
                <option value="high_rated">High Rated (4.5+)</option>
              </select>
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="name">Sort by Name</option>
              <option value="sessions">Most Sessions</option>
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="recent">Recently Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* Enhanced Counsellors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCounsellors.map((counsellor) => {
          const isExpanded = expandedCards.includes(counsellor.id)
          
          return (
            <div
              key={counsellor.id}
              className="bg-white rounded-xl shadow-sm border hover:shadow-lg transition-all duration-200 overflow-hidden"
            >
              {/* Card Header */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
                      <span className="text-white font-bold text-lg">
                        {(counsellor.full_name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{counsellor.full_name || 'Unknown'}</h3>
                      <div className="flex items-center space-x-2 text-sm">
                        <span className="text-gray-600">Counsellor</span>
                        {counsellor.years_experience && (
                          <>
                            <span className="text-gray-400">•</span>
                            <span className="text-blue-600 font-medium">{counsellor.years_experience}y exp.</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      counsellor.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {counsellor.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">{counsellor.total_sessions || 0}</div>
                    <div className="text-xs text-blue-500">Sessions</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <div className="text-lg font-bold text-yellow-600 flex items-center justify-center">
                      {counsellor.avg_rating ? Number(counsellor.avg_rating).toFixed(1) : '0.0'}
                      <Star className="w-3 h-3 ml-1 fill-current" />
                    </div>
                    <div className="text-xs text-yellow-500">Rating</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">{counsellor.total_students || 0}</div>
                    <div className="text-xs text-green-500">Students</div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 truncate">{counsellor.email || 'No email'}</span>
                  </div>
                  
                  {counsellor.phone && (
                    <div className="flex items-center space-x-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-700">{counsellor.phone}</span>
                    </div>
                  )}
                  
                  {counsellor.location && (
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-700">{counsellor.location}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700">
                      Joined {new Date(counsellor.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Specializations Preview */}
                {counsellor.specialization && counsellor.specialization.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {counsellor.specialization.slice(0, 2).map(spec => (
                        <span 
                          key={spec} 
                          className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                        >
                          {spec}
                        </span>
                      ))}
                      {counsellor.specialization.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{counsellor.specialization.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-6 pb-4 border-t bg-gray-50">
                  <div className="py-4 space-y-3">
                    {counsellor.education && (
                      <div className="flex items-start space-x-2 text-sm">
                        <GraduationCap className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="text-gray-600 text-xs font-medium">Education:</span>
                          <p className="text-gray-700">{counsellor.education}</p>
                        </div>
                      </div>
                    )}
                    
                    {counsellor.license_number && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Badge className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div>
                          <span className="text-gray-600 text-xs font-medium">License:</span>
                          <span className="text-gray-700 ml-1">{counsellor.license_number}</span>
                        </div>
                      </div>
                    )}
                    
                    {counsellor.bio && (
                      <div className="mt-3">
                        <span className="text-gray-600 text-xs font-medium">Bio:</span>
                        <p className="text-sm text-gray-700 mt-1 leading-relaxed">{counsellor.bio}</p>
                      </div>
                    )}
                    
                    {counsellor.specialization && counsellor.specialization.length > 2 && (
                      <div className="mt-3">
                        <span className="text-gray-600 text-xs font-medium">All Specializations:</span>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {counsellor.specialization.map(spec => (
                            <span 
                              key={spec} 
                              className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="p-4 bg-gray-50 border-t">
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleEdit(counsellor)}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  
                  <button 
                    onClick={() => handleStatusToggle(counsellor)}
                    className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center space-x-1 ${
                      counsellor.is_active 
                        ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {counsellor.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                    <span>{counsellor.is_active ? 'Deactivate' : 'Activate'}</span>
                  </button>
                  
                  <button 
                    onClick={() => toggleCardExpanded(counsellor.id)}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Enhanced Empty State */}
      {filteredCounsellors.length === 0 && (
        <div className="bg-white p-12 rounded-xl shadow-sm border text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <Users className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-900">No counsellors found</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {searchTerm || filterStatus !== 'all' 
              ? 'Try adjusting your search criteria or filters to find counsellors.'
              : 'Get started by adding your first counsellor to the system. They\'ll be able to help students with mental health support.'}
          </p>
          {!searchTerm && filterStatus === 'all' && (
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add First Counsellor
            </button>
            )}
        </div>
      )}
    </div>
  )
}
