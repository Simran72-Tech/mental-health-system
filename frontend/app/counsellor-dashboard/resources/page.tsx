"use client"

import { useState, useEffect } from "react"
import { supabase } from '@/lib/supabaseClient'
import { Sidebar } from "@/components/counsellorsidebar"
import { Header } from "@/components/counsellorheader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  Search, Filter, Plus, FileText, Video, Link, Download, Eye, Edit, Trash2, BookOpen, 
  Share2, Copy, Mail, Heart, Clock, TrendingUp, Users, Calendar, RefreshCw, 
  ExternalLink, Star, CloudUpload, Image as ImageIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface Resource {
  id: string
  title: string
  description: string
  content?: string
  category: string
  file_url?: string
  file_name?: string
  file_size?: number
  file_type?: string
  storage_path?: string
  is_active: boolean
  created_at: string
  updated_at: string
  downloads_count: number
  views_count: number
  likes_count: number
  tags?: string[]
  created_by: string
}

interface NewResourceForm {
  title: string
  description: string
  content: string
  category: string
  tags: string
  file_url: string
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [shareModal, setShareModal] = useState<Resource | null>(null)
  const [newResource, setNewResource] = useState<NewResourceForm>({
    title: "",
    description: "",
    content: "",
    category: "",
    tags: "",
    file_url: "",
  })

  const categories = [
    { value: 'Mental Health', label: 'Mental Health', color: 'bg-purple-100 text-purple-800' },
    { value: 'Academic Support', label: 'Academic Support', color: 'bg-blue-100 text-blue-800' },
    { value: 'Wellness', label: 'Wellness', color: 'bg-green-100 text-green-800' },
    { value: 'Crisis Resources', label: 'Crisis Resources', color: 'bg-red-100 text-red-800' },
    { value: 'Self-Help', label: 'Self-Help', color: 'bg-orange-100 text-orange-800' },
    { value: 'Stress Management', label: 'Stress Management', color: 'bg-teal-100 text-teal-800' },
    { value: 'Anxiety & Depression', label: 'Anxiety & Depression', color: 'bg-indigo-100 text-indigo-800' },
    { value: 'Study Skills', label: 'Study Skills', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'Relationship Help', label: 'Relationship Help', color: 'bg-pink-100 text-pink-800' },
    { value: 'Career Guidance', label: 'Career Guidance', color: 'bg-cyan-100 text-cyan-800' }
  ]

  useEffect(() => {
    fetchResources()
  }, [])

  useEffect(() => {
    filterResources()
  }, [resources, searchTerm, categoryFilter, typeFilter])

  const fetchResources = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching resources:', error)
        toast.error('Failed to load resources')
        return
      }

      // Transform data and add file type detection
      const transformedResources = (data || []).map(resource => ({
        ...resource,
        tags: resource.tags || [],
        file_type: resource.file_type || getFileTypeFromUrl(resource.file_url)
      }))

      setResources(transformedResources)
      toast.success(`Loaded ${transformedResources.length} resources`)
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  const getFileTypeFromUrl = (url?: string): string => {
    if (!url) return 'article'
    const extension = url.split('.').pop()?.toLowerCase()
    
    switch (extension) {
      case 'pdf': return 'pdf'
      case 'mp4': case 'avi': case 'mov': case 'wmv': return 'video'
      case 'jpg': case 'jpeg': case 'png': case 'gif': return 'image'
      default: 
        if (url.includes('youtube') || url.includes('vimeo')) return 'video'
        return url.startsWith('http') ? 'link' : 'article'
    }
  }

  const filterResources = () => {
    let filtered = [...resources]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(resource => resource.category === categoryFilter)
    }

    // Type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter(resource => {
        const fileType = resource.file_type || getFileTypeFromUrl(resource.file_url)
        return fileType === typeFilter
      })
    }

    setFilteredResources(filtered)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="h-4 w-4 text-red-600" />
      case "video":
        return <Video className="h-4 w-4 text-purple-600" />
      case "image":
        return <ImageIcon className="h-4 w-4 text-green-600" />
      case "link":
        return <Link className="h-4 w-4 text-blue-600" />
      default:
        return <BookOpen className="h-4 w-4 text-gray-600" />
    }
  }

  const getCategoryColor = (category: string) => {
    const categoryInfo = categories.find(cat => cat.value === category)
    return categoryInfo?.color || 'bg-gray-100 text-gray-800'
  }

  const handleAddResource = async () => {
    if (!newResource.title || !newResource.description || !newResource.category) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setSaving(true)
      
      const { data: { user } } = await supabase.auth.getUser()
      
      const resourceData = {
        title: newResource.title,
        description: newResource.description,
        content: newResource.content || null,
        category: newResource.category,
        file_url: newResource.file_url || null,
        tags: newResource.tags ? newResource.tags.split(',').map(tag => tag.trim()) : [],
        created_by: user?.id || 'counsellor',
        is_active: true,
        downloads_count: 0,
        views_count: 0,
        likes_count: 0
      }

      const { error } = await supabase
        .from('resources')
        .insert(resourceData)

      if (error) throw error

      toast.success('Resource added successfully!')
      setIsAddDialogOpen(false)
      setNewResource({
        title: "",
        description: "",
        content: "",
        category: "",
        tags: "",
        file_url: "",
      })
      fetchResources()
    } catch (error: any) {
      console.error('Error adding resource:', error)
      toast.error(`Failed to add resource: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteResource = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resource?')) return

    try {
      const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('Resource deleted successfully!')
      fetchResources()
    } catch (error: any) {
      console.error('Error deleting resource:', error)
      toast.error(`Failed to delete resource: ${error.message}`)
    }
  }

  const handleView = async (resource: Resource) => {
    try {
      // Increment view count
      await supabase
        .from('resources')
        .update({ 
          views_count: resource.views_count + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', resource.id)

      // Update local state
      setResources(prev => prev.map(r => 
        r.id === resource.id 
          ? { ...r, views_count: r.views_count + 1 }
          : r
      ))

      // Open resource
      if (resource.file_url) {
        window.open(resource.file_url, '_blank')
      }
    } catch (error) {
      console.error('Error updating view count:', error)
    }
  }

  const handleDownload = async (resource: Resource) => {
    if (!resource.file_url) return

    try {
      // Increment download count
      await supabase
        .from('resources')
        .update({ 
          downloads_count: resource.downloads_count + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', resource.id)

      // Update local state
      setResources(prev => prev.map(r => 
        r.id === resource.id 
          ? { ...r, downloads_count: r.downloads_count + 1 }
          : r
      ))

      // Download file
      window.open(resource.file_url, '_blank')
      toast.success('Download started!')
    } catch (error) {
      console.error('Error updating download count:', error)
    }
  }

  const copyResourceLink = (resource: Resource) => {
    const link = `${window.location.origin}/resources/${resource.id}`
    navigator.clipboard.writeText(link)
    toast.success('Resource link copied to clipboard!')
  }

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return ''
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const resourceStats = {
    total: resources.length,
    totalViews: resources.reduce((sum, r) => sum + r.views_count, 0),
    totalDownloads: resources.reduce((sum, r) => sum + r.downloads_count, 0),
    totalLikes: resources.reduce((sum, r) => sum + r.likes_count, 0),
    byCategory: categories.reduce((acc, cat) => {
      acc[cat.value] = resources.filter(r => r.category === cat.value).length
      return acc
    }, {} as Record<string, number>)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Enhanced Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                  <BookOpen className="h-8 w-8 text-primary" />
                  Professional Resource Library
                </h1>
                <p className="text-muted-foreground">Access and share evidence-based mental health resources with students</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Last updated: {resources[0] ? new Date(resources[0].updated_at).toLocaleString() : 'Never'}
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    {resourceStats.totalViews} total views
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={fetchResources} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Resource
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Professional Resource</DialogTitle>
                      <DialogDescription>Add a new evidence-based mental health resource to share with students</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">Title *</Label>
                        <Input
                          id="title"
                          value={newResource.title}
                          onChange={(e) => setNewResource(prev => ({ ...prev, title: e.target.value }))}
                          className="col-span-3"
                          placeholder="Professional resource title"
                        />
                      </div>
                      
                      <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="description" className="text-right pt-2">Description *</Label>
                        <Textarea
                          id="description"
                          value={newResource.description}
                          onChange={(e) => setNewResource(prev => ({ ...prev, description: e.target.value }))}
                          className="col-span-3"
                          placeholder="Brief description of the resource and its therapeutic benefits"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="category" className="text-right">Category *</Label>
                        <Select
                          value={newResource.category}
                          onValueChange={(value) => setNewResource(prev => ({ ...prev, category: value }))}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select therapeutic category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(category => (
                              <SelectItem key={category.value} value={category.value}>
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="content" className="text-right pt-2">Content</Label>
                        <Textarea
                          id="content"
                          value={newResource.content}
                          onChange={(e) => setNewResource(prev => ({ ...prev, content: e.target.value }))}
                          className="col-span-3"
                          placeholder="Detailed content, instructions, or therapeutic notes"
                          rows={4}
                        />
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="file_url" className="text-right">File URL</Label>
                        <Input
                          id="file_url"
                          value={newResource.file_url}
                          onChange={(e) => setNewResource(prev => ({ ...prev, file_url: e.target.value }))}
                          className="col-span-3"
                          placeholder="https://example.com/resource.pdf"
                        />
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="tags" className="text-right">Tags</Label>
                        <Input
                          id="tags"
                          value={newResource.tags}
                          onChange={(e) => setNewResource(prev => ({ ...prev, tags: e.target.value }))}
                          className="col-span-3"
                          placeholder="therapy, CBT, mindfulness (comma-separated)"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button 
                        onClick={handleAddResource} 
                        disabled={saving || !newResource.title || !newResource.description || !newResource.category}
                      >
                        {saving ? (
                          <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Adding...</>
                        ) : (
                          'Add Resource'
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Enhanced Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="hover:shadow-md transition-all duration-200 border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-primary">{resourceStats.total}</div>
                      <p className="text-sm text-muted-foreground">Total Resources</p>
                    </div>
                    <BookOpen className="h-8 w-8 text-primary opacity-60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-all duration-200 border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{resourceStats.totalViews}</div>
                      <p className="text-sm text-muted-foreground">Total Views</p>
                    </div>
                    <Eye className="h-8 w-8 text-blue-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-all duration-200 border-l-4 border-l-green-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-green-600">{resourceStats.totalDownloads}</div>
                      <p className="text-sm text-muted-foreground">Total Downloads</p>
                    </div>
                    <Download className="h-8 w-8 text-green-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-all duration-200 border-l-4 border-l-red-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {resourceStats.byCategory['Crisis Resources'] || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Crisis Resources</p>
                    </div>
                    <Heart className="h-8 w-8 text-red-500 opacity-60" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Enhanced Filters and Search */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search professional resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="pdf">PDF Files</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                    <SelectItem value="link">External Links</SelectItem>
                    <SelectItem value="article">Articles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">Loading professional resources...</p>
                </div>
              </div>
            )}

            {/* Enhanced Resources Grid */}
            {!loading && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredResources.map((resource, index) => (
                  <Card
                    key={resource.id}
                    className={cn(
                      "hover:shadow-lg transition-all duration-300 group border-0 shadow-sm hover:shadow-xl",
                      `animate-in slide-in-from-bottom-4 duration-300 delay-[${index * 50}ms]`
                    )}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          {getTypeIcon(resource.file_type || getFileTypeFromUrl(resource.file_url))}
                          <CardTitle className="text-lg line-clamp-2 flex-1">
                            {resource.title}
                          </CardTitle>
                        </div>
                        <Badge className={getCategoryColor(resource.category)}>
                          {resource.category}
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-3">
                        {resource.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Tags */}
                      {resource.tags && resource.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {resource.tags.slice(0, 3).map((tag, tagIndex) => (
                            <Badge key={tagIndex} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {resource.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{resource.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* File Info */}
                      {resource.file_name && (
                        <div className="text-xs text-muted-foreground bg-muted p-2 rounded flex items-center justify-between">
                          <span className="truncate">{resource.file_name}</span>
                          {resource.file_size && (
                            <span>{formatFileSize(resource.file_size)}</span>
                          )}
                        </div>
                      )}

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 bg-blue-50 rounded">
                          <div className="text-sm font-bold text-blue-600">{resource.views_count}</div>
                          <div className="text-xs text-blue-500">Views</div>
                        </div>
                        <div className="p-2 bg-green-50 rounded">
                          <div className="text-sm font-bold text-green-600">{resource.downloads_count}</div>
                          <div className="text-xs text-green-500">Downloads</div>
                        </div>
                        <div className="p-2 bg-purple-50 rounded">
                          <div className="text-sm font-bold text-purple-600">{resource.likes_count}</div>
                          <div className="text-xs text-purple-500">Helpful</div>
                        </div>
                      </div>

                      {/* Date */}
                      <div className="text-xs text-muted-foreground flex items-center justify-between">
                        <span>Added {new Date(resource.created_at).toLocaleDateString()}</span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          Professional
                        </span>
                      </div>

                      {/* Professional Actions */}
                      <div className="space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="grid grid-cols-2 gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1"
                            onClick={() => handleView(resource)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          
                          {resource.file_url && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleDownload(resource)}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Download
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => copyResourceLink(resource)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setShareModal(resource)}
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteResource(resource.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Enhanced Empty State */}
            {!loading && filteredResources.length === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-foreground mb-2">No professional resources found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || categoryFilter !== "all" || typeFilter !== "all"
                      ? "Try adjusting your search or filter criteria to find more resources"
                      : "Start building your professional resource library by adding evidence-based materials"}
                  </p>
                  {!searchTerm && categoryFilter === "all" && typeFilter === "all" && (
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Professional Resource
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

      {/* Share Modal */}
      {shareModal && (
        <Dialog open={!!shareModal} onOpenChange={() => setShareModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Professional Resource</DialogTitle>
              <DialogDescription>
                Share "{shareModal.title}" with your clients or colleagues
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Button 
                className="w-full" 
                onClick={() => {
                  window.open(`mailto:?subject=${encodeURIComponent(shareModal.title)}&body=${encodeURIComponent(`Check out this professional resource: ${shareModal.title}\n\n${shareModal.description}\n\nLink: ${window.location.origin}/resources/${shareModal.id}`)}`)
                  setShareModal(null)
                }}
              >
                <Mail className="h-4 w-4 mr-2" />
                Share via Email
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  copyResourceLink(shareModal)
                  setShareModal(null)
                }}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy Professional Link
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
