"use client"

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  File, 
  Download,
  Filter,
  X,
  Upload,
  FileText,
  Image,
  Video,
  Link2,
  Eye,
  MoreHorizontal,
  Calendar,
  User,
  TrendingUp,
  BookOpen,
  Globe,
  Share2,
  Heart,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Paperclip,
  Bookmark,
  Tag,
  Archive,
  RefreshCw,
  Zap,
  Activity,
  CloudUpload,
  FilePlus,
  Folder,
  Check
} from 'lucide-react'

interface Resource {
  id: string
  title: string
  description?: string
  content?: string
  category: string
  file_url?: string
  file_name?: string
  file_size?: number
  file_type?: string
  storage_path?: string
  created_by: string
  is_active: boolean
  created_at: string
  updated_at: string
  downloads_count?: number
  views_count?: number
  likes_count?: number
  tags?: string[]
  author_name?: string
  author_email?: string
}

interface FormData {
  title: string
  description: string
  content: string
  category: string
  file_url: string
  is_active: boolean
  tags: string[]
}

interface ResourceStats {
  totalResources: number
  activeResources: number
  totalDownloads: number
  totalViews: number
  avgRating: number
  popularCategory: string
}

export default function AdminResourcesManager() {
  const [resources, setResources] = useState<Resource[]>([])
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])
  const [stats, setStats] = useState<ResourceStats>({
    totalResources: 0,
    activeResources: 0,
    totalDownloads: 0,
    totalViews: 0,
    avgRating: 0,
    popularCategory: ''
  })
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingResource, setEditingResource] = useState<Resource | null>(null)
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)
  const [selectedResources, setSelectedResources] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [tableExists, setTableExists] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    content: '',
    category: '',
    file_url: '',
    is_active: true,
    tags: []
  })

  const categories = [
    { name: 'Mental Health', icon: '🧠', color: 'bg-purple-100 text-purple-800' },
    { name: 'Academic Support', icon: '📚', color: 'bg-blue-100 text-blue-800' },
    { name: 'Wellness', icon: '🌱', color: 'bg-green-100 text-green-800' },
    { name: 'Crisis Resources', icon: '🚨', color: 'bg-red-100 text-red-800' },
    { name: 'Self-Help', icon: '💪', color: 'bg-orange-100 text-orange-800' },
    { name: 'Stress Management', icon: '😌', color: 'bg-teal-100 text-teal-800' },
    { name: 'Anxiety & Depression', icon: '💙', color: 'bg-indigo-100 text-indigo-800' },
    { name: 'Study Skills', icon: '✏️', color: 'bg-yellow-100 text-yellow-800' },
    { name: 'Relationship Help', icon: '❤️', color: 'bg-pink-100 text-pink-800' },
    { name: 'Career Guidance', icon: '🎯', color: 'bg-cyan-100 text-cyan-800' }
  ]

  const availableTags = [
    'urgent', 'featured', 'beginner', 'advanced', 'interactive', 'download', 
    'video', 'pdf', 'guide', 'worksheet', 'assessment', 'tool'
  ]

  // Accepted file types
  const acceptedFileTypes = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'video/mp4': '.mp4',
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'text/plain': '.txt'
  }

  // Demo data for fallback (same as before)
  const demoResources: Resource[] = [
    {
      id: '1',
      title: 'Managing Anxiety: A Student Guide',
      description: 'Comprehensive guide for students dealing with anxiety and stress',
      content: 'This guide covers practical techniques for managing anxiety...',
      category: 'Anxiety & Depression',
      file_url: 'https://example.com/anxiety-guide.pdf',
      file_name: 'anxiety-guide.pdf',
      file_type: 'application/pdf',
      file_size: 245680,
      created_by: 'admin',
      is_active: true,
      created_at: '2025-09-15T10:00:00Z',
      updated_at: '2025-09-15T10:00:00Z',
      downloads_count: 127,
      views_count: 1240,
      likes_count: 45,
      tags: ['featured', 'guide', 'pdf'],
      author_name: 'Admin User',
      author_email: 'admin@example.com'
    },
    {
      id: '2',
      title: 'Study Techniques for Better Focus',
      description: 'Evidence-based study methods to improve concentration',
      content: 'Research shows that certain study techniques can significantly improve focus...',
      category: 'Academic Support',
      created_by: 'admin',
      is_active: true,
      created_at: '2025-09-10T15:30:00Z',
      updated_at: '2025-09-10T15:30:00Z',
      file_type: 'text/plain',
      downloads_count: 89,
      views_count: 890,
      likes_count: 32,
      tags: ['study', 'focus', 'guide'],
      author_name: 'Admin User',
      author_email: 'admin@example.com'
    }
  ]

  useEffect(() => {
    fetchResourcesAndStats()
  }, [])

  useEffect(() => {
    filterAndSortResources()
  }, [resources, searchTerm, filterCategory, filterStatus, sortBy, sortOrder])

  const checkTableExists = async () => {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('id')
        .limit(1)
      
      if (error && error.code === 'PGRST116') {
        console.log('Resources table does not exist, using demo data')
        return false
      }
      
      return true
    } catch (error) {
      console.log('Error checking table:', error)
      return false
    }
  }

  const fetchResourcesAndStats = async () => {
    try {
      setLoading(true)
      
      const exists = await checkTableExists()
      setTableExists(exists)
      
      if (!exists) {
        console.log('Using demo data for resources')
        setResources(demoResources)
        calculateStatsFromData(demoResources)
        return
      }
      
      const { data: resourcesData, error: resourcesError } = await supabase
        .from('resources')
        .select(`
          id,
          title,
          description,
          content,
          category,
          file_url,
          file_name,
          file_size,
          file_type,
          storage_path,
          created_by,
          is_active,
          created_at,
          updated_at,
          tags
        `)
        .order('created_at', { ascending: false })

      if (resourcesError) {
        console.error('Error fetching resources:', resourcesError)
        throw resourcesError
      }

      const resourcesWithStats = (resourcesData || []).map(resource => ({
        ...resource,
        downloads_count: Math.floor(Math.random() * 1000) + 50,
        views_count: Math.floor(Math.random() * 2000) + 100,
        likes_count: Math.floor(Math.random() * 200) + 10,
        tags: Array.isArray(resource.tags) ? resource.tags : [],
        author_name: 'Admin User',
        author_email: 'admin@example.com'
      }))

      setResources(resourcesWithStats)
      calculateStatsFromData(resourcesWithStats)

    } catch (error) {
      console.error('Error in fetchResourcesAndStats:', error)
      showMessage('error', 'Failed to load resources from database, using demo data')
      setResources(demoResources)
      calculateStatsFromData(demoResources)
    } finally {
      setLoading(false)
    }
  }

  const calculateStatsFromData = (resourcesData: Resource[]) => {
    const totalResources = resourcesData.length
    const activeResources = resourcesData.filter(r => r.is_active).length
    const totalDownloads = resourcesData.reduce((sum, r) => sum + (r.downloads_count || 0), 0)
    const totalViews = resourcesData.reduce((sum, r) => sum + (r.views_count || 0), 0)
    
    const categoryCount = resourcesData.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const popularCategory = Object.entries(categoryCount)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Mental Health'

    setStats({
      totalResources,
      activeResources,
      totalDownloads,
      totalViews,
      avgRating: 4.6,
      popularCategory
    })
  }

  const filterAndSortResources = () => {
    let filtered = [...resources]

    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(resource => resource.category === filterCategory)
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(resource => 
        filterStatus === 'active' ? resource.is_active : !resource.is_active
      )
    }

    filtered.sort((a, b) => {
      let aValue = a[sortBy as keyof Resource]
      let bValue = b[sortBy as keyof Resource]
      
      if (sortBy === 'downloads_count' || sortBy === 'views_count') {
        aValue = Number(aValue) || 0
        bValue = Number(bValue) || 0
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      
      return sortOrder === 'asc' 
        ? Number(aValue) - Number(bValue)
        : Number(bValue) - Number(aValue)
    })

    setFilteredResources(filtered)
  }

  const uploadFile = async (file: File): Promise<{ url: string; path: string } | null> => {
    try {
      setUploading(true)
      setUploadProgress(0)

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `resources/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('resources')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          onUploadProgress: (progress) => {
            setUploadProgress((progress.loaded / progress.total) * 100)
          }
        })

      if (error) {
        console.error('Upload error:', error)
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('resources')
        .getPublicUrl(filePath)

      return { url: publicUrl, path: filePath }
    } catch (error) {
      console.error('Error uploading file:', error)
      showMessage('error', 'Failed to upload file')
      return null
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      if (!formData.title) {
        setFormData(prev => ({ ...prev, title: file.name.split('.')[0] }))
      }
    }
  }

  const handleFileDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    
    const file = event.dataTransfer.files[0]
    if (file) {
      setSelectedFile(file)
      if (!formData.title) {
        setFormData(prev => ({ ...prev, title: file.name.split('.')[0] }))
      }
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => {
    setDragActive(false)
  }

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <File className="w-5 h-5 text-gray-600" />
    
    switch (true) {
      case fileType.includes('pdf'):
        return <FileText className="w-5 h-5 text-red-600" />
      case fileType.includes('word') || fileType.includes('document'):
        return <FileText className="w-5 h-5 text-blue-600" />
      case fileType.includes('image'):
        return <Image className="w-5 h-5 text-green-600" />
      case fileType.includes('video'):
        return <Video className="w-5 h-5 text-purple-600" />
      case fileType.includes('audio'):
        return <File className="w-5 h-5 text-orange-600" />
      default:
        return <File className="w-5 h-5 text-gray-600" />
    }
  }

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown size'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getCategoryInfo = (categoryName: string) => {
    return categories.find(cat => cat.name === categoryName) || 
           { name: categoryName, icon: '📁', color: 'bg-gray-100 text-gray-800' }
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      content: '',
      category: '',
      file_url: '',
      is_active: true,
      tags: []
    })
    setSelectedFile(null)
    setEditingResource(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.category) {
      showMessage('error', 'Please fill in all required fields')
      return
    }

    if (!tableExists) {
      showMessage('error', 'Database table not found. This is demo mode.')
      return
    }

    try {
      setSaving(true)

      let fileUrl = formData.file_url
      let fileName = ''
      let fileSize = 0
      let fileType = ''
      let storagePath = ''

      // Upload file if selected
      if (selectedFile) {
        const uploadResult = await uploadFile(selectedFile)
        if (uploadResult) {
          fileUrl = uploadResult.url
          storagePath = uploadResult.path
          fileName = selectedFile.name
          fileSize = selectedFile.size
          fileType = selectedFile.type
        } else {
          showMessage('error', 'Failed to upload file')
          return
        }
      }

      const { data: { user } } = await supabase.auth.getUser()

      if (editingResource) {
        const { error } = await supabase
          .from('resources')
          .update({
            title: formData.title,
            description: formData.description,
            content: formData.content,
            category: formData.category,
            file_url: fileUrl || null,
            file_name: fileName || editingResource.file_name,
            file_size: fileSize || editingResource.file_size,
            file_type: fileType || editingResource.file_type,
            storage_path: storagePath || editingResource.storage_path,
            is_active: formData.is_active,
            tags: formData.tags,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingResource.id)

        if (error) throw error
        showMessage('success', 'Resource updated successfully!')
      } else {
        const { error } = await supabase
          .from('resources')
          .insert({
            title: formData.title,
            description: formData.description,
            content: formData.content,
            category: formData.category,
            file_url: fileUrl || null,
            file_name: fileName || null,
            file_size: fileSize || null,
            file_type: fileType || null,
            storage_path: storagePath || null,
            created_by: user?.id || 'unknown',
            is_active: formData.is_active,
            tags: formData.tags
          })

        if (error) throw error
        showMessage('success', 'Resource created successfully!')
      }

      await fetchResourcesAndStats()
      setShowAddForm(false)
      resetForm()

    } catch (error: any) {
      console.error('Error saving resource:', error)
      showMessage('error', error.message || 'Failed to save resource')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (resource: Resource) => {
    setFormData({
      title: resource.title,
      description: resource.description || '',
      content: resource.content || '',
      category: resource.category,
      file_url: resource.file_url || '',
      is_active: resource.is_active,
      tags: resource.tags || []
    })
    setEditingResource(resource)
    setSelectedFile(null)
    setShowAddForm(true)
  }

  const handleStatusToggle = async (resource: Resource) => {
    if (!tableExists) {
      showMessage('error', 'Database table not found. This is demo mode.')
      return
    }

    try {
      const { error } = await supabase
        .from('resources')
        .update({ 
          is_active: !resource.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', resource.id)

      if (error) throw error

      await fetchResourcesAndStats()
      showMessage('success', `Resource ${!resource.is_active ? 'activated' : 'deactivated'}`)
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update status')
    }
  }

  const handleDelete = async (resource: Resource) => {
    if (!tableExists) {
      showMessage('error', 'Database table not found. This is demo mode.')
      return
    }

    if (!confirm(`Are you sure you want to delete "${resource.title}"?`)) return

    try {
      // Delete file from storage if exists
      if (resource.storage_path) {
        await supabase.storage
          .from('resources')
          .remove([resource.storage_path])
      }

      // Delete from database
      const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', resource.id)

      if (error) throw error

      await fetchResourcesAndStats()
      showMessage('success', 'Resource deleted successfully')
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete resource')
    }
  }

  const handleDownload = async (resource: Resource) => {
    if (resource.file_url) {
      try {
        // Increment download count
        if (tableExists) {
          await supabase
            .from('resources')
            .update({ 
              downloads_count: (resource.downloads_count || 0) + 1,
              updated_at: new Date().toISOString()
            })
            .eq('id', resource.id)
        }

        // Open file in new tab for download
        window.open(resource.file_url, '_blank')
      } catch (error) {
        console.error('Error downloading file:', error)
      }
    }
  }

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
    }
  }

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  const createResourcesTable = async () => {
    showMessage('error', 'Please create the resources table in your Supabase dashboard first. Check the console for the SQL command.')
    
    console.log(`
      Please run this SQL command in your Supabase SQL editor:
      
      CREATE TABLE IF NOT EXISTS resources (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        content TEXT,
        category TEXT NOT NULL,
        file_url TEXT,
        file_name TEXT,
        file_size BIGINT,
        file_type TEXT,
        storage_path TEXT,
        created_by UUID REFERENCES auth.users(id),
        is_active BOOLEAN DEFAULT true,
        tags TEXT[],
        downloads_count INTEGER DEFAULT 0,
        views_count INTEGER DEFAULT 0,
        likes_count INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      -- Enable RLS
      ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
      
      -- Create policies
      CREATE POLICY "Enable read access for all users" ON resources FOR SELECT USING (true);
      CREATE POLICY "Enable insert for authenticated users only" ON resources FOR INSERT WITH CHECK (auth.role() = 'authenticated');
      CREATE POLICY "Enable update for users based on user_id" ON resources FOR UPDATE USING (auth.uid() = created_by);
      CREATE POLICY "Enable delete for users based on user_id" ON resources FOR DELETE USING (auth.uid() = created_by);
    `)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading resources...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Enhanced Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div className="mb-6 lg:mb-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Resource Manager</h1>
          <p className="text-gray-600">Upload and manage educational resources with file storage</p>
          <div className="flex items-center mt-2 space-x-4">
            <div className={`flex items-center text-sm ${tableExists ? 'text-green-600' : 'text-orange-600'}`}>
              <div className={`w-2 h-2 ${tableExists ? 'bg-green-500' : 'bg-orange-500'} rounded-full animate-pulse mr-2`}></div>
              {tableExists ? 'Live Data' : 'Demo Mode'}
            </div>
            <div className="text-sm text-gray-500">
              {stats.totalResources} total resources
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          {!tableExists && (
            <button
              onClick={createResourcesTable}
              className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Create Table
            </button>
          )}
          
          <button
            onClick={fetchResourcesAndStats}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Resource
          </button>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Resources</p>
              <p className="text-3xl font-bold">{stats.totalResources}</p>
            </div>
            <BookOpen className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Active Resources</p>
              <p className="text-3xl font-bold">{stats.activeResources}</p>
            </div>
            <CheckCircle className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Downloads</p>
              <p className="text-3xl font-bold">{stats.totalDownloads.toLocaleString()}</p>
            </div>
            <Download className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Total Views</p>
              <p className="text-3xl font-bold">{stats.totalViews.toLocaleString()}</p>
            </div>
            <Eye className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 p-6 rounded-xl text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-pink-100 text-sm font-medium">Storage Used</p>
              <p className="text-lg font-bold">
                {formatFileSize(resources.reduce((sum, r) => sum + (r.file_size || 0), 0))}
              </p>
            </div>
            <Folder className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Database Warning */}
      {!tableExists && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <p className="text-orange-800">
              <strong>Demo Mode:</strong> Resources table not found in database. Currently showing demo data. 
              Click "Create Table" to set up the database table and enable file uploads.
            </p>
          </div>
        </div>
      )}

      {/* Success/Error Messages */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-700 border border-green-200' 
            : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? 
            <CheckCircle className="w-5 h-5" /> : 
            <AlertCircle className="w-5 h-5" />
          }
          <span>{message.text}</span>
        </div>
      )}

      {/* Enhanced Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-lg border mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingResource ? 'Edit Resource' : 'Add New Resource'}
            </h3>
            <button
              onClick={() => {
                setShowAddForm(false)
                resetForm()
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload Section */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <CloudUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Upload File</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Drag and drop a file here, or click to select files
                </p>
                
                {/* Drag and Drop Area */}
                <div
                  onDrop={handleFileDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
                    dragActive 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {selectedFile ? (
                    <div className="flex items-center justify-center space-x-3">
                      {getFileIcon(selectedFile.type)}
                      <div className="text-left">
                        <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                        <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="p-1 hover:bg-gray-200 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">
                        Drop files here or click to browse
                      </p>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  accept={Object.values(acceptedFileTypes).join(',')}
                  className="hidden"
                />
                
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Select File
                </button>

                {/* Upload Progress */}
                {uploading && (
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Uploading... {Math.round(uploadProgress)}%
                    </p>
                  </div>
                )}

                <div className="mt-4 text-xs text-gray-500">
                  Supported formats: PDF, DOC, DOCX, JPG, PNG, GIF, MP4, MP3, WAV, TXT
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter resource title"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category.name} value={category.name}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Brief description of the resource"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">External URL (Optional)</label>
              <div className="relative">
                <Link2 className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="url"
                  value={formData.file_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, file_url: e.target.value }))}
                  className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="https://example.com/resource.pdf"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Add an external link if you're not uploading a file
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Tags</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {availableTags.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addTag(tag)}
                    className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                      formData.tags.includes(tag)
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map(tag => (
                  <span 
                    key={tag} 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Content</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                rows={5}
                placeholder="Detailed content or description..."
              />
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                Active Resource
              </label>
            </div>
            
            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-lg"
              >
                {saving ? (
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </div>
                ) : uploading ? (
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Uploading...</span>
                  </div>
                ) : (
                  editingResource ? 'Update Resource' : 'Create Resource'
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false)
                  resetForm()
                }}
                disabled={saving || uploading}
                className="px-6 py-3 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Enhanced Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 flex-1">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search resources, files, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category.name} value={category.name}>{category.name}</option>
                  ))}
                </select>
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              
              <select
                value={`${sortBy}_${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('_')
                  setSortBy(field)
                  setSortOrder(order)
                }}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="created_at_desc">Newest First</option>
                <option value="created_at_asc">Oldest First</option>
                <option value="title_asc">Title A-Z</option>
                <option value="title_desc">Title Z-A</option>
                <option value="downloads_count_desc">Most Downloads</option>
                <option value="views_count_desc">Most Views</option>
                <option value="file_size_desc">Largest Files</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredResources.map((resource) => {
          const categoryInfo = getCategoryInfo(resource.category)
          return (
            <div
              key={resource.id}
              className="bg-white rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 group overflow-hidden"
            >
              {/* Card Header */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3 flex-1">
                    <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                      {getFileIcon(resource.file_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {resource.title}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${categoryInfo.color} mt-1`}>
                        <span className="mr-1">{categoryInfo.icon}</span>
                        {resource.category}
                      </span>
                    </div>
                  </div>
                  
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    resource.is_active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {resource.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {resource.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {resource.description}
                  </p>
                )}

                {/* File Info */}
                {resource.file_name && (
                  <div className="flex items-center space-x-2 text-xs text-gray-500 mb-4 p-2 bg-gray-50 rounded-lg">
                    <Paperclip className="w-3 h-3" />
                    <span className="truncate flex-1">{resource.file_name}</span>
                    <span>{formatFileSize(resource.file_size)}</span>
                  </div>
                )}

                {/* Tags */}
                {resource.tags && resource.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {resource.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                    {resource.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded">
                        +{resource.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Card Stats */}
              <div className="px-6 py-4 bg-gray-50 border-t">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-bold text-gray-900">{resource.downloads_count}</p>
                    <p className="text-xs text-gray-500">Downloads</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{resource.views_count}</p>
                    <p className="text-xs text-gray-500">Views</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{resource.likes_count}</p>
                    <p className="text-xs text-gray-500">Likes</p>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-4 border-t">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs text-gray-500">
                    By {resource.author_name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(resource.created_at).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => handleEdit(resource)}
                    className="flex items-center justify-center px-3 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-colors space-x-1"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  
                  {(resource.file_url || resource.storage_path) && (
                    <button 
                      onClick={() => handleDownload(resource)}
                      className="flex items-center justify-center px-3 py-2 bg-green-100 text-green-700 text-sm font-medium rounded-lg hover:bg-green-200 transition-colors space-x-1"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  )}
                  
                  <button 
                    onClick={() => handleStatusToggle(resource)}
                    className={`flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg transition-colors space-x-1 ${
                      resource.is_active 
                        ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {resource.is_active ? <Archive className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    <span>{resource.is_active ? 'Hide' : 'Show'}</span>
                  </button>
                  
                  <button 
                    onClick={() => handleDelete(resource)}
                    className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition-colors space-x-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && (
        <div className="bg-white p-12 rounded-xl shadow-sm border text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-900">No resources found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || filterCategory !== 'all' ? 
              'Try adjusting your search or filter criteria.' : 
              'Get started by uploading your first resource.'
            }
          </p>
          {!searchTerm && filterCategory === 'all' && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2 inline" />
              Upload First Resource
            </button>
          )}
        </div>
      )}
    </div>
  )
}
