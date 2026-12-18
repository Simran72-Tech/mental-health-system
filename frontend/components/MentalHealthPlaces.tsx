"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { 
  MapPin, 
  Phone, 
  Globe, 
  Clock, 
  Navigation, 
  Search, 
  RefreshCw,
  AlertCircle,
  Heart,
  Stethoscope,
  Users,
  ExternalLink,
  Loader2
} from 'lucide-react'

interface MentalHealthPlace {
  name: string
  phone: string
  website?: string
  address: string
  distance_km: number
  location: [number, number]
  opening_hours: string
  specialties: string[]
}

interface LocationData {
  latitude: number
  longitude: number
  city?: string
  state?: string
  displayName?: string
}

const MentalHealthPlaces: React.FC = () => {
  const [places, setPlaces] = useState<MentalHealthPlace[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<LocationData | null>(null)
  const [searchLocation, setSearchLocation] = useState('')
  const [gettingLocation, setGettingLocation] = useState(false)
  const [geocoding, setGeocoding] = useState(false)

  // ENHANCED: Geocoding function using multiple services
  const geocodeLocation = async (address: string): Promise<LocationData | null> => {
    const cleanAddress = address.trim()
    if (!cleanAddress) return null

    try {
      // Try OpenStreetMap Nominatim first (free, no API key needed)
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanAddress)}&limit=1&addressdetails=1`
      
      const response = await fetch(nominatimUrl, {
        headers: {
          'User-Agent': 'MentalHealthSystem/1.0'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data && data.length > 0) {
          const result = data[0]
          return {
            latitude: parseFloat(result.lat),
            longitude: parseFloat(result.lon),
            city: result.address?.city || result.address?.town || result.address?.village,
            state: result.address?.state,
            displayName: result.display_name
          }
        }
      }

      // Fallback to BigDataCloud (backup geocoding service)
      const bigDataCloudUrl = `https://api.bigdatacloud.net/data/geocode-forward?query=${encodeURIComponent(cleanAddress)}&api_key=bdc_9b9d4e5a4f7b4e5a9d4e5a4f7b4e5a`
      
      const fallbackResponse = await fetch(bigDataCloudUrl)
      if (fallbackResponse.ok) {
        const fallbackData = await fallbackResponse.json()
        if (fallbackData && fallbackData.results && fallbackData.results.length > 0) {
          const result = fallbackData.results[0]
          return {
            latitude: result.latitude,
            longitude: result.longitude,
            city: result.city,
            state: result.state,
            displayName: result.formattedAddress
          }
        }
      }

      return null
    } catch (error) {
      console.error('Geocoding error:', error)
      return null
    }
  }

  // Get user's current location
  const getCurrentLocation = async () => {
    setGettingLocation(true)
    setError(null)
    
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        })
      })
      
      const locationData: LocationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        displayName: 'Current Location'
      }
      
      // Try to get address from coordinates
      try {
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${locationData.latitude}&longitude=${locationData.longitude}&localityLanguage=en`
        )
        const data = await response.json()
        locationData.city = data.city || data.locality
        locationData.state = data.principalSubdivision
        locationData.displayName = `${data.city || 'Current Location'}, ${data.principalSubdivision || ''}`
      } catch (geocodeError) {
        console.warn('Reverse geocoding failed:', geocodeError)
      }
      
      setUserLocation(locationData)
      setSearchLocation(locationData.displayName || 'Current Location')
      
    } catch (err: any) {
      console.error('Geolocation error:', err)
      setError('Unable to get your location. Please enter your location manually or check browser permissions.')
    } finally {
      setGettingLocation(false)
    }
  }

  // ENHANCED: Handle manual location search with geocoding
  const handleLocationSearch = async () => {
    if (!searchLocation.trim()) {
      setError('Please enter a location to search.')
      return
    }

    setGeocoding(true)
    setError(null)

    try {
      const coordinates = await geocodeLocation(searchLocation)
      
      if (!coordinates) {
        setError('Location not found. Please try a different search term (e.g., "New York, NY" or "London, UK").')
        return
      }

      // Validate coordinates
      if (coordinates.latitude < -90 || coordinates.latitude > 90 || 
          coordinates.longitude < -180 || coordinates.longitude > 180) {
        setError('Invalid location coordinates received. Please try a different location.')
        return
      }

      setUserLocation(coordinates)
      
      // Automatically search for places
      await searchMentalHealthPlaces(coordinates)

    } catch (error: any) {
      console.error('Location search error:', error)
      setError('Failed to find location. Please check your internet connection and try again.')
    } finally {
      setGeocoding(false)
    }
  }

  // Search for mental health places
  const searchMentalHealthPlaces = async (locationData: LocationData) => {
    setLoading(true)
    setError(null)
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await fetch(`${apiUrl}/api/mental-health-places`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          radius: 50000 // 50km radius
        })
      })
      
      if (!response.ok) {
        if (response.status === 502) {
          throw new Error('External service unavailable. Please try again later.')
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setPlaces(data)
      
      if (data.length === 0) {
        setError(`No mental health facilities found within 50km of "${locationData.displayName || 'your location'}". Try searching in a different area or expanding your search radius.`)
      }
      
    } catch (err: any) {
      console.error('Search error:', err)
      setError(err.message || 'Failed to find mental health places. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle Enter key press in search input
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLocationSearch()
    }
  }

  // Open in maps
  const openInMaps = (place: MentalHealthPlace) => {
    const [lat, lon] = place.location
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
    window.open(url, '_blank')
  }

  // Call phone number
  const callPhone = (phone: string) => {
    if (phone !== 'Not available') {
      window.location.href = `tel:${phone}`
    }
  }

  // Open website
  const openWebsite = (website: string) => {
    if (website) {
      window.open(website.startsWith('http') ? website : `https://${website}`, '_blank')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Stethoscope className="h-6 w-6 mr-2 text-blue-600" />
            Mental Health Resources
          </h2>
          <p className="text-muted-foreground">Find mental health facilities, therapists, and counselors near you</p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700">
          <Heart className="h-3 w-3 mr-1" />
          Health Resources
        </Badge>
      </div>

      {/* ENHANCED: Location Search with Manual Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Navigation className="h-5 w-5 mr-2" />
            Find Mental Health Resources
          </CardTitle>
          <CardDescription>
            Enter your location or use current location to find nearby mental health facilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Manual Location Input */}
          <div className="flex space-x-2">
            <Input
              placeholder="Enter city, address (e.g., 'New York, NY' or 'London, UK')"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              disabled={geocoding || loading}
            />
            <Button 
              onClick={handleLocationSearch} 
              disabled={geocoding || loading || !searchLocation.trim()}
              className="px-4"
            >
              {geocoding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          <div className="flex items-center justify-center">
            <span className="text-sm text-muted-foreground">or</span>
          </div>
          
          {/* Current Location Button */}
          <Button 
            onClick={getCurrentLocation} 
            disabled={gettingLocation || loading || geocoding}
            className="w-full"
            variant="outline"
          >
            {gettingLocation ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4 mr-2" />
            )}
            Use Current Location
          </Button>
          
          {/* Location Display */}
          {userLocation && (
            <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-green-800">
                  <MapPin className="h-4 w-4 mr-2" />
                  <div className="flex-1">
                    <span className="text-sm font-medium">
                      {userLocation.displayName || `${userLocation.city}, ${userLocation.state}` || 'Location Set'}
                    </span>
                    <p className="text-xs text-gray-600 mt-1">
                      {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={() => searchMentalHealthPlaces(userLocation)}
                  disabled={loading}
                  size="sm"
                  className="ml-4"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Search Nearby'
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Search Tips */}
          <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
            <p><strong>Search Tips:</strong></p>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>Try "City, State" format: "New York, NY" or "Los Angeles, CA"</li>
              <li>Include country for international searches: "London, UK" or "Toronto, Canada"</li>
              <li>Use specific addresses: "123 Main St, Boston, MA"</li>
              <li>Try landmarks: "Times Square, New York"</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Mental Health Facilities ({places.length})
            </CardTitle>
            {places.length > 0 && userLocation && (
              <Button 
                onClick={() => searchMentalHealthPlaces(userLocation)}
                variant="outline" 
                size="sm"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            )}
          </div>
          {userLocation && (
            <CardDescription>
              Showing results within 50km of {userLocation.displayName || `${userLocation.city}, ${userLocation.state}` || 'your location'}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-sm text-gray-600">Searching for mental health facilities...</p>
              </div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          ) : places.length > 0 ? (
            <ScrollArea className="h-[600px]">
              <div className="space-y-4">
                {places.map((place, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{place.name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3 mr-1" />
                              <span className="mr-4">{place.distance_km} km away</span>
                              {place.specialties.length > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  {place.specialties[0]}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Address */}
                        <div className="flex items-start">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-0.5" />
                          <p className="text-sm text-gray-600">{place.address}</p>
                        </div>

                        {/* Contact Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 text-gray-400 mr-2" />
                            <span className={place.phone === 'Not available' ? 'text-gray-400' : 'text-blue-600 cursor-pointer hover:underline'} 
                                  onClick={() => callPhone(place.phone)}>
                              {place.phone}
                            </span>
                          </div>
                          
                          {place.website && (
                            <div className="flex items-center">
                              <Globe className="h-4 w-4 text-gray-400 mr-2" />
                              <span className="text-blue-600 cursor-pointer hover:underline truncate" 
                                    onClick={() => openWebsite(place.website!)}>
                                <ExternalLink className="h-3 w-3 inline mr-1" />
                                Website
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Hours */}
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-600">{place.opening_hours}</span>
                        </div>

                        {/* Specialties */}
                        {place.specialties.length > 1 && (
                          <div className="flex flex-wrap gap-2">
                            {place.specialties.slice(1).map((specialty, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex space-x-2 pt-2">
                          <Button onClick={() => openInMaps(place)} size="sm" className="flex-1">
                            <Navigation className="h-4 w-4 mr-2" />
                            Directions
                          </Button>
                          {place.phone !== 'Not available' && (
                            <Button onClick={() => callPhone(place.phone)} variant="outline" size="sm">
                              <Phone className="h-4 w-4 mr-2" />
                              Call
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-12">
              <Stethoscope className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold mb-2 text-gray-600">No Results Yet</h3>
              <p className="text-gray-500 mb-4">
                Enter a location above or use your current location to find mental health facilities
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button onClick={getCurrentLocation} disabled={gettingLocation} variant="outline">
                  <Navigation className="h-4 w-4 mr-2" />
                  Use Current Location
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MentalHealthPlaces
