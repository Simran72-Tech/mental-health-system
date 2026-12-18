'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useChat, ChatRoom, ChatMessage } from '@/hooks/useChat'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  MessageSquare, 
  Send, 
  Loader2, 
  Users, 
  Plus,
  AlertCircle,
  Search
} from 'lucide-react'

interface ChatProps {
  userId: string
  userType: 'student' | 'counselor'
  className?: string
}

export const Chat: React.FC<ChatProps> = ({ userId, userType, className = '' }) => {
  const { rooms, messages, loading, error, loadMessages, sendMessage, getOrCreateDirectRoom } = useChat(userId, userType)
  
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Filter rooms based on search
  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.participants.some(p => 
      p.user_name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages[selectedRoom?.id || '']])

  // Load messages when room is selected
  useEffect(() => {
    if (selectedRoom && !messages[selectedRoom.id]) {
      loadMessages(selectedRoom.id)
    }
  }, [selectedRoom, loadMessages, messages])

  const handleSendMessage = async () => {
    if (!selectedRoom || !newMessage.trim() || sendingMessage) return

    setSendingMessage(true)
    try {
      await sendMessage(selectedRoom.id, newMessage)
      setNewMessage('')
    } catch (err) {
      console.error('Failed to send message:', err)
    } finally {
      setSendingMessage(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString()
    }
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert className={className}>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load chat: {error}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className={`flex h-full ${className}`}>
      {/* Rooms List */}
      <div className="w-1/3 border-r">
        <Card className="h-full rounded-none border-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5" />
                <span>Messages</span>
              </CardTitle>
              <Button size="sm" variant="ghost">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              {filteredRooms.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No conversations yet</p>
                  <p className="text-sm">Start a new conversation</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredRooms.map((room) => {
                    const otherParticipant = room.participants.find(p => p.user_id !== userId)
                    const lastMessage = room.last_message
                    
                    return (
                      <div
                        key={room.id}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedRoom?.id === room.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                        }`}
                        onClick={() => setSelectedRoom(room)}
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={otherParticipant?.avatar_url} />
                            <AvatarFallback>
                              {otherParticipant?.user_name?.charAt(0) || room.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-semibold text-sm truncate">
                                {room.type === 'direct' 
                                  ? otherParticipant?.user_name || `${otherParticipant?.user_type} User`
                                  : room.name
                                }
                              </p>
                              {lastMessage && (
                                <span className="text-xs text-gray-500">
                                  {formatTime(lastMessage.created_at)}
                                </span>
                              )}
                            </div>
                            
                            {lastMessage && (
                              <p className="text-xs text-gray-600 truncate">
                                {lastMessage.message_type === 'text' 
                                  ? lastMessage.content 
                                  : `📎 ${lastMessage.message_type}`
                                }
                              </p>
                            )}
                            
                            <div className="flex items-center justify-between mt-2">
                              <Badge variant="outline" className="text-xs">
                                {room.type}
                              </Badge>
                              {room.unread_count > 0 && (
                                <Badge className="text-xs bg-blue-500">
                                  {room.unread_count}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Messages Area */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-white">
              <div className="flex items-center space-x-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    {selectedRoom.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{selectedRoom.name}</h3>
                  <p className="text-sm text-gray-500">
                    {selectedRoom.participants.length} participants
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {(messages[selectedRoom.id] || []).map((message, index) => {
                  const prevMessage = messages[selectedRoom.id]?.[index - 1]
                  const showDateHeader = !prevMessage || 
                    formatDate(message.created_at) !== formatDate(prevMessage.created_at)
                  
                  const isFromCurrentUser = message.sender_id === userId
                  
                  return (
                    <div key={message.id}>
                      {showDateHeader && (
                        <div className="flex justify-center my-4">
                          <span className="px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                            {formatDate(message.created_at)}
                          </span>
                        </div>
                      )}
                      
                      <div className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] ${isFromCurrentUser ? 'order-2' : ''}`}>
                          {!isFromCurrentUser && (
                            <div className="flex items-center space-x-2 mb-1">
                              <Avatar className="w-6 h-6">
                                <AvatarFallback className="text-xs">
                                  {message.sender_name?.charAt(0) || 'U'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-gray-500">
                                {message.sender_name || 'User'}
                              </span>
                            </div>
                          )}
                          
                          <div className={`rounded-lg p-3 ${
                            isFromCurrentUser 
                              ? 'bg-blue-500 text-white' 
                              : 'bg-gray-100 text-gray-900'
                          }`}>
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 ${
                              isFromCurrentUser ? 'text-blue-100' : 'text-gray-500'
                            }`}>
                              {formatTime(message.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t bg-white">
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={sendingMessage}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={sendingMessage || !newMessage.trim()}
                  size="sm"
                >
                  {sendingMessage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-500">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">Select a conversation</p>
              <p className="text-sm">Choose a chat from the sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
