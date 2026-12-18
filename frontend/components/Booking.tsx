
import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, 
  Clock, 
  Shield, 
  User, 
  CheckCircle, 
  MessageSquare, 
  Video, 
  Phone, 
  Send, 
  Star, 
  Award,
  Loader2,
  X,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  MapPin,
  Globe,
  MessageCircle,
  Users
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';

interface Counselor {
  id: string;
  user_id: string;
  full_name: string;
  professional_title: string;
  specializations: string[] | null;
  bio: string | null;
  experience_years: number;
  avatar_url?: string;
  hourly_rate: number;
  is_available: boolean;
  languages: string[] | null;
}

interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

interface ChatMessage {
  id: string;
  sender_id: string;
  message: string;
  created_at: string;
  sender_type: 'counselor' | 'student';
}

interface BookingFormData {
  sessionType: 'individual' | 'group' | 'peer' | 'crisis';
  date: string;
  time: string;
  duration: number;
  reason: string;
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  previousTherapy: boolean;
  medications: string;
  emergencyContact: string;
  notes: string;
}

const Booking: React.FC = () => {
  // State management
  const [currentStep, setCurrentStep] = useState(1);
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Booking form data
  const [formData, setFormData] = useState<BookingFormData>({
    sessionType: 'individual',
    date: '',
    time: '',
    duration: 50,
    reason: '',
    urgency: 'medium',
    previousTherapy: false,
    medications: '',
    emergencyContact: '',
    notes: ''
  });

  // Chat state
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // UUID validation regex
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // Initialize component
  useEffect(() => {
    initializeBooking();
  }, []);

  const initializeBooking = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) {
        console.error('Auth error:', authError);
        throw authError;
      }
      
      if (!user) {
        setError('Please log in to book an appointment');
        return;
      }
      
      console.log('🔍 User authenticated:', { id: user.id, email: user.email });
      setUser(user);
      await loadCounselors();
    } catch (err: any) {
      console.error('Initialization error:', err);
      setError('Failed to initialize booking system. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadCounselors = async () => {
    try {
      const { data, error } = await supabase
        .from('counselors')
        .select('*')
        .eq('is_available', true)
        .order('full_name');

      if (error) {
        console.error('Error loading counselors:', error);
        throw error;
      }

      // Ensure all counselors have safe data
      const safeCounselors = (data || []).map(counselor => ({
        ...counselor,
        specializations: counselor.specializations || ['General Counseling', 'Student Support'],
        languages: counselor.languages || ['English'],
        bio: counselor.bio || 'Experienced counselor dedicated to helping students.',
        professional_title: counselor.professional_title || 'Licensed Counselor',
        experience_years: counselor.experience_years || 5,
        hourly_rate: counselor.hourly_rate || 75
      }));

      console.log('🔍 Loaded counselors:', safeCounselors.length);
      setCounselors(safeCounselors);
    } catch (err: any) {
      console.error('Error loading counselors:', err);
      setError('Failed to load counselors. Please try again.');
    }
  };

  const loadAvailableSlots = async (counselorId: string, date: string) => {
    try {
      setLoading(true);
      setError(null);
      
      if (!counselorId || !date) {
        setError('Missing counselor or date information');
        return;
      }

      // Generate time slots (9 AM to 5 PM)
      const slots: TimeSlot[] = [];
      for (let hour = 9; hour < 17; hour++) {
        slots.push({
          id: `${hour}:00`,
          time: `${hour.toString().padStart(2, '0')}:00`,
          available: true
        });
        slots.push({
          id: `${hour}:30`,
          time: `${hour.toString().padStart(2, '0')}:30`,
          available: true
        });
      }

      // Check existing appointments
      const { data: existingAppointments, error: appointmentsError } = await supabase
        .from('appointments')
        .select('appointment_time, status')
        .eq('counselor_id', counselorId)
        .eq('appointment_date', date)
        .in('status', ['confirmed', 'pending', 'in_progress']);

      if (appointmentsError) {
        console.error('Error loading existing appointments:', appointmentsError);
        if (appointmentsError.code === '42P01') {
          setError('Appointments system not available. Please contact support.');
          return;
        }
        throw appointmentsError;
      }

      // Mark unavailable slots
      const unavailableTimes = existingAppointments?.map(apt => apt.appointment_time) || [];
      const availableSlots = slots.map(slot => ({
        ...slot,
        available: !unavailableTimes.includes(slot.time)
      }));

      setAvailableSlots(availableSlots);
    } catch (err: any) {
      console.error('Error loading slots:', err);
      setError('Failed to load available time slots. Please try again.');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setFormData(prev => ({ ...prev, date }));
    
    if (selectedCounselor && date) {
      loadAvailableSlots(selectedCounselor.id, date);
    }
  };

  const handleTimeSelection = (slot: TimeSlot) => {
    if (!slot.available) return;
    
    setSelectedTime(slot);
    setFormData(prev => ({ ...prev, time: slot.time }));
  };

  const handleFormDataChange = (field: keyof BookingFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // FIXED submitBooking function with UUID validation and proper error handling
  const submitBooking = async () => {
    // Validation
    if (!selectedCounselor || !selectedDate || !selectedTime || !user) {
      setError('Please complete all required fields');
      return;
    }

    if (!formData.reason.trim()) {
      setError('Please provide a reason for your appointment');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      console.log('🚀 Starting booking with UUID validation...');

      // Validate UUID formats
      if (!user?.id || !uuidRegex.test(user.id)) {
        console.error('❌ Invalid user ID format:', user?.id);
        setError('Invalid user session. Please log out and log back in.');
        return;
      }

      if (!selectedCounselor?.id || !uuidRegex.test(selectedCounselor.id)) {
        console.error('❌ Invalid counselor ID format:', selectedCounselor?.id);
        setError('Invalid counselor selection. Please refresh and try again.');
        return;
      }

      console.log('✅ UUID validation passed');

      // Prepare appointment data with validated UUIDs
      const appointmentData = {
        student_id: user.id,  // Valid UUID from Supabase auth
        counselor_id: selectedCounselor.id,  // Valid UUID from counselors table
        session_type: formData.sessionType,
        appointment_date: selectedDate,
        appointment_time: selectedTime.time,
        duration_minutes: formData.duration,
        status: 'pending',
        notes: formData.reason + (formData.notes ? `\n\nAdditional notes: ${formData.notes}` : ''),
        priority: formData.urgency,
        appointment_type: 'counseling'
      };

      console.log('📊 Appointment data prepared:', appointmentData);

      // Insert with comprehensive error handling
      const result = await supabase
        .from('appointments')
        .insert([appointmentData])  // Wrap in array for consistency
        .select();

      console.log('📥 Insert result:', result);

      if (result.error) {
        console.error('❌ Insert failed:', {
          error: result.error,
          message: result.error.message,
          code: result.error.code,
          details: result.error.details,
          hint: result.error.hint
        });

        // Handle UUID-specific errors
        if (result.error.message?.includes('invalid input syntax for type uuid')) {
          setError('Invalid ID format detected. Please refresh the page and try again.');
          return;
        }

        // Handle other specific errors
        switch (result.error.code) {
          case '23505': // Unique violation
            setError('This appointment time is already booked. Please select another slot.');
            break;
          case '23503': // Foreign key violation
            setError('Invalid counselor or user reference. Please refresh and try again.');
            break;
          case '23502': // Not null violation
            setError('Missing required information. Please check all fields.');
            break;
          case '42501': // Insufficient privilege
            setError('You do not have permission to book appointments. Please log in and try again.');
            break;
          case 'PGRST116': // No rows returned
            setError('Booking failed - no response from server. Please try again.');
            break;
          default:
            setError(result.error.message ? `Booking failed: ${result.error.message}` : 'Booking failed due to an unknown error. Please try again.');
        }
        return;
      }

      // Check if we got data back
      if (!result.data || result.data.length === 0) {
        setError('Booking failed - no confirmation received. Please try again.');
        return;
      }

      const newAppointment = result.data[0];
      console.log('✅ Appointment created successfully:', newAppointment);

      // Success!
      setSuccess(true);
      setCurrentStep(5);

      // Clear form data
      setFormData({
        sessionType: 'individual',
        date: '',
        time: '',
        duration: 50,
        reason: '',
        urgency: 'medium',
        previousTherapy: false,
        medications: '',
        emergencyContact: '',
        notes: ''
      });

    } catch (err: any) {
      console.error('💥 Unexpected booking error:', {
        error: err,
        message: err?.message,
        code: err?.code,
        stack: err?.stack
      });
      
      if (err?.message?.includes('uuid')) {
        setError('UUID format error. Please refresh the page and try again.');
      } else if (err?.message?.includes('permission denied')) {
        setError('You do not have permission to book appointments. Please log in and try again.');
      } else if (err?.message?.includes('relation') && err?.message?.includes('does not exist')) {
        setError('Booking system is not properly configured. Please contact support.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Test database function (add temporarily)
  const testDatabaseInsert = async () => {
    try {
      console.log('🧪 Testing database insert...');
      
      const testData = {
        student_id: '550e8400-e29b-41d4-a716-446655440000',  // Valid UUID format
        counselor_id: '550e8400-e29b-41d4-a716-446655440001',  // Valid UUID format
        session_type: 'individual',
        appointment_date: '2025-09-24',
        appointment_time: '10:00:00',
        status: 'pending'
      };
      
      const result = await supabase
        .from('appointments')
        .insert([testData])
        .select();
        
      console.log('🧪 Test result:', result);
      
      if (result.error) {
        console.error('❌ Test failed:', result.error);
        alert(`Database test failed: ${JSON.stringify(result.error, null, 2)}`);
      } else {
        console.log('✅ Test successful!');
        alert('Database test successful!');
        
        // Clean up test data
        await supabase
          .from('appointments')
          .delete()
          .eq('student_id', '550e8400-e29b-41d4-a716-446655440000');
      }
      
    } catch (err) {
      console.error('🧪 Test error:', err);
      alert(`Test error: ${err}`);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourInt = parseInt(hour, 10);
    const ampm = hourInt >= 12 ? 'PM' : 'AM';
    const displayHour = hourInt > 12 ? hourInt - 12 : hourInt === 0 ? 12 : hourInt;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Chat functions
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedCounselor || sendingMessage) return;

    setSendingMessage(true);
    try {
      const message: ChatMessage = {
        id: Date.now().toString(),
        sender_id: user.id,
        message: newMessage.trim(),
        created_at: new Date().toISOString(),
        sender_type: 'student'
      };

      setChatMessages(prev => [...prev, message]);
      setNewMessage('');

      // Simulate counselor response
      setTimeout(() => {
        const response: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender_id: selectedCounselor.id,
          message: "Thank you for your message. I'll be happy to help you during our scheduled session.",
          created_at: new Date().toISOString(),
          sender_type: 'counselor'
        };
        setChatMessages(prev => [...prev, response]);
      }, 2000);

    } catch (err: any) {
      console.error('Error sending message:', err);
    } finally {
      setSendingMessage(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  // Render functions
  const renderProgressSteps = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3, 4].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                currentStep >= step
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-gray-300 text-gray-400'
              }`}
            >
              {currentStep > step ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <span className="text-sm font-medium">{step}</span>
              )}
            </div>
            {step < 4 && (
              <div
                className={`w-16 h-0.5 ${
                  currentStep > step ? 'bg-primary' : 'bg-gray-300'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCounselorSelection = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Choose Your Counselor</h2>
        <p className="text-gray-600">Select a counselor that best matches your needs</p>
      </div>

      {/* Add test button temporarily */}
      <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800 mb-2">Database Testing (Remove in production):</p>
        <Button onClick={testDatabaseInsert} variant="outline" size="sm">
          Test Database Insert
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : counselors.length === 0 ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No counselors are currently available. Please try again later.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {counselors.map((counselor) => {
            // Safe handling of potentially null arrays
            const safeSpecializations = counselor.specializations && Array.isArray(counselor.specializations) 
              ? counselor.specializations 
              : ['General Counseling', 'Student Support', 'Mental Health'];
            
            const safeLanguages = counselor.languages && Array.isArray(counselor.languages)
              ? counselor.languages
              : ['English'];

            const safeBio = counselor.bio || 'Experienced counselor dedicated to helping students.';

            return (
              <Card
                key={counselor.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedCounselor?.id === counselor.id
                    ? 'ring-2 ring-primary border-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedCounselor(counselor)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage 
                        src={counselor.avatar_url} 
                        alt={counselor.full_name}
                      />
                      <AvatarFallback className="text-lg bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                        {counselor.full_name
                          .split(' ')
                          .map(n => n[0])
                          .join('')
                          .toUpperCase()
                        }
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-lg text-gray-900 truncate">
                          {counselor.full_name}
                        </h3>
                        {counselor.is_available && (
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            Available
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {counselor.professional_title}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>${counselor.hourly_rate}/hour</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 mr-1 fill-current text-yellow-500" />
                          <span>4.9</span>
                        </div>
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          <span>{counselor.experience_years}+ years</span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                        {safeBio}
                      </p>

                      {/* Specializations - Safe handling */}
                      <div className="mb-3">
                        <h4 className="font-medium mb-2 text-sm">Specializations</h4>
                        <div className="flex flex-wrap gap-1">
                          {safeSpecializations.slice(0, 3).map((spec, index) => (
                            <Badge key={`${counselor.id}-spec-${index}`} variant="secondary" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                          {safeSpecializations.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{safeSpecializations.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Languages - Safe handling */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-xs text-gray-500">
                          <Globe className="w-3 h-3 mr-1" />
                          <span>
                            {safeLanguages.slice(0, 2).join(', ')}
                            {safeLanguages.length > 2 && ` +${safeLanguages.length - 2}`}
                          </span>
                        </div>
                        
                        {selectedCounselor?.id === counselor.id && (
                          <div className="flex items-center text-primary text-xs font-medium">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Selected
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {selectedCounselor && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium">
              Selected: {selectedCounselor.full_name}
            </span>
          </div>
          <Button 
            onClick={() => setShowChat(true)}
            variant="outline" 
            size="sm"
            className="flex items-center space-x-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Quick Chat</span>
          </Button>
        </div>
      )}
    </div>
  );

  const renderDateTimeSelection = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Select Date & Time</h2>
        <p className="text-gray-600">Choose your preferred appointment date and time</p>
      </div>

      {selectedCounselor && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src={selectedCounselor.avatar_url} />
                <AvatarFallback>
                  {selectedCounselor.full_name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{selectedCounselor.full_name}</h3>
                <p className="text-sm text-gray-600">{selectedCounselor.professional_title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Date Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Date</h3>
          <div className="space-y-2">
            {[0, 1, 2, 3, 4, 5, 6].map((dayOffset) => {
              const date = new Date();
              date.setDate(date.getDate() + dayOffset);
              const dateString = date.toISOString().split('T')[0];
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              
              if (isWeekend) return null;

              return (
                <Card
                  key={dateString}
                  className={`cursor-pointer transition-all hover:shadow-sm ${
                    selectedDate === dateString
                      ? 'ring-2 ring-primary border-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleDateChange(dateString)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {date.toLocaleDateString('en-US', { weekday: 'long' })}
                        </p>
                        <p className="text-sm text-gray-600">
                          {date.toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                      {selectedDate === dateString && (
                        <CheckCircle className="w-5 h-5 text-primary" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Time Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Time</h3>
          {selectedDate ? (
            loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {availableSlots.map((slot) => (
                  <Button
                    key={slot.id}
                    variant={selectedTime?.id === slot.id ? "default" : "outline"}
                    className={`p-3 h-auto ${
                      !slot.available 
                        ? 'opacity-50 cursor-not-allowed' 
                        : ''
                    }`}
                    onClick={() => handleTimeSelection(slot)}
                    disabled={!slot.available}
                  >
                    <div className="text-center">
                      <p className="font-medium">{formatTime(slot.time)}</p>
                      <p className="text-xs opacity-75">
                        {slot.available ? 'Available' : 'Booked'}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>
            )
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Please select a date first</p>
            </div>
          )}
        </div>
      </div>

      {selectedDate && selectedTime && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 text-blue-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">
                Appointment scheduled for {formatDate(selectedDate)} at {formatTime(selectedTime.time)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderSessionDetails = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Session Details</h2>
        <p className="text-gray-600">Tell us more about what you'd like to discuss</p>
      </div>

      <div className="grid gap-6">
        {/* Session Type */}
        <div>
          <label className="block text-sm font-medium mb-3">Session Type</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'individual', label: 'Individual', icon: User },
              { value: 'group', label: 'Group', icon: Users },
              { value: 'peer', label: 'Peer Support', icon: MessageSquare },
              { value: 'crisis', label: 'Crisis Support', icon: Shield }
            ].map((type) => {
              const Icon = type.icon;
              return (
                <Card
                  key={type.value}
                  className={`cursor-pointer transition-all hover:shadow-sm ${
                    formData.sessionType === type.value
                      ? 'ring-2 ring-primary border-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleFormDataChange('sessionType', type.value)}
                >
                  <CardContent className="p-4 text-center">
                    <Icon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                    <p className="font-medium">{type.label}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium mb-3">Session Duration</label>
          <div className="flex space-x-3">
            {[30, 50, 80].map((duration) => (
              <Button
                key={duration}
                variant={formData.duration === duration ? "default" : "outline"}
                onClick={() => handleFormDataChange('duration', duration)}
                className="flex-1"
              >
                {duration} minutes
              </Button>
            ))}
          </div>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium mb-2">
            What would you like to discuss? *
          </label>
          <Textarea
            placeholder="Please share what's on your mind or what you'd like help with..."
            value={formData.reason}
            onChange={(e) => handleFormDataChange('reason', e.target.value)}
            rows={4}
            className="resize-none"
          />
        </div>

        {/* Urgency */}
        <div>
          <label className="block text-sm font-medium mb-3">How urgent is this?</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
              { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
              { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
              { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800' }
            ].map((level) => (
              <Button
                key={level.value}
                variant={formData.urgency === level.value ? "default" : "outline"}
                onClick={() => handleFormDataChange('urgency', level.value)}
                className="h-auto p-3"
              >
                <div className="text-center">
                  <p className="font-medium">{level.label}</p>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Additional Notes (Optional)
          </label>
          <Textarea
            placeholder="Any additional information you'd like to share..."
            value={formData.notes}
            onChange={(e) => handleFormDataChange('notes', e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>
      </div>
    </div>
  );

  const renderConfirmation = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Confirmation</h2>
        <p className="text-gray-600">Please review your appointment details</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Appointment Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Counselor */}
          {selectedCounselor && (
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <Avatar className="w-12 h-12">
                <AvatarImage src={selectedCounselor.avatar_url} />
                <AvatarFallback>
                  {selectedCounselor.full_name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{selectedCounselor.full_name}</h3>
                <p className="text-sm text-gray-600">{selectedCounselor.professional_title}</p>
              </div>
            </div>
          )}

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Date</p>
              <p className="font-semibold">{selectedDate ? formatDate(selectedDate) : 'Not selected'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Time</p>
              <p className="font-semibold">{selectedTime ? formatTime(selectedTime.time) : 'Not selected'}</p>
            </div>
          </div>

          {/* Session Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Session Type</p>
              <p className="font-semibold capitalize">{formData.sessionType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Duration</p>
              <p className="font-semibold">{formData.duration} minutes</p>
            </div>
          </div>

          {/* Reason */}
          {formData.reason && (
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">What you'd like to discuss</p>
              <p className="text-sm bg-gray-50 p-3 rounded">{formData.reason}</p>
            </div>
          )}

          {/* Urgency */}
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Urgency Level</p>
            <Badge 
              className={
                formData.urgency === 'urgent' ? 'bg-red-100 text-red-800' :
                formData.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                formData.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }
            >
              {formData.urgency.charAt(0).toUpperCase() + formData.urgency.slice(1)}
            </Badge>
          </div>

          {/* Cost */}
          {selectedCounselor && (
            <div className="pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Cost:</span>
                <span className="text-xl font-bold text-primary">
                  ${((selectedCounselor.hourly_rate * formData.duration) / 60).toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                ${selectedCounselor.hourly_rate}/hour × {formData.duration} minutes
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Your appointment request will be reviewed by the counselor. You'll receive a confirmation email once approved.
        </AlertDescription>
      </Alert>
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <CheckCircle className="w-12 h-12 text-green-600" />
      </div>
      
      <div>
        <h2 className="text-2xl font-bold text-green-600 mb-2">Booking Successful!</h2>
        <p className="text-gray-600">
          Your appointment request has been submitted successfully.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Appointment ID:</span>
              <span className="font-mono text-sm">APT-{Date.now().toString().slice(-6)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Status:</span>
              <Badge className="bg-yellow-100 text-yellow-800">Pending Approval</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Expected Response:</span>
              <span className="text-sm">Within 24 hours</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          You'll receive an email confirmation and further instructions once your appointment is approved.
        </p>
        
        <div className="flex space-x-3 justify-center">
          <Button 
            onClick={() => {
              setCurrentStep(1);
              setSelectedCounselor(null);
              setSelectedDate('');
              setSelectedTime(null);
              setFormData({
                sessionType: 'individual',
                date: '',
                time: '',
                duration: 50,
                reason: '',
                urgency: 'medium',
                previousTherapy: false,
                medications: '',
                emergencyContact: '',
                notes: ''
              });
              setSuccess(false);
            }}
            variant="outline"
          >
            Book Another Appointment
          </Button>
          
          <Button onClick={() => window.location.href = '/dashboard'}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md h-96 flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">
            Chat with {selectedCounselor?.full_name}
          </CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowChat(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <MessageSquare className="w-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Start a conversation with your counselor</p>
                </div>
              )}
              
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender_type === 'student' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.sender_type === 'student'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.message}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
          
          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !sendingMessage) {
                    sendMessage();
                  }
                }}
                disabled={sendingMessage}
              />
              <Button 
                onClick={sendMessage}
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
        </CardContent>
      </Card>
    </div>
  );

  if (loading && currentStep === 1) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading booking system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Book an Appointment</h1>
          <p className="text-gray-600">Get the support you need with our professional counselors</p>
        </div>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {!success && renderProgressSteps()}

        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            {currentStep === 1 && renderCounselorSelection()}
            {currentStep === 2 && renderDateTimeSelection()}
            {currentStep === 3 && renderSessionDetails()}
            {currentStep === 4 && renderConfirmation()}
            {currentStep === 5 && renderSuccess()}
          </CardContent>
        </Card>

        {/* Navigation */}
        {!success && (
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </Button>

            <Button
              onClick={currentStep === 4 ? submitBooking : nextStep}
              disabled={
                (currentStep === 1 && !selectedCounselor) ||
                (currentStep === 2 && (!selectedDate || !selectedTime)) ||
                (currentStep === 3 && !formData.reason.trim()) ||
                submitting
              }
              className="flex items-center space-x-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Booking...</span>
                </>
              ) : currentStep === 4 ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirm Booking</span>
                </>
              ) : (
                <span>Next</span>
              )}
            </Button>
          </div>
        )}

        {/* Chat Modal */}
        {showChat && renderChat()}
      </div>
    </div>
  );
};

export default Booking;

