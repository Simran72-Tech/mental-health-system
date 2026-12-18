// import { Card, CardContent } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { Bot, Calendar, BookOpen, Users, ArrowRight } from "lucide-react"

// const features = [
//   {
//     icon: Bot,
//     title: "AI Chatbot Support",
//     description: "Get instant support and guidance from our AI-powered mental health assistant, available 24/7.",
//     color: "from-blue-500 to-cyan-500",
//   },
//   {
//     icon: Calendar,
//     title: "Confidential Booking",
//     description: "Easily schedule private appointments with licensed therapists and counselors on campus.",
//     color: "from-purple-500 to-pink-500",
//   },
//   {
//     icon: BookOpen,
//     title: "Mental Health Resources",
//     description: "Access a comprehensive library of articles, videos, and tools for mental wellness.",
//     color: "from-green-500 to-emerald-500",
//   },
//   {
//     icon: Users,
//     title: "Peer Support Community",
//     description: "Connect with fellow students in a safe, supportive community environment.",
//     color: "from-orange-500 to-red-500",
//   },
// ]

// export function FeaturesSection() {
//   return (
//     <section className="px-4 py-20 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-6xl">
//         <div className="mb-16 text-center">
//           <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
//             <span className="text-balance text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text [background-clip:text] [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [&:not(:has(*))]:text-foreground">
//               Supporting Your Mental Wellness Journey
//             </span>
//           </h2>
//           <p className="mx-auto max-w-2xl text-lg text-muted-foreground lg:text-xl">
//             <span className="text-pretty">
//               Discover the tools and resources designed to help you thrive during your college experience.
//             </span>
//           </p>
//         </div>

//         <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
//           {features.map((feature, index) => (
//             <Card
//               key={index}
//               className="group cursor-pointer border-border bg-card transition-all duration-500 hover:-translate-y-4 hover:shadow-2xl hover:shadow-primary/20 hover:border-primary/50 relative overflow-hidden"
//               style={{ animationDelay: `${index * 0.1}s` }}
//             >
//               <div
//                 className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
//               ></div>
//               <CardContent className="p-6 relative z-10">
//                 <div
//                   className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${feature.color} text-white transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}
//                 >
//                   <feature.icon className="h-6 w-6" />
//                 </div>
//                 <h3 className="mb-3 text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors duration-300">
//                   {feature.title}
//                 </h3>
//                 <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors duration-300">
//                   <span className="text-pretty">{feature.description}</span>
//                 </p>
//                 <div className="mt-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
//                   <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
//                     Learn More <ArrowRight className="ml-2 h-3 w-3" />
//                   </Button>
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       </div>
//     </section>
//   )
// }


"use client"

import { useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { 
  Bot, 
  Calendar, 
  BookOpen, 
  Users, 
  ArrowRight, 
  MessageSquare, 
  Clock, 
  Shield, 
  Brain,
  Heart,
  CheckCircle,
  Star,
  Zap,
  Globe,
  Lock,
  Video,
  FileText,
  Download,
  Search,
  UserCheck,
  Award,
  Headphones,
  Play,
  BookmarkPlus,
  BarChart3
} from "lucide-react"

const features = [
  {
    icon: Bot,
    title: "AI Chatbot Support",
    description: "Get instant support and guidance from our AI-powered mental health assistant, available 24/7.",
    color: "from-blue-500 to-cyan-500",
    details: {
      overview: "Meet MindWell AI, your compassionate digital companion designed to provide instant mental health support whenever you need it.",
      keyFeatures: [
        {
          icon: MessageSquare,
          title: "24/7 Availability",
          description: "Never face a crisis alone. Our AI is available round-the-clock to provide immediate support and guidance."
        },
        {
          icon: Brain,
          title: "Intelligent Responses",
          description: "Powered by advanced AI trained on mental health best practices and evidence-based therapeutic techniques."
        },
        {
          icon: Shield,
          title: "Completely Anonymous",
          description: "Share your thoughts freely without judgment. All conversations are private and confidential."
        },
        {
          icon: Zap,
          title: "Instant Crisis Support",
          description: "Immediate detection of crisis situations with direct connection to emergency resources and hotlines."
        }
      ],
      capabilities: [
        "Crisis intervention and suicide prevention",
        "Anxiety and stress management techniques",
        "Depression screening and support",
        "Sleep and wellness coaching",
        "Academic stress guidance",
        "Relationship and social support",
        "Mindfulness and meditation guidance",
        "Emergency resource connection"
      ],
      stats: {
        availability: "99.9%",
        responseTime: "<3 sec",
        languages: "12+",
        satisfaction: "94%"
      }
    }
  },
  {
    icon: Calendar,
    title: "Confidential Booking",
    description: "Easily schedule private appointments with licensed therapists and counselors on campus.",
    color: "from-purple-500 to-pink-500",
    details: {
      overview: "Book confidential appointments with licensed mental health professionals through our secure, HIPAA-compliant platform.",
      keyFeatures: [
        {
          icon: Lock,
          title: "Complete Privacy",
          description: "All bookings are encrypted and confidential. Your mental health journey remains completely private."
        },
        {
          icon: UserCheck,
          title: "Licensed Professionals",
          description: "Connect with qualified therapists, counselors, and psychiatrists who specialize in student mental health."
        },
        {
          icon: Clock,
          title: "Flexible Scheduling",
          description: "Book appointments that fit your class schedule with same-day, evening, and weekend availability."
        },
        {
          icon: Video,
          title: "Multiple Formats",
          description: "Choose from in-person, video calls, or phone sessions based on your comfort and convenience."
        }
      ],
      services: [
        "Individual Therapy Sessions",
        "Group Therapy Programs",
        "Crisis Counseling",
        "Psychiatric Consultations",
        "Academic Support Counseling",
        "Relationship Counseling",
        "Trauma-Informed Therapy",
        "Substance Abuse Support"
      ],
      stats: {
        professionals: "45+",
        avgWaitTime: "2-3 days",
        satisfaction: "96%",
        sessions: "2,500+"
      }
    }
  },
  {
    icon: BookOpen,
    title: "Mental Health Resources",
    description: "Access a comprehensive library of articles, videos, and tools for mental wellness.",
    color: "from-green-500 to-emerald-500",
    details: {
      overview: "Explore our extensive collection of evidence-based mental health resources, created by experts and tailored for student life.",
      keyFeatures: [
        {
          icon: FileText,
          title: "Expert Articles",
          description: "In-depth guides on mental health topics written by licensed professionals and researchers."
        },
        {
          icon: Video,
          title: "Video Content",
          description: "Engaging video series covering meditation, therapy techniques, and wellness strategies."
        },
        {
          icon: Download,
          title: "Downloadable Tools",
          description: "Practical worksheets, mood trackers, and self-assessment tools you can use anytime."
        },
        {
          icon: Search,
          title: "Smart Search",
          description: "Find exactly what you need with our AI-powered resource discovery system."
        }
      ],
      categories: [
        "Anxiety & Stress Management",
        "Depression & Mood Disorders",
        "Sleep & Wellness",
        "Academic Performance",
        "Social Relationships",
        "Self-Care & Mindfulness",
        "Crisis Resources",
        "Substance Use Prevention"
      ],
      stats: {
        articles: "500+",
        videos: "200+",
        downloads: "150+",
        updated: "Daily"
      }
    }
  },
  {
    icon: Users,
    title: "Peer Support Community",
    description: "Connect with fellow students in a safe, supportive community environment.",
    color: "from-orange-500 to-red-500",
    details: {
      overview: "Join a thriving community of students supporting each other through shared experiences, challenges, and triumphs.",
      keyFeatures: [
        {
          icon: Shield,
          title: "Safe Space",
          description: "Moderated forums with strict community guidelines ensuring a respectful, judgment-free environment."
        },
        {
          icon: Heart,
          title: "Peer Connection",
          description: "Connect with students who understand your challenges and can offer genuine support and encouragement."
        },
        {
          icon: Globe,
          title: "Anonymous Participation",
          description: "Share your story and seek support with complete anonymity and privacy protection."
        },
        {
          icon: Award,
          title: "Guided Support Groups",
          description: "Join structured support groups facilitated by trained peer counselors and mental health professionals."
        }
      ],
      communities: [
        "Anxiety & Depression Support",
        "Academic Stress Relief",
        "LGBTQ+ Mental Health",
        "International Student Support",
        "Graduate Student Wellness",
        "First-Year Transition",
        "Relationship & Social Issues",
        "Recovery & Sobriety Support"
      ],
      stats: {
        members: "3,200+",
        posts: "15,000+",
        groups: "25+",
        satisfaction: "92%"
      }
    }
  },
]

export function FeaturesSection() {
  const [selectedFeature, setSelectedFeature] = useState<typeof features[0] | null>(null)

  return (
    <>
      {/* Main Features Section */}
      <section className="relative px-4 py-16 sm:px-6 lg:px-8 xl:py-20 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 overflow-hidden">
        <div className="relative mx-auto max-w-7xl">
          {/* Section Header */}
          <div className="text-center mb-12 lg:mb-16">
            <div className="inline-flex items-center justify-center px-4 py-2 mb-6 text-sm font-medium text-blue-600 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-400">
              💡 Comprehensive Mental Health Support
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl xl:text-6xl mb-6">
              <span className="block">Supporting Your</span>
              <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Mental Wellness Journey
              </span>
            </h2>
            
            <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:text-lg lg:text-xl xl:leading-8">
              Discover comprehensive tools and resources designed to help you thrive during your college experience. 
              Your mental health matters, and we're here to support you every step of the way.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="group relative cursor-pointer border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] overflow-hidden"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                />
                
                <CardContent className="relative p-6 lg:p-8">
                  <div className="mb-6">
                    <div
                      className={`inline-flex h-14 w-14 lg:h-16 lg:w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-xl`}
                    >
                      <feature.icon className="h-7 w-7 lg:h-8 lg:w-8" />
                    </div>
                  </div>

                  <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 leading-tight">
                    {feature.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-300 mb-6 min-h-[4rem]">
                    {feature.description}
                  </p>

                  <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full justify-center text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-200 hover:border-blue-600 transition-all duration-300 font-medium"
                      onClick={() => setSelectedFeature(feature)}
                    >
                      Learn More 
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12 lg:mt-16">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Ready to start your mental wellness journey?
            </p>
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
              Get Started Today
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Enhanced Feature Detail Modal */}
      <Dialog open={!!selectedFeature} onOpenChange={() => setSelectedFeature(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 gap-0">
          {selectedFeature && (
            <>
              <DialogHeader className="p-6 lg:p-8 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-start space-x-4 lg:space-x-6">
                  <div
                    className={`flex-shrink-0 inline-flex h-16 w-16 lg:h-20 lg:w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${selectedFeature.color} text-white shadow-lg`}
                  >
                    <selectedFeature.icon className="h-8 w-8 lg:h-10 lg:w-10" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <DialogTitle className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                      {selectedFeature.title}
                    </DialogTitle>
                    <DialogDescription className="text-base lg:text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                      {selectedFeature.details.overview}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="p-6 lg:p-8 space-y-8 lg:space-y-12">
                {/* Key Features Section */}
                <div>
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                    <Star className="h-6 w-6 mr-3 text-yellow-500" />
                    Key Features
                  </h3>
                  
                  <div className="grid gap-6 md:grid-cols-2">
                    {selectedFeature.details.keyFeatures.map((feature, index) => (
                      <Card key={index} className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all duration-300">
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
                              <feature.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 leading-tight">
                                {feature.title}
                              </h4>
                              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                                {feature.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Capabilities/Services Section */}
                <div>
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                    <CheckCircle className="h-6 w-6 mr-3 text-green-500" />
                    {selectedFeature.title === "AI Chatbot Support" && "AI Capabilities"}
                    {selectedFeature.title === "Confidential Booking" && "Available Services"}
                    {selectedFeature.title === "Mental Health Resources" && "Resource Categories"}
                    {selectedFeature.title === "Peer Support Community" && "Support Communities"}
                  </h3>
                  
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(selectedFeature.details.capabilities || 
                      selectedFeature.details.services || 
                      selectedFeature.details.categories || 
                      selectedFeature.details.communities)?.map((item, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="p-3 justify-start text-sm font-medium bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                      >
                        <CheckCircle className="h-4 w-4 mr-2 text-green-500 flex-shrink-0" />
                        <span className="truncate">{item}</span>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* FIXED Statistics Section */}
                <div>
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                    <BarChart3 className="h-6 w-6 mr-3 text-purple-500" />
                    Statistics & Impact
                  </h3>
                  
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.entries(selectedFeature.details.stats).map(([key, value], index) => (
                      <Card key={index} className={`border-0 shadow-lg bg-gradient-to-br ${selectedFeature.color} text-white hover:scale-105 transition-all duration-300 overflow-hidden min-h-[140px] flex flex-col justify-center`}>
                        <CardContent className="p-4 lg:p-6 text-center flex flex-col justify-center min-h-[100px]">
                          {/* Main Statistic Value */}
                          <div className="text-2xl lg:text-3xl xl:text-4xl font-black mb-3 leading-none text-white break-words">
                            {value}
                          </div>
                          
                          {/* Statistic Label - FIXED WITH PROPER LABELS */}
                          <div className="text-xs lg:text-sm text-white/90 font-semibold leading-tight uppercase tracking-wide">
                            {/* Custom labels for perfect readability */}
                            {key === 'professionals' && 'Professionals'}
                            {key === 'avgWaitTime' && 'Avg Wait Time'}
                            {key === 'satisfaction' && 'Satisfaction'}
                            {key === 'sessions' && 'Sessions'}
                            {key === 'availability' && 'Availability'}
                            {key === 'responseTime' && 'Response Time'}
                            {key === 'languages' && 'Languages'}
                            {key === 'articles' && 'Articles'}
                            {key === 'videos' && 'Videos'}
                            {key === 'downloads' && 'Downloads'}
                            {key === 'updated' && 'Updated'}
                            {key === 'members' && 'Members'}
                            {key === 'posts' && 'Posts'}
                            {key === 'groups' && 'Groups'}
                            {/* Fallback for any other keys */}
                            {!['professionals', 'avgWaitTime', 'satisfaction', 'sessions', 'availability', 'responseTime', 'languages', 'articles', 'videos', 'downloads', 'updated', 'members', 'posts', 'groups'].includes(key) && 
                              key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
                            }
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Call to Action Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-2xl p-8 lg:p-10">
                  <div className="text-center">
                    <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Ready to Get Started?
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
                      {selectedFeature.title === "AI Chatbot Support" && "Start a conversation with our AI assistant and get immediate support for your mental health journey."}
                      {selectedFeature.title === "Confidential Booking" && "Schedule your first confidential appointment with one of our licensed mental health professionals."}
                      {selectedFeature.title === "Mental Health Resources" && "Explore our comprehensive library of mental health resources tailored for student success."}
                      {selectedFeature.title === "Peer Support Community" && "Join our supportive community and connect with fellow students who understand your journey."}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button 
                        size="lg"
                        className={`bg-gradient-to-r ${selectedFeature.color} hover:opacity-90 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300`}
                      >
                        {selectedFeature.title === "AI Chatbot Support" && (
                          <>
                            <MessageSquare className="h-5 w-5 mr-2" />
                            Start Chatting
                          </>
                        )}
                        {selectedFeature.title === "Confidential Booking" && (
                          <>
                            <Calendar className="h-5 w-5 mr-2" />
                            Book Appointment
                          </>
                        )}
                        {selectedFeature.title === "Mental Health Resources" && (
                          <>
                            <BookOpen className="h-5 w-5 mr-2" />
                            Browse Resources
                          </>
                        )}
                        {selectedFeature.title === "Peer Support Community" && (
                          <>
                            <Users className="h-5 w-5 mr-2" />
                            Join Community
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="lg"
                        className="px-8 py-3 rounded-xl font-semibold"
                      >
                        <Play className="h-5 w-5 mr-2" />
                        Watch Demo
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
