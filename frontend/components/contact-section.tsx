// import { Card, CardContent } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Textarea } from "@/components/ui/textarea"
// import { Mail, Phone, ArrowRight } from "lucide-react"

// export function ContactSection() {
//   return (
//     <section id="contact" className="px-4 py-20 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-4xl">
//         <div className="mb-16 text-center">
//           <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
//             <span className="text-balance text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground">
//               Get in Touch
//             </span>
//           </h2>
//           <p className="mx-auto max-w-2xl text-lg text-muted-foreground lg:text-xl">
//             <span className="text-pretty">
//               Have questions or need support? We're here to help. Reach out to us anytime.
//             </span>
//           </p>
//         </div>

//         <div className="grid gap-12 lg:grid-cols-2">
//           <div className="space-y-8">
//             <h3 className="mb-6 text-xl font-semibold text-foreground">Contact Information</h3>
//             <div className="space-y-6">
//               <div className="flex items-center gap-4 group hover:scale-105 transition-transform duration-300">
//                 <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 group-hover:from-primary group-hover:to-secondary transition-all duration-300">
//                   <Mail className="h-6 w-6 text-primary group-hover:text-white" />
//                 </div>
//                 <div>
//                   <p className="font-medium text-foreground">Email Support</p>
//                   <p className="text-muted-foreground">support@mentalhealth.edu</p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-4 group hover:scale-105 transition-transform duration-300">
//                 <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-secondary/10 to-primary/10 group-hover:from-secondary group-hover:to-primary transition-all duration-300">
//                   <Phone className="h-6 w-6 text-secondary group-hover:text-white" />
//                 </div>
//                 <div>
//                   <p className="font-medium text-foreground">24/7 Crisis Hotline</p>
//                   <p className="text-muted-foreground">988 (National Suicide Prevention Lifeline)</p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <Card className="border-border bg-card hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group">
//             <CardContent className="p-6">
//               <h3 className="mb-4 text-xl font-semibold text-card-foreground">Send us a Message</h3>
//               <form className="space-y-4">
//                 <div>
//                   <Input
//                     placeholder="Your Name"
//                     className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
//                   />
//                 </div>
//                 <div>
//                   <Input
//                     type="email"
//                     placeholder="Your Email"
//                     className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
//                   />
//                 </div>
//                 <div>
//                   <Textarea
//                     placeholder="Your Message"
//                     rows={4}
//                     className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
//                   />
//                 </div>
//                 <button className="w-full inline-flex h-11 items-center justify-center rounded-md px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 hover:shadow-lg hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group hover-glow">
//                   Send Message
//                   <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
//                 </button>
//               </form>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </section>
//   )
// }


"use client"

import { useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mail, Phone, ArrowRight, MapPin, Clock, Send, CheckCircle, Loader2, AlertCircle, MessageSquare, Heart, Shield } from "lucide-react"
import { supabase } from '@/lib/supabaseClient'

type ContactForm = {
  name: string
  email: string
  subject: string
  message: string
}

export function ContactSection() {
  const [form, setForm] = useState<ContactForm>({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (field: keyof ContactForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    // Clear messages when user starts typing
    if (error) setError(null)
    if (success) setSuccess(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in all required fields')
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address')
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Get current user (if logged in)
      const { data: { user } } = await supabase.auth.getUser()

      // Insert message into database
      const { data, error: insertError } = await supabase
        .from('contact_messages')
        .insert([
          {
            name: form.name.trim(),
            email: form.email.trim(),
            subject: form.subject.trim() || 'General Inquiry',
            message: form.message.trim(),
            user_id: user?.id || null,
            status: 'unread',
            priority: 'normal'
          }
        ])
        .select()
        .single()

      if (insertError) throw insertError

      // Success
      setSuccess(true)
      setForm({
        name: '',
        email: '',
        subject: '',
        message: ''
      })

      // Auto-hide success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000)

    } catch (error: any) {
      console.error('Error sending message:', error)
      setError('Failed to send message. Please try again or contact us directly.')
    } finally {
      setLoading(false)
    }
  }

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Support",
      value: "support@mentalhealth.edu",
      description: "We'll respond within 24 hours",
      color: "from-blue-500 to-purple-500",
      hoverColor: "group-hover:from-blue-600 group-hover:to-purple-600"
    },
    {
      icon: Phone,
      title: "24/7 Crisis Hotline",
      value: "988",
      description: "National Suicide Prevention Lifeline",
      color: "from-red-500 to-pink-500",
      hoverColor: "group-hover:from-red-600 group-hover:to-pink-600"
    },
    {
      icon: MessageSquare,
      title: "Text Support",
      value: "Text HOME to 741741",
      description: "Crisis Text Line - Free, confidential",
      color: "from-green-500 to-teal-500",
      hoverColor: "group-hover:from-green-600 group-hover:to-teal-600"
    },
    {
      icon: MapPin,
      title: "Campus Location",
      value: "Student Wellness Center",
      description: "Building A, Room 201",
      color: "from-orange-500 to-yellow-500",
      hoverColor: "group-hover:from-orange-600 group-hover:to-yellow-600"
    },
    {
      icon: Clock,
      title: "Office Hours",
      value: "Mon-Fri: 8AM - 6PM",
      description: "Weekend emergency support available",
      color: "from-indigo-500 to-blue-500",
      hoverColor: "group-hover:from-indigo-600 group-hover:to-blue-600"
    },
    {
      icon: Heart,
      title: "Peer Support",
      value: "Join our community",
      description: "Connect with fellow students",
      color: "from-pink-500 to-rose-500",
      hoverColor: "group-hover:from-pink-600 group-hover:to-rose-600"
    }
  ]

  return (
    <section id="contact" className="px-4 py-20 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Get in Touch
            </span>
          </h2>
          <p className="mx-auto max-w-3xl text-lg text-muted-foreground lg:text-xl">
            <span className="text-pretty">
              We're here to listen and support you. Whether you need immediate help or have questions about our services, 
              don't hesitate to reach out. Your mental health matters, and so do you.
            </span>
          </p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-8 mx-auto max-w-4xl">
            <Alert className="border-green-200 bg-green-50 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-400">
                <strong>Message sent successfully!</strong> We've received your message and will respond within 24 hours. 
                If this is urgent, please call our crisis hotline at 988.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {error && (
          <div className="mb-8 mx-auto max-w-4xl">
            <Alert className="border-red-200 bg-red-50 dark:bg-red-950/20">
              <AlertCircle className="h-4 w-4 text-red-600" />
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
          </div>
        )}

        {/* Emergency Notice */}
        <div className="mb-12">
          <Card className="border-0 shadow-xl bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-red-100 dark:bg-red-800 rounded-full">
                  <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    🚨 Crisis Support Available 24/7
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                    If you're experiencing thoughts of suicide or self-harm, please reach out for immediate help. 
                    You are not alone, and support is available right now.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => window.open('tel:988', '_blank')}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call 988
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-red-200 text-red-700 hover:bg-red-50"
                      onClick={() => window.open('sms:741741?body=HOME', '_blank')}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Text HOME to 741741
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Contact Information */}
          <div className="space-y-8">
            <h3 className="text-2xl font-semibold text-foreground mb-6">
              💬 Multiple Ways to Connect
            </h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {contactInfo.map((info, index) => (
                <Card
                  key={index}
                  className="group border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${info.color} ${info.hoverColor} transition-all duration-300 shadow-lg group-hover:shadow-xl`}>
                        <info.icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground text-lg">{info.title}</p>
                        <p className="text-foreground font-medium">{info.value}</p>
                        <p className="text-muted-foreground text-sm">{info.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Additional Resources */}
            <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
              <CardContent className="p-6">
                <h4 className="font-semibold text-lg mb-4 text-gray-900 dark:text-white">
                  🌟 Additional Resources
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>SAMHSA National Helpline:</strong> 1-800-662-4357
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>Crisis Text Line:</strong> Text HOME to 741741
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>Trans Lifeline:</strong> 877-565-8860
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>LGBTQ National Hotline:</strong> 1-888-843-4564
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card className="border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 group bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
            <CardContent className="p-8">
              <h3 className="mb-6 text-2xl font-semibold text-card-foreground">
                📝 Send us a Message
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Name *
                    </label>
                    <Input
                      type="text"
                      placeholder="Your full name"
                      value={form.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email *
                    </label>
                    <Input
                      type="email"
                      placeholder="your.email@example.com"
                      value={form.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Subject
                  </label>
                  <Input
                    type="text"
                    placeholder="Brief subject of your message"
                    value={form.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                    className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Message *
                  </label>
                  <Textarea
                    placeholder="Tell us how we can help you. Remember, this is a safe space and your privacy is important to us."
                    rows={6}
                    value={form.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    className="bg-background hover:border-primary/50 focus:border-primary transition-colors duration-300"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    * Required fields. Your information is kept confidential.
                  </p>
                </div>
                <Button 
                  type="submit"
                  disabled={loading || !form.name.trim() || !form.email.trim() || !form.message.trim()}
                  className="w-full inline-flex h-12 items-center justify-center rounded-xl px-6 py-3 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 hover:shadow-lg hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Send Message
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                    </>
                  )}
                </Button>
              </form>
              
              {/* Privacy Notice */}
              <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <div className="flex items-start space-x-2">
                  <Shield className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    Your privacy is important to us. All messages are securely stored and only accessible to authorized support staff. 
                    We will never share your personal information without your consent.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
