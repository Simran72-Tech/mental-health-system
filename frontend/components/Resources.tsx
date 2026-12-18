// import React, { useState } from 'react';
// import { Search, Filter, Video, Headphones, FileText, Download, Play, Eye } from 'lucide-react';

// type Resource = {
//   id: number;
//   title: string;
//   type: 'video' | 'audio' | 'pdf';
//   category: string;
//   duration?: string;
//   description: string;
//   thumbnail: string;
// };

// const Resources: React.FC = () => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedType, setSelectedType] = useState('all');
//   const [selectedCategory, setSelectedCategory] = useState('all');

//   const resources: Resource[] = [
//     {
//       id: 1,
//       title: "Mindfulness Meditation for Anxiety",
//       type: "video",
//       category: "anxiety",
//       duration: "15 min",
//       description: "A guided meditation session to help manage anxiety and find inner calm.",
//       thumbnail: "https://images.pexels.com/photos/3759657/pexels-photo-3759657.jpeg"
//     },
//     {
//       id: 2,
//       title: "Deep Breathing Exercises",
//       type: "audio",
//       category: "stress",
//       duration: "10 min",
//       description: "Relaxing breathing exercises to reduce stress and promote relaxation.",
//       thumbnail: "https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg"
//     },
//     {
//       id: 3,
//       title: "Understanding Depression: A Student's Guide",
//       type: "pdf",
//       category: "depression",
//       description: "Comprehensive guide about depression symptoms, causes, and coping strategies.",
//       thumbnail: "https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg"
//     },
//     {
//       id: 4,
//       title: "Building Self-Confidence",
//       type: "video",
//       category: "motivation",
//       duration: "22 min",
//       description: "Practical tips and exercises to build lasting self-confidence and self-esteem.",
//       thumbnail: "https://images.pexels.com/photos/3768911/pexels-photo-3768911.jpeg"
//     },
//     {
//       id: 5,
//       title: "Sleep Meditation for Better Rest",
//       type: "audio",
//       category: "stress",
//       duration: "30 min",
//       description: "Calming meditation to help you fall asleep and improve sleep quality.",
//       thumbnail: "https://images.pexels.com/photos/3771069/pexels-photo-3771069.jpeg"
//     },
//     {
//       id: 6,
//       title: "Coping with Academic Pressure",
//       type: "pdf",
//       category: "stress",
//       description: "Strategies for managing academic stress and maintaining work-life balance.",
//       thumbnail: "https://images.pexels.com/photos/4050320/pexels-photo-4050320.jpeg"
//     }
//   ];

//   const categories = [
//     { id: 'all', label: 'All Categories' },
//     { id: 'stress', label: 'Stress Management' },
//     { id: 'anxiety', label: 'Anxiety Support' },
//     { id: 'depression', label: 'Depression Help' },
//     { id: 'motivation', label: 'Motivation & Growth' }
//   ];

//   const types = [
//     { id: 'all', label: 'All Types' },
//     { id: 'video', label: 'Videos' },
//     { id: 'audio', label: 'Audio' },
//     { id: 'pdf', label: 'PDFs' }
//   ];

//   const filteredResources = resources.filter(resource => {
//     const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          resource.description.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchesType = selectedType === 'all' || resource.type === selectedType;
//     const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    
//     return matchesSearch && matchesType && matchesCategory;
//   });

//   const getTypeIcon = (type: string) => {
//     switch (type) {
//       case 'video': return Video;
//       case 'audio': return Headphones;
//       case 'pdf': return FileText;
//       default: return FileText;
//     }
//   };

//   const getTypeColor = (type: string) => {
//     switch (type) {
//       case 'video': return 'from-red-500 to-pink-500';
//       case 'audio': return 'from-purple-500 to-indigo-500';
//       case 'pdf': return 'from-green-500 to-teal-500';
//       default: return 'from-gray-500 to-gray-600';
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="mb-8 animate-fade-in">
//           <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Wellness Resource Hub</h1>
//           <p className="text-gray-600 dark:text-gray-400">
//             Discover helpful resources for mental health, stress relief, and personal growth
//           </p>
//         </div>

//         {/* Search and Filters */}
//         <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg animate-slide-up">
//           <div className="flex flex-col md:flex-row gap-4">
//             {/* Search Bar */}
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
//               <input
//                 type="text"
//                 placeholder="Search resources..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-200"
//               />
//             </div>

//             {/* Type Filter */}
//             <select
//               value={selectedType}
//               onChange={(e) => setSelectedType(e.target.value)}
//               className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-200"
//             >
//               {types.map(type => (
//                 <option key={type.id} value={type.id}>{type.label}</option>
//               ))}
//             </select>

//             {/* Category Filter */}
//             <select
//               value={selectedCategory}
//               onChange={(e) => setSelectedCategory(e.target.value)}
//               className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-200"
//             >
//               {categories.map(category => (
//                 <option key={category.id} value={category.id}>{category.label}</option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {/* Resources Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filteredResources.map((resource, index) => {
//             const TypeIcon = getTypeIcon(resource.type);
//             return (
//               <div
//                 key={resource.id}
//                 className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300 animate-slide-up"
//                 style={{ animationDelay: `${index * 0.1}s` }}
//               >
//                 <div className="relative">
//                   <img
//                     src={resource.thumbnail}
//                     alt={resource.title}
//                     className="w-full h-48 object-cover"
//                   />
//                   <div className={`absolute top-4 left-4 bg-gradient-to-r ${getTypeColor(resource.type)} text-white px-3 py-1 rounded-full flex items-center`}>
//                     <TypeIcon className="h-4 w-4 mr-1" />
//                     <span className="text-sm font-medium capitalize">{resource.type}</span>
//                   </div>
//                   {resource.duration && (
//                     <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded-lg text-sm">
//                       {resource.duration}
//                     </div>
//                   )}
//                 </div>

//                 <div className="p-6">
//                   <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
//                     {resource.title}
//                   </h3>
//                   <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
//                     {resource.description}
//                   </p>
                  
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
//                       {resource.category.replace('-', ' ')}
//                     </span>
                    
//                     <button className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-4 py-2 rounded-xl font-medium transform hover:scale-105 transition-all duration-200 flex items-center">
//                       {resource.type === 'video' ? (
//                         <>
//                           <Play className="h-4 w-4 mr-1" />
//                           Watch
//                         </>
//                       ) : resource.type === 'audio' ? (
//                         <>
//                           <Play className="h-4 w-4 mr-1" />
//                           Listen
//                         </>
//                       ) : (
//                         <>
//                           <Eye className="h-4 w-4 mr-1" />
//                           Read
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {filteredResources.length === 0 && (
//           <div className="text-center py-12 animate-fade-in">
//             <div className="text-gray-400 dark:text-gray-500 mb-4">
//               <Search className="h-12 w-12 mx-auto" />
//             </div>
//             <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No resources found</h3>
//             <p className="text-gray-600 dark:text-gray-400">
//               Try adjusting your search terms or filters to find what you're looking for.
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Resources;



"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { 
  Search, Download, Eye, BookOpen, Filter, Star, Clock, 
  FileText, Image, Video, Link2, Heart, Share2, Bookmark,
  TrendingUp, Users, Calendar, Tag, ExternalLink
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
  is_active: boolean
  created_at: string
  downloads_count: number
  views_count: number
  likes_count: number
  tags?: string[]
}

export default function StudentResourcesDashboard() {
  const [resources, setResources] = useState<Resource[]>([])
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [sortBy, setSortBy] = useState('latest')

  const categories = [
    'Mental Health', 'Academic Support', 'Wellness', 'Crisis Resources', 
    'Self-Help', 'Stress Management', 'Anxiety & Depression', 'Study Skills',
    'Relationship Help', 'Career Guidance'
  ]

  useEffect(() => {
    fetchResources()
  }, [])

  useEffect(() => {
    filterAndSortResources()
  }, [resources, searchTerm, filterCategory, sortBy])

  const fetchResources = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      setResources(data || [])
    } catch (error) {
      console.error('Error fetching resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortResources = () => {
    let filtered = [...resources]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(resource => resource.category === filterCategory)
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.downloads_count + b.views_count) - (a.downloads_count + a.views_count)
        case 'downloads':
          return b.downloads_count - a.downloads_count
        case 'views':
          return b.views_count - a.views_count
        case 'title':
          return a.title.localeCompare(b.title)
        default: // latest
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

    setFilteredResources(filtered)
  }

  const handleDownload = async (resource: Resource) => {
    if (resource.file_url) {
      // Increment download count
      try {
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
      } catch (error) {
        console.error('Error updating download count:', error)
      }

      // Open file
      window.open(resource.file_url, '_blank')
    }
  }

  const handleView = async (resource: Resource) => {
    // Increment view count
    try {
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
    } catch (error) {
      console.error('Error updating view count:', error)
    }
  }

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="w-5 h-5 text-gray-600" />
    
    if (fileType.includes('pdf')) return <FileText className="w-5 h-5 text-red-600" />
    if (fileType.includes('image')) return <Image className="w-5 h-5 text-green-600" />
    if (fileType.includes('video')) return <Video className="w-5 h-5 text-purple-600" />
    return <FileText className="w-5 h-5 text-gray-600" />
  }

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return ''
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Mental Health': 'bg-purple-100 text-purple-800',
      'Academic Support': 'bg-blue-100 text-blue-800',
      'Wellness': 'bg-green-100 text-green-800',
      'Crisis Resources': 'bg-red-100 text-red-800',
      'Self-Help': 'bg-orange-100 text-orange-800',
      'Stress Management': 'bg-teal-100 text-teal-800',
      'Anxiety & Depression': 'bg-indigo-100 text-indigo-800',
      'Study Skills': 'bg-yellow-100 text-yellow-800',
      'Relationship Help': 'bg-pink-100 text-pink-800',
      'Career Guidance': 'bg-cyan-100 text-cyan-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <BookOpen className="w-12 h-12 animate-pulse text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading resources...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resource Library</h1>
        <p className="text-gray-600">Discover helpful resources for your mental health and academic success</p>
        <div className="flex items-center space-x-6 mt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <BookOpen className="w-4 h-4" />
            <span>{resources.length} resources available</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <TrendingUp className="w-4 h-4" />
            <span>{resources.reduce((sum, r) => sum + r.downloads_count, 0)} total downloads</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Resources</p>
              <p className="text-2xl font-bold">{resources.length}</p>
            </div>
            <BookOpen className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Most Popular</p>
              <p className="text-lg font-bold">
                {resources.sort((a, b) => b.downloads_count - a.downloads_count)[0]?.category || 'N/A'}
              </p>
            </div>
            <Star className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">New This Month</p>
              <p className="text-2xl font-bold">
                {resources.filter(r => 
                  new Date(r.created_at).getMonth() === new Date().getMonth()
                ).length}
              </p>
            </div>
            <Calendar className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Total Views</p>
              <p className="text-2xl font-bold">
                {resources.reduce((sum, r) => sum + r.views_count, 0)}
              </p>
            </div>
            <Eye className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="latest">Latest</option>
              <option value="popular">Most Popular</option>
              <option value="downloads">Most Downloaded</option>
              <option value="views">Most Viewed</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <div
            key={resource.id}
            className="bg-white rounded-xl shadow-sm border hover:shadow-lg transition-all duration-300 group overflow-hidden"
          >
            {/* Card Header */}
            <div className="p-6">
              <div className="flex items-start space-x-3 mb-4">
                <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                  {getFileIcon(resource.file_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {resource.title}
                  </h3>
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full mt-1 ${getCategoryColor(resource.category)}`}>
                    {resource.category}
                  </span>
                </div>
              </div>

              {resource.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {resource.description}
                </p>
              )}

              {resource.file_name && (
                <div className="flex items-center space-x-2 text-xs text-gray-500 mb-4 p-2 bg-gray-50 rounded">
                  <span className="truncate flex-1">{resource.file_name}</span>
                  <span>{formatFileSize(resource.file_size)}</span>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 text-center mb-4 p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-lg font-bold text-blue-600">{resource.downloads_count}</p>
                  <p className="text-xs text-gray-500">Downloads</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-600">{resource.views_count}</p>
                  <p className="text-xs text-gray-500">Views</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-purple-600">{resource.likes_count}</p>
                  <p className="text-xs text-gray-500">Likes</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                {resource.file_url && (
                  <button
                    onClick={() => handleDownload(resource)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                )}
                
                {resource.content && (
                  <button
                    onClick={() => {
                      handleView(resource)
                      // Open modal or navigate to detail page
                    }}
                    className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                )}
                
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  <Heart className="w-4 h-4" />
                </button>
                
                <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Added {new Date(resource.created_at).toLocaleDateString()}</span>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && !loading && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900">No resources found</h3>
          <p className="text-gray-600">
            {searchTerm || filterCategory !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'No resources available at the moment.'
            }
          </p>
        </div>
      )}
    </div>
  )
}
