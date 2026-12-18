// "use client"

// import { useState, useEffect } from "react"
// import Link from "next/link"
// import { usePathname } from "next/navigation"
// import { cn } from "@/lib/utils"
// import { Button } from "@/components/ui/button"
// import { ScrollArea } from "@/components/ui/scroll-area"
// import { LayoutDashboard, Calendar, BarChart3, BookOpen, Settings, Menu, X, Heart } from "lucide-react"

// const navigation = [
//   {
//     name: "Dashboard",
//     href: "/",
//     icon: LayoutDashboard,
//   },
//   {
//     name: "Appointments",
//     href: "/appointments",
//     icon: Calendar,
//   },
//   {
//     name: "Screening Results",
//     href: "/screening",
//     icon: BarChart3,
//   },
//   {
//     name: "Resources",
//     href: "/resources",
//     icon: BookOpen,
//   },
//   {
//     name: "Settings",
//     href: "/settings",
//     icon: Settings,
//   },
// ]

// interface SidebarProps {
//   className?: string
//   isMobileOpen?: boolean
//   onMobileClose?: () => void
// }

// export function Sidebar({ className, isMobileOpen, onMobileClose }: SidebarProps) {
//   const pathname = usePathname()
//   const [isCollapsed, setIsCollapsed] = useState(false)

//   useEffect(() => {
//     if (isMobileOpen && onMobileClose) {
//       onMobileClose()
//     }
//   }, [pathname])

//   return (
//     <>
//       {isMobileOpen && (
//         <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={onMobileClose} />
//       )}

//       <div
//         className={cn(
//           "flex h-full flex-col border-r bg-card text-card-foreground backdrop-blur-sm transition-all duration-300 shadow-lg",
//           // Desktop behavior
//           "hidden lg:flex",
//           isCollapsed ? "lg:w-16" : "lg:w-64",
//           // Mobile behavior
//           "lg:relative fixed inset-y-0 left-0 z-50 w-64",
//           isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
//           className,
//         )}
//       >
//         <div className="flex h-16 items-center justify-between px-4 border-b border-border">
//           <div
//             className={cn(
//               "flex items-center gap-2 transition-all duration-300",
//               isCollapsed && "lg:opacity-0 lg:scale-95",
//             )}
//           >
//             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-md">
//               <Heart className="h-4 w-4 text-primary-foreground" />
//             </div>
//             <span className="font-bold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
//               MindCare
//             </span>
//           </div>

//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => {
//               if (window.innerWidth < 1024) {
//                 onMobileClose?.()
//               } else {
//                 setIsCollapsed(!isCollapsed)
//               }
//             }}
//             className="h-8 w-8 hover:bg-accent hover:text-accent-foreground transition-all duration-200"
//           >
//             {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
//           </Button>
//         </div>

//         <ScrollArea className="flex-1 px-3 py-4">
//           <nav className="space-y-2">
//             {navigation.map((item, index) => {
//               const isActive = pathname === item.href
//               return (
//                 <Link
//                   key={item.name}
//                   href={item.href}
//                   className={cn(
//                     "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-300 hover:scale-[1.02] animate-fade-in",
//                     isActive
//                       ? "bg-primary text-primary-foreground shadow-lg transform scale-[1.02]"
//                       : "text-foreground hover:bg-accent hover:text-accent-foreground",
//                     isCollapsed && "lg:justify-center lg:px-2",
//                   )}
//                   style={{ animationDelay: `${index * 50}ms` }}
//                 >
//                   <item.icon
//                     className={cn(
//                       "h-5 w-5 flex-shrink-0 transition-all duration-200",
//                       isActive && "drop-shadow-sm",
//                       !isActive && "group-hover:scale-110",
//                     )}
//                   />
//                   <span
//                     className={cn(
//                       "transition-all duration-300 font-medium",
//                       isCollapsed && "lg:opacity-0 lg:w-0 lg:overflow-hidden",
//                     )}
//                   >
//                     {item.name}
//                   </span>
//                   {isActive && !isCollapsed && (
//                     <div className="ml-auto h-2 w-2 rounded-full bg-primary-foreground animate-pulse" />
//                   )}
//                 </Link>
//               )
//             })}
//           </nav>
//         </ScrollArea>

//         <div className="border-t border-border p-4">
//           <div
//             className={cn(
//               "flex items-center gap-3 p-2 rounded-xl bg-accent/10 transition-all duration-300 hover:shadow-md hover:bg-accent/20",
//               isCollapsed && "lg:opacity-0 lg:scale-95",
//             )}
//           >
//             <div className="h-10 w-10 rounded-full bg-primary p-0.5 flex-shrink-0">
//               <div className="h-full w-full rounded-full bg-card flex items-center justify-center">
//                 <span className="text-sm font-bold text-primary">DC</span>
//               </div>
//             </div>
//             <div className="flex-1 min-w-0">
//               <p className="text-sm font-semibold text-foreground truncate">Dr. Sarah Chen</p>
//               <p className="text-xs text-muted-foreground truncate">Licensed Counsellor</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   )
// }


"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { LayoutDashboard, Calendar, BarChart3, BookOpen, Settings, Menu, X, Heart } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

const navigation = [
  {
    name: "Dashboard",
    href: "/counsellor-dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Appointments",
    href: "/counsellor-dashboard/appointments",
    icon: Calendar,
  },
  {
    name: "Screening Results",
    href: "/counsellor-dashboard/screening",
    icon: BarChart3,
  },
  {
    name: "Resources",
    href: "/counsellor-dashboard/resources",
    icon: BookOpen,
  },
  {
    name: "Settings",
    href: "/counsellor-dashboard/settings",
    icon: Settings,
  },
]

interface SidebarProps {
  className?: string
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

interface UserProfile {
  email: string
  full_name: string
  role: string
  initials: string
}

export function Sidebar({ className, isMobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile>({
    email: 'loading@example.com',
    full_name: 'Loading...',
    role: 'counsellor',
    initials: 'L'
  })
  const [isLoading, setIsLoading] = useState(true)

  // Fetch user profile data from Supabase
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('full_name, role')
            .eq('id', user.id)
            .single()

          if (!error && profile) {
            const fullName = profile.full_name || 'Dr. Sarah Chen'
            const initials = fullName
              .split(' ')
              .map(name => name.charAt(0))
              .join('')
              .toUpperCase()
              .slice(0, 2)

            setUserProfile({
              email: user.email || 'counsellor@mindcare.com',
              full_name: fullName,
              role: profile.role || 'counsellor',
              initials
            })
          } else {
            // Fallback to default if profile fetch fails
            setUserProfile({
              email: user.email || 'counsellor@mindcare.com',
              full_name: 'Dr. Sarah Chen',
              role: 'counsellor',
              initials: 'SC'
            })
          }
        }
      } catch (error) {
        console.error('Error fetching user profile:', error)
        // Keep default values
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserProfile()
  }, [])

  // Close mobile sidebar when route changes
  useEffect(() => {
    if (isMobileOpen && onMobileClose) {
      onMobileClose()
    }
  }, [pathname, isMobileOpen, onMobileClose])

  return (
    <>
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={onMobileClose} />
      )}

      <div
        className={cn(
          "flex h-full flex-col border-r bg-card text-card-foreground backdrop-blur-sm transition-all duration-300 shadow-lg",
          // Desktop behavior
          "hidden lg:flex",
          isCollapsed ? "lg:w-16" : "lg:w-64",
          // Mobile behavior
          "lg:relative fixed inset-y-0 left-0 z-50 w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className,
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <div
            className={cn(
              "flex items-center gap-2 transition-all duration-300",
              isCollapsed && "lg:opacity-0 lg:scale-95",
            )}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-md">
              <Heart className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MindCare
            </span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (window.innerWidth < 1024) {
                onMobileClose?.()
              } else {
                setIsCollapsed(!isCollapsed)
              }
            }}
            className="h-8 w-8 hover:bg-accent hover:text-accent-foreground transition-all duration-200"
          >
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        </div>

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-2">
            {navigation.map((item, index) => {
              const isActive = pathname === item.href || 
                (item.href !== '/counsellor-dashboard' && pathname?.startsWith(item.href))
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-300 hover:scale-[1.02] animate-fade-in",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg transform scale-[1.02]"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground",
                    isCollapsed && "lg:justify-center lg:px-2",
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 flex-shrink-0 transition-all duration-200",
                      isActive && "drop-shadow-sm",
                      !isActive && "group-hover:scale-110",
                    )}
                  />
                  <span
                    className={cn(
                      "transition-all duration-300 font-medium",
                      isCollapsed && "lg:opacity-0 lg:w-0 lg:overflow-hidden",
                    )}
                  >
                    {item.name}
                  </span>
                  {isActive && !isCollapsed && (
                    <div className="ml-auto h-2 w-2 rounded-full bg-primary-foreground animate-pulse" />
                  )}
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        <div className="border-t border-border p-4">
          <div
            className={cn(
              "flex items-center gap-3 p-2 rounded-xl bg-accent/10 transition-all duration-300 hover:shadow-md hover:bg-accent/20",
              isCollapsed && "lg:opacity-0 lg:scale-95",
            )}
          >
            <div className="h-10 w-10 rounded-full bg-primary p-0.5 flex-shrink-0">
              <div className="h-full w-full rounded-full bg-card flex items-center justify-center">
                <span className="text-sm font-bold text-primary">
                  {isLoading ? '...' : userProfile.initials}
                </span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {isLoading ? 'Loading...' : userProfile.full_name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {userProfile.role === 'counsellor' ? 'Licensed Counsellor' : userProfile.role}
              </p>
              {!isCollapsed && (
                <p className="text-xs text-muted-foreground truncate mt-1">
                  {userProfile.email}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>  
  )
}
