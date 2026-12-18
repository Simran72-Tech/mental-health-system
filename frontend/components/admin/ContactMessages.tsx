// components/admin/ContactMessages.tsx
"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Mail, 
  Clock, 
  User, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle, 
  Star,
  Reply,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'unread' | 'read' | 'replied' | 'resolved'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  created_at: string
  admin_notes?: string
}

export function ContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'replied' | 'resolved'>('all')

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Error loading messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateMessageStatus = async (messageId: string, status: ContactMessage['status']) => {
    try {
      const { error } = await supabase
        .from('contact_messages')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', messageId)

      if (error) throw error
      await loadMessages()
    } catch (error) {
      console.error('Error updating message:', error)
    }
  }

  const saveAdminNotes = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('contact_messages')
        .update({ 
          admin_notes: adminNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', messageId)

      if (error) throw error
      setAdminNotes('')
      await loadMessages()
    } catch (error) {
      console.error('Error saving notes:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unread': return 'bg-red-100 text-red-800'
      case 'read': return 'bg-blue-100 text-blue-800'
      case 'replied': return 'bg-green-100 text-green-800'
      case 'resolved': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'normal': return 'bg-blue-500'
      case 'low': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const filteredMessages = messages.filter(msg => 
    filter === 'all' || msg.status === filter
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Contact Messages ({messages.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex space-x-2 mb-6">
            {(['all', 'unread', 'read', 'replied', 'resolved'] as const).map(status => (
              <Button
                key={status}
                variant={filter === status ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(status)}
                className="capitalize"
              >
                {status} ({status === 'all' ? messages.length : messages.filter(m => m.status === status).length})
              </Button>
            ))}
          </div>

          {/* Messages List */}
          <div className="grid gap-4 lg:grid-cols-2">
            <ScrollArea className="h-[600px]">
              <div className="space-y-4 pr-4">
                {filteredMessages.map((message) => (
                  <Card 
                    key={message.id} 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedMessage?.id === message.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => {
                      setSelectedMessage(message)
                      setAdminNotes(message.admin_notes || '')
                      if (message.status === 'unread') {
                        updateMessageStatus(message.id, 'read')
                      }
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getPriorityColor(message.priority)}`}></div>
                          <span className="font-medium">{message.name}</span>
                          <Badge className={getStatusColor(message.status)}>
                            {message.status}
                          </Badge>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDate(message.created_at)}
                        </span>
                      </div>
                      <h4 className="font-medium mb-1">{message.subject}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">{message.message}</p>
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <Mail className="h-3 w-3 mr-1" />
                        {message.email}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            {/* Message Detail */}
            <div>
              {selectedMessage ? (
                <Card className="h-[600px]">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{selectedMessage.subject}</CardTitle>
                        <p className="text-sm text-gray-600">
                          From: {selectedMessage.name} ({selectedMessage.email})
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(selectedMessage.created_at)}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Badge className={getStatusColor(selectedMessage.status)}>
                          {selectedMessage.status}
                        </Badge>
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(selectedMessage.priority)}`}></div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Message Content */}
                    <div>
                      <h4 className="font-medium mb-2">Message:</h4>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="whitespace-pre-wrap">{selectedMessage.message}</p>
                      </div>
                    </div>

                    {/* Admin Notes */}
                    <div>
                      <h4 className="font-medium mb-2">Admin Notes:</h4>
                      {selectedMessage.admin_notes && (
                        <div className="bg-blue-50 p-3 rounded-lg mb-2">
                          <p className="text-sm">{selectedMessage.admin_notes}</p>
                        </div>
                      )}
                      <Textarea
                        placeholder="Add your notes..."
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        className="mb-2"
                        rows={3}
                      />
                      <Button 
                        size="sm"
                        onClick={() => saveAdminNotes(selectedMessage.id)}
                        disabled={!adminNotes.trim()}
                      >
                        Save Notes
                      </Button>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2 pt-4 border-t">
                      <Button
                        size="sm"
                        onClick={() => updateMessageStatus(selectedMessage.id, 'replied')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Reply className="h-4 w-4 mr-1" />
                        Mark Replied
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateMessageStatus(selectedMessage.id, 'resolved')}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="h-[600px] flex items-center justify-center">
                  <CardContent className="text-center">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">Select a message to view details</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
