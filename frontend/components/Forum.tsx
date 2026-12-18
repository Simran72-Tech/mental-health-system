

import React, { useState, useEffect } from 'react';
import { Plus, MessageSquare, ThumbsUp, Eye, Clock, Shield, Send, User, Users as UsersIcon, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

type Post = {
  id: string;
  title: string;
  content: string;
  author: string;
  author_name: string;
  is_anonymous: boolean;
  category: string;
  created_at: string;
  replies_count: number;
  upvotes: number;
  user_has_upvoted: boolean;
};

type Reply = {
  id: string;
  content: string;
  author_name: string;
  is_anonymous: boolean;
  created_at: string;
  upvotes: number;
  user_has_upvoted: boolean;
};

const Forum: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [replies, setReplies] = useState<{ [postId: string]: Reply[] }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [showReplies, setShowReplies] = useState<{ [postId: string]: boolean }>({});
  const [newReply, setNewReply] = useState<{ [postId: string]: string }>({});
  
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'Coping Strategies',
    is_anonymous: true
  });

  const categories = [
    { id: 'Coping Strategies', label: 'Coping Strategies', color: 'from-blue-500 to-indigo-500', icon: '🧘' },
    { id: 'Motivational Stories', label: 'Motivational Stories', color: 'from-green-500 to-teal-500', icon: '🌟' },
    { id: 'Ask for Help', label: 'Ask for Help', color: 'from-purple-500 to-pink-500', icon: '🤝' },
    { id: 'General Discussion', label: 'General Discussion', color: 'from-orange-500 to-red-500', icon: '💭' },
    { id: 'Academic Support', label: 'Academic Support', color: 'from-cyan-500 to-blue-500', icon: '📚' },
    { id: 'Wellness Tips', label: 'Wellness Tips', color: 'from-emerald-500 to-green-500', icon: '💚' }
  ];

  // Anonymous name generator
  const generateAnonymousName = () => {
    const adjectives = ['Brave', 'Kind', 'Strong', 'Wise', 'Caring', 'Hopeful', 'Calm', 'Bright', 'Gentle', 'Peaceful'];
    const nouns = ['Student', 'Warrior', 'Helper', 'Friend', 'Seeker', 'Dreamer', 'Soul', 'Heart', 'Mind', 'Spirit'];
    const randomNum = Math.floor(Math.random() * 999) + 1;
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    
    return `${adjective}${noun}${randomNum}`;
  };

  useEffect(() => {
    initializeUser();
    loadPosts();
  }, []);

  const initializeUser = async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      setUser(user);
    } catch (error: any) {
      console.error('Error getting user:', error);
      setError('Authentication error');
    }
  };

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load posts with upvotes and reply counts
      const { data: postsData, error: postsError } = await supabase
        .from('forum_posts')
        .select(`
          *,
          forum_replies!inner(count),
          forum_post_upvotes!inner(count)
        `)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      // Get current user's upvotes
      let userUpvotes: any[] = [];
      if (user) {
        const { data: upvotesData, error: upvotesError } = await supabase
          .from('forum_post_upvotes')
          .select('post_id')
          .eq('user_id', user.id);

        if (!upvotesError) {
          userUpvotes = upvotesData || [];
        }
      }

      // Transform data
      const transformedPosts: Post[] = postsData?.map(post => ({
        id: post.id,
        title: post.title,
        content: post.content,
        author: post.user_id,
        author_name: post.author_name || 'Anonymous',
        is_anonymous: post.is_anonymous,
        category: post.category,
        created_at: post.created_at,
        replies_count: post.forum_replies?.length || 0,
        upvotes: post.forum_post_upvotes?.length || 0,
        user_has_upvoted: userUpvotes.some(upvote => upvote.post_id === post.id)
      })) || [];

      setPosts(transformedPosts);

    } catch (error: any) {
      console.error('Error loading posts:', error);
      setError('Failed to load forum posts');
    } finally {
      setLoading(false);
    }
  };

  const loadReplies = async (postId: string) => {
    try {
      // Load replies with upvotes
      const { data: repliesData, error: repliesError } = await supabase
        .from('forum_replies')
        .select(`
          *,
          forum_reply_upvotes!inner(count)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (repliesError) throw repliesError;

      // Get current user's reply upvotes
      let userUpvotes: any[] = [];
      if (user) {
        const { data: upvotesData, error: upvotesError } = await supabase
          .from('forum_reply_upvotes')
          .select('reply_id')
          .eq('user_id', user.id);

        if (!upvotesError) {
          userUpvotes = upvotesData || [];
        }
      }

      // Transform reply data
      const transformedReplies: Reply[] = repliesData?.map(reply => ({
        id: reply.id,
        content: reply.content,
        author_name: reply.author_name || 'Anonymous',
        is_anonymous: reply.is_anonymous,
        created_at: reply.created_at,
        upvotes: reply.forum_reply_upvotes?.length || 0,
        user_has_upvoted: userUpvotes.some(upvote => upvote.reply_id === reply.id)
      })) || [];

      setReplies(prev => ({ ...prev, [postId]: transformedReplies }));

    } catch (error: any) {
      console.error('Error loading replies:', error);
      setError('Failed to load replies');
    }
  };

  const handleNewPost = async () => {
    if (!newPost.title.trim() || !newPost.content.trim() || !user) {
      setError('Please fill in all fields and make sure you are logged in');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const authorName = newPost.is_anonymous ? generateAnonymousName() : user.user_metadata?.full_name || user.email;

      const { data, error } = await supabase
        .from('forum_posts')
        .insert([
          {
            user_id: user.id,
            title: newPost.title.trim(),
            content: newPost.content.trim(),
            category: newPost.category,
            is_anonymous: newPost.is_anonymous,
            author_name: authorName
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Reset form and refresh posts
      setNewPost({ title: '', content: '', category: 'Coping Strategies', is_anonymous: true });
      setShowNewPostForm(false);
      await loadPosts();

    } catch (error: any) {
      console.error('Error creating post:', error);
      setError('Failed to create post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvotePost = async (postId: string) => {
    if (!user) {
      setError('Please log in to upvote posts');
      return;
    }

    try {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      if (post.user_has_upvoted) {
        // Remove upvote
        const { error } = await supabase
          .from('forum_post_upvotes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Add upvote
        const { error } = await supabase
          .from('forum_post_upvotes')
          .insert([{ post_id: postId, user_id: user.id }]);

        if (error) throw error;
      }

      // Update local state
      setPosts(posts.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              upvotes: post.user_has_upvoted ? post.upvotes - 1 : post.upvotes + 1,
              user_has_upvoted: !post.user_has_upvoted 
            }
          : post
      ));

    } catch (error: any) {
      console.error('Error handling upvote:', error);
      setError('Failed to update upvote');
    }
  };

  const handleReply = async (postId: string) => {
    const replyContent = newReply[postId]?.trim();
    if (!replyContent || !user) {
      setError('Please enter a reply and make sure you are logged in');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const authorName = generateAnonymousName(); // Always anonymous for replies for privacy

      const { data, error } = await supabase
        .from('forum_replies')
        .insert([
          {
            post_id: postId,
            user_id: user.id,
            content: replyContent,
            is_anonymous: true,
            author_name: authorName
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Clear reply input and refresh
      setNewReply(prev => ({ ...prev, [postId]: '' }));
      await loadReplies(postId);
      await loadPosts(); // Refresh to update reply counts

    } catch (error: any) {
      console.error('Error creating reply:', error);
      setError('Failed to post reply. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleReplies = async (postId: string) => {
    const isCurrentlyShowing = showReplies[postId];
    
    if (!isCurrentlyShowing) {
      await loadReplies(postId);
    }
    
    setShowReplies(prev => ({ ...prev, [postId]: !isCurrentlyShowing }));
  };

  const getCategoryColor = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.color || 'from-gray-500 to-gray-600';
  };

  const getCategoryIcon = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.icon || '💭';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading forum...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 transition-all duration-500">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-3">
            🤝 Peer Support Forum
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Connect with fellow students in a safe, supportive community where your voice matters
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50 dark:bg-red-950/20">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800 dark:text-red-400">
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

        {/* Safety Notice */}
        <Card className="mb-8 border-0 shadow-xl bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-green-100 dark:bg-green-800 rounded-full">
                <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  🛡️ Safe Space Guidelines
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  This is a judgment-free zone where every voice is valued. Be respectful, supportive, and remember that everyone's journey is unique. 
                  Anonymous posting is available for your comfort and privacy.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200">
                    Anonymous Friendly
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200">
                    Peer Support
                  </Badge>
                  <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-200">
                    Safe Space
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Enhanced Categories Sidebar */}
          <div className="lg:w-1/4">
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <UsersIcon className="h-5 w-5 mr-2" />
                  Categories
                </CardTitle>
                <CardDescription>
                  {posts.length} total posts across all topics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categories.map((category) => {
                    const categoryPostCount = posts.filter(p => p.category === category.id).length;
                    return (
                      <Card
                        key={category.id}
                        className={`border-0 bg-gradient-to-r ${category.color} text-white transform hover:scale-105 transition-all duration-200 cursor-pointer`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium flex items-center">
                                <span className="mr-2 text-lg">{category.icon}</span>
                                {category.label}
                              </div>
                              <div className="text-sm text-white/80 mt-1">
                                {categoryPostCount} posts
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Forum */}
          <div className="lg:w-3/4 space-y-6">
            {/* New Post Button */}
            <div className="animate-slide-up">
              <Button
                onClick={() => setShowNewPostForm(true)}
                className="w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white py-6 rounded-2xl font-semibold transform hover:scale-[1.02] transition-all duration-200 shadow-xl"
                size="lg"
              >
                <Plus className="h-5 w-5 mr-2" />
                Share Your Thoughts & Connect With Others
              </Button>
            </div>

            {/* New Post Form */}
            {showNewPostForm && (
              <Card className="border-0 shadow-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm animate-in fade-in-0 slide-in-from-top-4 duration-300">
                <CardHeader>
                  <CardTitle className="text-xl">✨ Create New Post</CardTitle>
                  <CardDescription>
                    Share your thoughts, ask questions, or offer support to the community
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <input
                    type="text"
                    placeholder="What's on your mind? (e.g., How do you deal with exam stress?)"
                    value={newPost.title}
                    onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border-2 border-transparent focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-200"
                    maxLength={200}
                  />
                  <textarea
                    placeholder="Share your thoughts, experiences, or questions. Remember, this is a safe space where your voice matters..."
                    value={newPost.content}
                    onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border-2 border-transparent focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-200 resize-none"
                    rows={5}
                    maxLength={2000}
                  />
                  <div className="flex flex-col sm:flex-row gap-4">
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost({...newPost, category: e.target.value})}
                      className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border-2 border-transparent focus:border-teal-500 transition-all duration-200"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.icon} {cat.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPost.is_anonymous}
                        onChange={(e) => setNewPost({...newPost, is_anonymous: e.target.checked})}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded-md border-2 mr-3 transition-all duration-200 flex items-center justify-center ${
                        newPost.is_anonymous 
                          ? 'bg-teal-500 border-teal-500' 
                          : 'border-gray-300 dark:border-gray-600 hover:border-teal-400'
                      }`}>
                        {newPost.is_anonymous && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className="text-gray-900 dark:text-white">Post anonymously (recommended)</span>
                    </label>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button
                      onClick={handleNewPost}
                      disabled={submitting || !newPost.title.trim() || !newPost.content.trim()}
                      className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-6 py-2 rounded-xl font-medium transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Post
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => setShowNewPostForm(false)}
                      variant="outline"
                      className="px-6 py-2 rounded-xl font-medium transform hover:scale-105 transition-all duration-200"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Posts */}
            <div className="space-y-6">
              {posts.map((post, index) => (
                <Card
                  key={post.id}
                  className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transform hover:scale-[1.01] transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${(index + 1) * 0.1}s` }}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Badge className={`bg-gradient-to-r ${getCategoryColor(post.category)} text-white border-0`}>
                          <span className="mr-1">{getCategoryIcon(post.category)}</span>
                          {post.category}
                        </Badge>
                        <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
                          <Clock className="h-4 w-4 mr-1" />
                          {formatTimeAgo(post.created_at)}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 text-sm">
                        {post.is_anonymous ? (
                          <div className="flex items-center">
                            <Shield className="h-4 w-4 mr-1" />
                            <span>{post.author_name}</span>
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-1" />
                            <span>{post.author_name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <CardTitle className="text-xl text-gray-900 dark:text-white leading-tight">
                      {post.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed whitespace-pre-wrap">
                      {post.content}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-600">
                      <div className="flex items-center space-x-6">
                        <button
                          onClick={() => handleUpvotePost(post.id)}
                          className={`flex items-center space-x-2 transition-all duration-200 transform hover:scale-110 ${
                            post.user_has_upvoted 
                              ? 'text-teal-600 dark:text-teal-400' 
                              : 'text-gray-500 dark:text-gray-400 hover:text-teal-500'
                          }`}
                        >
                          <ThumbsUp className={`h-5 w-5 ${post.user_has_upvoted ? 'fill-current' : ''}`} />
                          <span>{post.upvotes}</span>
                        </button>
                        <button
                          onClick={() => toggleReplies(post.id)}
                          className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors duration-200"
                        >
                          <MessageSquare className="h-5 w-5" />
                          <span>{post.replies_count} replies</span>
                        </button>
                      </div>
                      <Button
                        onClick={() => toggleReplies(post.id)}
                        className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-4 py-2 rounded-xl font-medium transform hover:scale-105 transition-all duration-200"
                      >
                        {showReplies[post.id] ? 'Hide Replies' : 'View Replies'}
                      </Button>
                    </div>

                    {/* Replies Section */}
                    {showReplies[post.id] && (
                      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                        {/* Reply Input */}
                        <div className="flex gap-3 mb-4">
                          <input
                            type="text"
                            placeholder="Write a supportive reply..."
                            value={newReply[post.id] || ''}
                            onChange={(e) => setNewReply(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleReply(post.id);
                              }
                            }}
                            className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border-2 border-transparent focus:border-teal-500 transition-all duration-200"
                            maxLength={500}
                          />
                          <Button
                            onClick={() => handleReply(post.id)}
                            disabled={submitting || !newReply[post.id]?.trim()}
                            className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {submitting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                          </Button>
                        </div>

                        {/* Replies List */}
                        <ScrollArea className="max-h-96">
                          <div className="space-y-4">
                            {replies[post.id]?.map((reply) => (
                              <div key={reply.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                                    <Shield className="h-4 w-4" />
                                    <span>{reply.author_name}</span>
                                    <span>•</span>
                                    <span>{formatTimeAgo(reply.created_at)}</span>
                                  </div>
                                  <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                                    <ThumbsUp className="h-4 w-4" />
                                    <span>{reply.upvotes}</span>
                                  </div>
                                </div>
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                  {reply.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Empty State */}
            {posts.length === 0 && !loading && (
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Start the Conversation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Be the first to share your thoughts and connect with the community
                  </p>
                  <Button
                    onClick={() => setShowNewPostForm(true)}
                    className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Post
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Forum;
