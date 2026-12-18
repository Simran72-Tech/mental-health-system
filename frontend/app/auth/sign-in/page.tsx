// 'use client'

// import { useState } from 'react'
// import { supabase } from '@/lib/supabaseClient'
// import { useRouter } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Separator } from '@/components/ui/separator'
// import { Alert, AlertDescription } from '@/components/ui/alert'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Eye, EyeOff, Mail, Phone, ArrowRight, Chrome, Shield } from 'lucide-react'
// import Link from 'next/link'

// export default function LoginPage() {
//   const [email, setEmail] = useState('')
//   const [phone, setPhone] = useState('')
//   const [password, setPassword] = useState('')
//   const [otp, setOtp] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState('')
//   const [otpSent, setOtpSent] = useState(false)
//   const [activeTab, setActiveTab] = useState('email')
//   const router = useRouter()

//   const handleEmailLogin = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setLoading(true)
//     setError('')

//     try {
//       const { data, error } = await supabase.auth.signInWithPassword({
//         email,
//         password,
//       })

//       if (error) throw error

//       // Check user role and redirect
//       const { data: profile } = await supabase
//         .from('profiles')
//         .select('role')
//         .eq('id', data.user.id)
//         .single()

//       const userRole = profile?.role || data.user.user_metadata?.role || 'student'
      
//       if (userRole === 'admin') {
//         router.push('/admin/dashboard')
//       } else {
//         router.push('/dashboard')
//       }
//     } catch (error: any) {
//       setError(error.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handlePhoneOTP = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setLoading(true)
//     setError('')

//     try {
//       if (!otpSent) {
//         const { error } = await supabase.auth.signInWithOtp({
//           phone,
//         })
//         if (error) throw error
//         setOtpSent(true)
//         setSuccess('OTP sent to your phone!')
//       } else {
//         const { data, error } = await supabase.auth.verifyOtp({
//           phone,
//           token: otp,
//           type: 'sms'
//         })
//         if (error) throw error
        
//         // Check user role and redirect
//         const userRole = data.user?.user_metadata?.role || 'student'
        
//         if (userRole === 'admin') {
//           router.push('/admin/dashboard')
//         } else {
//           router.push('/dashboard')
//         }
//       }
//     } catch (error: any) {
//       setError(error.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleEmailOTP = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setLoading(true)
//     setError('')

//     try {
//       if (!otpSent) {
//         const { error } = await supabase.auth.signInWithOtp({
//           email,
//         })
//         if (error) throw error
//         setOtpSent(true)
//         setSuccess('Magic link sent to your email!')
//       } else {
//         const { data, error } = await supabase.auth.verifyOtp({
//           email,
//           token: otp,
//           type: 'email'
//         })
//         if (error) throw error
        
//         // Check user role and redirect
//         const userRole = data.user?.user_metadata?.role || 'student'
        
//         if (userRole === 'admin') {
//           router.push('/admin/dashboard')
//         } else {
//           router.push('/dashboard')
//         }
//       }
//     } catch (error: any) {
//       setError(error.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleGoogleLogin = async () => {
//     setLoading(true)
//     try {
//       await supabase.auth.signInWithOAuth({
//         provider: 'google',
//         options: {
//           redirectTo: `${window.location.origin}/auth/callback`,
//         }
//       })
//     } catch (error: any) {
//       setError(error.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
//       <div className="w-full max-w-md">
//         <Card className="backdrop-blur-sm bg-white/80 shadow-2xl border-0">
//           <CardHeader className="text-center space-y-2">
//             <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
//               Welcome Back
//             </CardTitle>
//             <CardDescription className="text-gray-600">
//               Sign in to your account to continue
//             </CardDescription>
//           </CardHeader>

//           <CardContent className="space-y-6">
//             {error && (
//               <Alert className="border-red-200 bg-red-50">
//                 <AlertDescription className="text-red-700">{error}</AlertDescription>
//               </Alert>
//             )}

//             {success && (
//               <Alert className="border-green-200 bg-green-50">
//                 <AlertDescription className="text-green-700">{success}</AlertDescription>
//               </Alert>
//             )}

//             <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
//               <TabsList className="grid w-full grid-cols-2 bg-gray-100">
//                 <TabsTrigger value="email" className="data-[state=active]:bg-white">
//                   Email
//                 </TabsTrigger>
//                 <TabsTrigger value="phone" className="data-[state=active]:bg-white">
//                   Phone
//                 </TabsTrigger>
//               </TabsList>

//               <TabsContent value="email" className="space-y-4">
//                 {!otpSent ? (
//                   <form onSubmit={handleEmailLogin} className="space-y-4">
//                     <div className="space-y-2">
//                       <Label htmlFor="email" className="text-sm font-medium text-gray-700">
//                         Email Address
//                       </Label>
//                       <div className="relative">
//                         <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
//                         <Input
//                           id="email"
//                           type="email"
//                           value={email}
//                           onChange={(e) => setEmail(e.target.value)}
//                           placeholder="Enter your email"
//                           className="pl-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
//                           required
//                         />
//                       </div>
//                     </div>

//                     <div className="space-y-2">
//                       <Label htmlFor="password" className="text-sm font-medium text-gray-700">
//                         Password
//                       </Label>
//                       <div className="relative">
//                         <Input
//                           id="password"
//                           type={showPassword ? "text" : "password"}
//                           value={password}
//                           onChange={(e) => setPassword(e.target.value)}
//                           placeholder="Enter your password"
//                           className="pr-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
//                           required
//                         />
//                         <Button
//                           type="button"
//                           variant="ghost"
//                           size="icon"
//                           className="absolute right-1 top-1 h-10 w-10"
//                           onClick={() => setShowPassword(!showPassword)}
//                         >
//                           {showPassword ? (
//                             <EyeOff className="h-4 w-4 text-gray-400" />
//                           ) : (
//                             <Eye className="h-4 w-4 text-gray-400" />
//                           )}
//                         </Button>
//                       </div>
//                     </div>

//                     <Button
//                       type="submit"
//                       disabled={loading}
//                       className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
//                     >
//                       {loading ? (
//                         <div className="flex items-center space-x-2">
//                           <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                           <span>Signing In...</span>
//                         </div>
//                       ) : (
//                         <div className="flex items-center space-x-2">
//                           <span>Sign In</span>
//                           <ArrowRight className="h-4 w-4" />
//                         </div>
//                       )}
//                     </Button>

//                     <div className="text-center">
//                       <Button
//                         type="button"
//                         variant="link"
//                         onClick={handleEmailOTP}
//                         className="text-indigo-600 hover:text-indigo-700 text-sm"
//                       >
//                         <Shield className="h-4 w-4 mr-1" />
//                         Use Magic Link Instead
//                       </Button>
//                     </div>
//                   </form>
//                 ) : (
//                   <form onSubmit={handleEmailOTP} className="space-y-4">
//                     <div className="space-y-2">
//                       <Label htmlFor="otp" className="text-sm font-medium text-gray-700">
//                         Verification Code
//                       </Label>
//                       <Input
//                         id="otp"
//                         value={otp}
//                         onChange={(e) => setOtp(e.target.value)}
//                         placeholder="Enter 6-digit code"
//                         className="h-12 text-center text-lg tracking-widest border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
//                         maxLength={6}
//                         required
//                       />
//                     </div>

//                     <Button
//                       type="submit"
//                       disabled={loading}
//                       className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
//                     >
//                       Verify & Sign In
//                     </Button>

//                     <Button
//                       type="button"
//                       variant="link"
//                       onClick={() => setOtpSent(false)}
//                       className="w-full text-gray-600"
//                     >
//                       Back to Password Login
//                     </Button>
//                   </form>
//                 )}
//               </TabsContent>

//               <TabsContent value="phone" className="space-y-4">
//                 <form onSubmit={handlePhoneOTP} className="space-y-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
//                       {otpSent ? "Verification Code" : "Phone Number"}
//                     </Label>
//                     {!otpSent ? (
//                       <div className="relative">
//                         <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
//                         <Input
//                           id="phone"
//                           type="tel"
//                           value={phone}
//                           onChange={(e) => setPhone(e.target.value)}
//                           placeholder="+1234567890"
//                           className="pl-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
//                           required
//                         />
//                       </div>
//                     ) : (
//                       <Input
//                         id="otp"
//                         value={otp}
//                         onChange={(e) => setOtp(e.target.value)}
//                         placeholder="Enter 6-digit code"
//                         className="h-12 text-center text-lg tracking-widest border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
//                         maxLength={6}
//                         required
//                       />
//                     )}
//                   </div>

//                   <Button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
//                   >
//                     {loading ? (
//                       <div className="flex items-center space-x-2">
//                         <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         <span>{otpSent ? "Verifying..." : "Sending OTP..."}</span>
//                       </div>
//                     ) : (
//                       otpSent ? "Verify & Sign In" : "Send OTP"
//                     )}
//                   </Button>

//                   {otpSent && (
//                     <Button
//                       type="button"
//                       variant="link"
//                       onClick={() => setOtpSent(false)}
//                       className="w-full text-gray-600"
//                     >
//                       Change Phone Number
//                     </Button>
//                   )}
//                 </form>
//               </TabsContent>
//             </Tabs>

//             <div className="relative">
//               <div className="absolute inset-0 flex items-center">
//                 <Separator className="w-full" />
//               </div>
//               <div className="relative flex justify-center text-xs uppercase">
//                 <span className="bg-white px-2 text-gray-500">Or continue with</span>
//               </div>
//             </div>

//             <Button
//               type="button"
//               variant="outline"
//               onClick={handleGoogleLogin}
//               disabled={loading}
//               className="w-full h-12 border-gray-200 hover:bg-gray-50 transition-colors duration-200"
//             >
//               <Chrome className="h-5 w-5 mr-2 text-gray-600" />
//               Continue with Google
//             </Button>

//             <div className="text-center text-sm text-gray-600">
//               Don't have an account?{' '}
//               <Link href="/auth/signup" className="text-indigo-600 hover:text-indigo-700 font-medium underline-offset-4 hover:underline">
//                 Sign up
//               </Link>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Eye, EyeOff, Mail, Phone, ArrowRight, Chrome, Shield } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [activeTab, setActiveTab] = useState('email')
  const router = useRouter()

  // Enhanced role-based redirect function
  // In your login page redirectBasedOnRole function
const redirectBasedOnRole = async (userId: string) => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      router.push('/dashboard') // Default to student dashboard
      return
    }

    const userRole = profile?.role || 'student'
    
    switch (userRole) {
      case 'counsellor':
        router.push('/counsellor-dashboard')
        break
      case 'admin':
        router.push('/admin-dashboard') // Create this if needed
        break
      case 'student':
      default:
        router.push('/dashboard')
        break
    }
  } catch (error) {
    console.error('Redirect error:', error)
    router.push('/dashboard') // Fallback
  }
}


  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      // Redirect based on user role
      await redirectBasedOnRole(data.user.id)
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePhoneOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone,
        })
        if (error) throw error
        setOtpSent(true)
        setSuccess('OTP sent to your phone!')
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          phone,
          token: otp,
          type: 'sms'
        })
        if (error) throw error
        
        // Redirect based on user role
        await redirectBasedOnRole(data.user.id)
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEmailOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          email,
        })
        if (error) throw error
        setOtpSent(true)
        setSuccess('Magic link sent to your email!')
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: 'email'
        })
        if (error) throw error
        
        // Redirect based on user role
        await redirectBasedOnRole(data.user.id)
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

   const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/profile`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      })
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Rest of your JSX remains the same...
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      {/* Your existing JSX code here - no changes needed */}
      <div className="w-full max-w-md">
        <Card className="backdrop-blur-sm bg-white/80 shadow-2xl border-0">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-gray-600">
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-700">{success}</AlertDescription>
              </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-gray-100">
                <TabsTrigger value="email" className="data-[state=active]:bg-white">
                  Email
                </TabsTrigger>
                <TabsTrigger value="phone" className="data-[state=active]:bg-white">
                  Phone
                </TabsTrigger>
              </TabsList>

              <TabsContent value="email" className="space-y-4">
                {!otpSent ? (
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                        Email Address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="pl-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="pr-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                          required
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1 h-10 w-10"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
                    >
                      {loading ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Signing In...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span>Sign In</span>
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      )}
                    </Button>

                    <div className="text-center">
                      <Button
                        type="button"
                        variant="link"
                        onClick={handleEmailOTP}
                        className="text-indigo-600 hover:text-indigo-700 text-sm"
                      >
                        <Shield className="h-4 w-4 mr-1" />
                        Use Magic Link Instead
                      </Button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleEmailOTP} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp" className="text-sm font-medium text-gray-700">
                        Verification Code
                      </Label>
                      <Input
                        id="otp"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="h-12 text-center text-lg tracking-widest border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                        maxLength={6}
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    >
                      Verify & Sign In
                    </Button>

                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setOtpSent(false)}
                      className="w-full text-gray-600"
                    >
                      Back to Password Login
                    </Button>
                  </form>
                )}
              </TabsContent>

              <TabsContent value="phone" className="space-y-4">
                <form onSubmit={handlePhoneOTP} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                      {otpSent ? "Verification Code" : "Phone Number"}
                    </Label>
                    {!otpSent ? (
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1234567890"
                          className="pl-10 h-12 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                          required
                        />
                      </div>
                    ) : (
                      <Input
                        id="otp"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="h-12 text-center text-lg tracking-widest border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                        maxLength={6}
                        required
                      />
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{otpSent ? "Verifying..." : "Sending OTP..."}</span>
                      </div>
                    ) : (
                      otpSent ? "Verify & Sign In" : "Send OTP"
                    )}
                  </Button>

                  {otpSent && (
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setOtpSent(false)}
                      className="w-full text-gray-600"
                    >
                      Change Phone Number
                    </Button>
                  )}
                </form>
              </TabsContent>
            </Tabs>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full h-12 border-gray-200 hover:bg-gray-50 transition-colors duration-200"
            >
              <Chrome className="h-5 w-5 mr-2 text-gray-600" />
              Continue with Google
            </Button>

            <div className="text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link href="/auth/sign-up" className="text-indigo-600 hover:text-indigo-700 font-medium underline-offset-4 hover:underline">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
