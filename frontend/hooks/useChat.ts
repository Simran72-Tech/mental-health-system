import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'

export interface ChatRoom {
  id: string
  name: string
  type: 'direct' | 'group' | 'support'
  created_by: string
  created_at: string
  updated_at: string
  is_active: boolean
  last_message_at: string
  participants: ChatParticipant[]
  unread_count: number
  last_message?: ChatMessage
}

export interface ChatParticipant {
  id: string
  room_id: string
  user_id: string
  user_type: 'student' | 'counselor' | 'admin'
  joined_at: string
  last_seen_at: string
  is_active: boolean
  user_name?: string
  avatar_url?: string
}

export interface ChatMessage {
  id: string
  room_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file' | 'system'
  reply_to?: string
  edited_at?: string
  created_at: string
  is_deleted: boolean
  metadata: any
  sender_name?: string
  sender_type?: string
}

// UUID validation regex
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const useChat = (userId: string, userType: 'student' | 'counselor') => {
  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const subscriptionRef = useRef<any>(null)

  // FIXED: Load chat rooms with comprehensive error handling
  const loadRooms = useCallback(async () => {
    // Early return if userId is invalid
    if (!userId || !uuidRegex.test(userId)) {
      console.warn('⚠️ Invalid userId format:', userId)
      setError('Invalid user ID format')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('🔍 Loading chat rooms for user:', userId, 'type:', userType)

      // Step 1: Check if tables exist by testing a simple query
      let tablesExist = false
      try {
        const { data: testQuery, error: testError } = await supabase
          .from('chat_rooms')
          .select('id')
          .limit(1)

        if (testError) {
          throw testError
        }
        tablesExist = true
        console.log('✅ Chat tables exist')
      } catch (tableError: any) {
        console.error('❌ Chat tables test failed:', tableError)
        
        if (tableError?.code === '42P01' || 
            (tableError?.message && tableError.message.includes('relation') && tableError.message.includes('does not exist'))) {
          setError('Chat system is not set up. Please run the database setup first.')
        } else if (tableError?.code === '42501' || 
                   (tableError?.message && tableError.message.includes('permission denied'))) {
          setError('Permission denied. Please check your database access.')
        } else if (Object.keys(tableError || {}).length === 0) {
          setError('Unknown database error. Please check your Supabase configuration.')
        } else {
          setError(`Database error: ${tableError?.message || 'Unknown error'}`)
        }
        setLoading(false)
        return
      }

      // Step 2: Load user's chat rooms if tables exist
      let roomsResult
      let roomsError = null

      try {
        roomsResult = await supabase
          .from('chat_participants')
          .select(`
            room_id,
            chat_rooms!inner (
              id,
              name,
              type,
              created_by,
              created_at,
              updated_at,
              is_active,
              last_message_at
            )
          `)
          .eq('user_id', userId)
          .eq('is_active', true)
          .eq('chat_rooms.is_active', true)

        console.log('📥 Rooms query result:', roomsResult)

      } catch (queryError) {
        console.error('💥 Rooms query execution failed:', queryError)
        roomsError = queryError
      }

      // Handle rooms query result
      if (roomsResult) {
        roomsError = roomsResult.error
      }

      if (roomsError) {
        console.error('❌ Load rooms error details:', {
          error: roomsError,
          errorType: typeof roomsError,
          errorString: JSON.stringify(roomsError),
          message: roomsError?.message || 'No message',
          code: roomsError?.code || 'No code'
        })

        const errorCode = roomsError?.code
        const errorMessage = roomsError?.message || ''

        if (errorCode === '42P01' || (errorMessage.includes('relation') && errorMessage.includes('does not exist'))) {
          setError('Chat tables are missing. Please run the database setup.')
        } else if (errorCode === '42501' || errorMessage.includes('permission denied')) {
          setError('Permission denied accessing chat rooms.')
        } else if (errorMessage.includes('invalid input syntax for type uuid')) {
          setError('Invalid user ID format.')
        } else if (errorMessage) {
          setError(`Chat system error: ${errorMessage}`)
        } else if (Object.keys(roomsError || {}).length === 0) {
          setError('Empty error from database. Check your Supabase configuration.')
        } else {
          setError('Failed to load chat rooms.')
        }
        setLoading(false)
        return
      }

      // Process successful rooms result
      if (!roomsResult?.data) {
        console.log('📭 No chat rooms found for user')
        setRooms([])
        setLoading(false)
        return
      }

      console.log('✅ Raw rooms data:', roomsResult.data)

      // Step 3: Process rooms and load participants + last messages
      const processedRooms = await Promise.all(
        roomsResult.data.map(async (participantRecord: any) => {
          const room = participantRecord.chat_rooms
          
          try {
            // Load participants for this room
            const { data: participants, error: participantsError } = await supabase
              .from('chat_participants')
              .select('*')
              .eq('room_id', room.id)
              .eq('is_active', true)

            if (participantsError) {
              console.warn('⚠️ Failed to load participants for room:', room.id, participantsError)
            }

            // Load last message for this room
            const { data: lastMessage, error: lastMessageError } = await supabase
              .from('chat_messages')
              .select('*')
              .eq('room_id', room.id)
              .eq('is_deleted', false)
              .order('created_at', { ascending: false })
              .limit(1)

            if (lastMessageError) {
              console.warn('⚠️ Failed to load last message for room:', room.id, lastMessageError)
            }

            // Create room with safe data
            return {
              ...room,
              participants: participants || [],
              last_message: lastMessage?.[0] || null,
              unread_count: 0 // TODO: Implement unread count calculation
            }
          } catch (roomProcessError) {
            console.error('⚠️ Error processing room:', room.id, roomProcessError)
            // Return basic room info even if extra data fails
            return {
              ...room,
              participants: [],
              last_message: null,
              unread_count: 0
            }
          }
        })
      )

      console.log('✅ Processed rooms:', processedRooms.length)
      setRooms(processedRooms)

    } catch (err: any) {
      console.error('💥 Unexpected error in loadRooms:', {
        error: err,
        errorType: typeof err,
        message: err?.message,
        code: err?.code,
        stack: err?.stack
      })
      
      if (err?.message?.includes('uuid')) {
        setError('Invalid user ID format. Please refresh and try again.')
      } else if (err?.message?.includes('permission denied')) {
        setError('You do not have permission to access the chat system.')
      } else if (err?.message?.includes('relation') && err?.message?.includes('does not exist')) {
        setError('Chat system tables are missing. Please contact support.')
      } else if (err?.message) {
        setError(`Chat system error: ${err.message}`)
      } else {
        setError('Unknown error loading chat rooms. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [userId, userType])

  // FIXED: Load messages with error handling
  const loadMessages = useCallback(async (roomId: string) => {
    if (!roomId || !uuidRegex.test(roomId)) {
      console.warn('Invalid roomId format:', roomId)
      return
    }

    try {
      console.log('📨 Loading messages for room:', roomId)

      let result
      let error = null

      try {
        result = await supabase
          .from('chat_messages')
          .select('*')
          .eq('room_id', roomId)
          .eq('is_deleted', false)
          .order('created_at', { ascending: true })
          .limit(100)

        console.log('📥 Messages query result:', result)
      } catch (queryError) {
        console.error('💥 Messages query failed:', queryError)
        error = queryError
      }

      if (result) {
        error = result.error
      }

      if (error) {
        console.error('❌ Load messages error:', error)
        const errorMessage = error?.message || ''
        
        if (error?.code === '42P01' || (errorMessage.includes('relation') && errorMessage.includes('does not exist'))) {
          throw new Error('Messages table not found')
        } else if (Object.keys(error || {}).length === 0) {
          throw new Error('Empty error from database')
        } else {
          throw new Error(errorMessage || 'Failed to load messages')
        }
      }

      const messagesData = result?.data || []
      console.log('✅ Loaded messages:', messagesData.length)

      setMessages(prev => ({
        ...prev,
        [roomId]: messagesData
      }))

      // Update last seen timestamp
      if (userId && uuidRegex.test(userId)) {
        try {
          await supabase
            .from('chat_participants')
            .update({ last_seen_at: new Date().toISOString() })
            .eq('room_id', roomId)
            .eq('user_id', userId)
        } catch (updateError) {
          console.warn('⚠️ Failed to update last seen:', updateError)
          // Non-blocking error
        }
      }

    } catch (err: any) {
      console.error('💥 Error loading messages:', err)
      setError(err.message || 'Failed to load messages')
    }
  }, [userId])

  // FIXED: Send message with error handling
  const sendMessage = useCallback(async (roomId: string, content: string, messageType: string = 'text') => {
    if (!roomId || !uuidRegex.test(roomId) || !userId || !uuidRegex.test(userId)) {
      throw new Error('Invalid room ID or user ID format')
    }

    if (!content?.trim()) {
      throw new Error('Message content cannot be empty')
    }

    try {
      console.log('📤 Sending message to room:', roomId)

      let result
      let error = null

      try {
        result = await supabase
          .from('chat_messages')
          .insert({
            room_id: roomId,
            sender_id: userId,
            content: content.trim(),
            message_type: messageType
          })
          .select()
          .single()

        console.log('📥 Send message result:', result)
      } catch (insertError) {
        console.error('💥 Message insert failed:', insertError)
        error = insertError
      }

      if (result) {
        error = result.error
      }

      if (error) {
        console.error('❌ Send message error:', error)
        const errorMessage = error?.message || ''
        
        if (error?.code === '23503') {
          throw new Error('Invalid room or user reference')
        } else if (error?.code === '42501' || errorMessage.includes('permission denied')) {
          throw new Error('Permission denied sending message')
        } else if (Object.keys(error || {}).length === 0) {
          throw new Error('Unknown error sending message')
        } else {
          throw new Error(errorMessage || 'Failed to send message')
        }
      }

      const newMessage = result?.data
      if (!newMessage) {
        throw new Error('No message data returned')
      }

      console.log('✅ Message sent successfully')

      // Add message to local state
      setMessages(prev => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), newMessage]
      }))

      return newMessage
    } catch (err: any) {
      console.error('💥 Unexpected error sending message:', err)
      throw err
    }
  }, [userId])

  // FIXED: Create or get direct room
  const getOrCreateDirectRoom = useCallback(async (otherUserId: string, otherUserType: 'student' | 'counselor') => {
    if (!otherUserId || !uuidRegex.test(otherUserId) || !userId || !uuidRegex.test(userId)) {
      throw new Error('Invalid user ID format')
    }

    try {
      console.log('🏠 Getting or creating direct room with:', otherUserId)

      let result
      let error = null

      try {
        result = await supabase.rpc('get_or_create_direct_room', {
          participant1_id: userId,
          participant2_id: otherUserId,
          participant1_type: userType,
          participant2_type: otherUserType
        })

        console.log('📥 Create room result:', result)
      } catch (rpcError) {
        console.error('💥 RPC call failed:', rpcError)
        error = rpcError
      }

      if (result) {
        error = result.error
      }

      if (error) {
        console.error('❌ Create room error:', error)
        const errorMessage = error?.message || ''
        
        if (error?.code === '42883' || errorMessage.includes('function') && errorMessage.includes('does not exist')) {
          throw new Error('Database function not found. Please run the database setup.')
        } else if (Object.keys(error || {}).length === 0) {
          throw new Error('Unknown error creating room')
        } else {
          throw new Error(errorMessage || 'Failed to create room')
        }
      }

      const roomId = result?.data
      if (!roomId) {
        throw new Error('No room ID returned')
      }

      console.log('✅ Room created/found:', roomId)

      // Reload rooms to include the new one
      await loadRooms()
      
      return roomId
    } catch (err: any) {
      console.error('💥 Error creating direct room:', err)
      throw err
    }
  }, [userId, userType, loadRooms])

  // Set up real-time subscription
  useEffect(() => {
    if (!userId || !uuidRegex.test(userId)) {
      return
    }

    console.log('📡 Setting up real-time subscription for user:', userId)

    // Clean up existing subscription
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe()
    }

    try {
      subscriptionRef.current = supabase
        .channel(`chat-updates-${userId}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        }, (payload) => {
          console.log('📨 New message received:', payload)
          
          const newMessage = payload.new as ChatMessage
          
          // Only add if it's not from current user and we have the room loaded
          if (newMessage.sender_id !== userId && messages[newMessage.room_id]) {
            setMessages(prev => ({
              ...prev,
              [newMessage.room_id]: [...(prev[newMessage.room_id] || []), newMessage]
            }))
          }
        })
        .subscribe((status) => {
          console.log('📡 Subscription status:', status)
        })

    } catch (subscriptionError) {
      console.error('⚠️ Failed to set up real-time subscription:', subscriptionError)
      // Non-blocking error
    }

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe()
      }
    }
  }, [userId, messages])

  // Load rooms on mount and when userId changes
  useEffect(() => {
    if (userId && uuidRegex.test(userId)) {
      console.log('🚀 Initializing chat for user:', userId)
      loadRooms()
    } else {
      console.warn('⚠️ Invalid or missing userId, skipping chat initialization')
      setLoading(false)
    }
  }, [userId, loadRooms])

  return {
    rooms,
    messages,
    loading,
    error,
    loadRooms,
    loadMessages,
    sendMessage,
    getOrCreateDirectRoom
  }
}
