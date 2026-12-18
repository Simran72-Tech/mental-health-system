import requests
from geopy.distance import geodesic
from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
import os
from datetime import datetime, date
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score
from ortools.sat.python import cp_model

# Initialize FastAPI
app = FastAPI(title="Enhanced Mental Health System API", version="2.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://your-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer(auto_error=False)

# Constants for Mental Health Places
RADIUS = 50000
MENTAL_HEALTH_KEYWORDS = ["psych", "therapist", "mental", "psychiatrist", "clinic"]

# AI Personalization System Classes
class GamifiedProfile:
    def __init__(self, points=0, badges=None, streak=0, last_completion_date=None):
        self.points = points
        self.badges = badges if badges is not None else set()
        self.streak = streak
        self.last_completion_date = last_completion_date

    def add_points(self, n):
        self.points += n

    def add_badge(self, name):
        self.badges.add(name)

    def update_streak(self, today):
        if self.last_completion_date is None:
            self.streak = 1
        elif (today - self.last_completion_date).days == 1:
            self.streak += 1
        else:
            self.streak = 1
        self.last_completion_date = today

        badge_levels = [
            (3, "Bronze Spark"),
            (10, "Silver Flame"),
            (30, "Golden Streak"),
            (60, "Diamond Glow"),
            (180, "Platinum Legend"),
            (365, "Eternal Flame")
        ]

        current_badge = None
        for days, badge in reversed(badge_levels):
            if self.streak >= days:
                current_badge = badge
                break

        streak_badges = {b for _, b in badge_levels}
        if current_badge is not None:
            for badge in streak_badges:
                if badge != current_badge:
                    self.badges.discard(badge)
            self.badges.add(current_badge)
        else:
            self.badges -= streak_badges

    def to_dict(self):
        return {
            "points": self.points,
            "badges": '|'.join(self.badges),
            "streak": self.streak,
            "last_completion_date": self.last_completion_date.isoformat() if self.last_completion_date else ""
        }

    @classmethod
    def from_dict(cls, d):
        badges_value = d.get("badges")
        if isinstance(badges_value, str) and badges_value:
            badges = set(badges_value.split('|'))
        else:
            badges = set()

        last_comp = d.get("last_completion_date", None)
        parsed_date = None
        if isinstance(last_comp, str) and last_comp:
            for fmt in ("%Y-%m-%d", "%d-%m-%Y"):
                try:
                    parsed_date = datetime.strptime(last_comp, fmt).date()
                    break
                except ValueError:
                    continue
        
        return cls(
            points=int(d.get("points", 0)),
            badges=badges,
            streak=int(d.get("streak", 0)),
            last_completion_date=parsed_date
        )

class MentalHealthPersonalizationSystem:
    def __init__(self, data_path="data/clustered_users.csv", gamify_path="data/user_gamification.csv"):
        os.makedirs(os.path.dirname(data_path), exist_ok=True)
        
        self.data_path = data_path
        self.gamify_path = gamify_path
        self.scaler = StandardScaler()
        self.kmeans = None
        self.user_data = None
        self.activity_catalog = {
            'meditation': 15,
            'light_exercise': 30,
            'study_break': 10,
            'social_call': 20,
            'deep_breathing': 5,
            'nature_walk': 25,
            'power_nap': 20,
            'journaling': 10
        }
        self.gamified_profiles = self.load_gamify_profiles()

    def load_or_generate_data(self):
        try:
            df = pd.read_csv(self.data_path)
            required_cols = ['stress_level', 'sleep_hours', 'study_hours', 'social_interaction', 'exercise_frequency', 'mood_rating', 'anxiety_level', 'productivity_score']
            if not all(col in df.columns for col in required_cols):
                raise ValueError("CSV file is missing required columns.")
        except (FileNotFoundError, pd.errors.EmptyDataError, ValueError):
            n = 200
            df = pd.DataFrame({
                'stress_level': np.random.randint(1, 11, n),
                'sleep_hours': np.random.normal(7, 1.5, n).clip(4, 12),
                'study_hours': np.random.normal(6, 2, n).clip(2, 12),
                'social_interaction': np.random.randint(1, 6, n),
                'exercise_frequency': np.random.randint(0, 8, n),
                'mood_rating': np.random.randint(1, 11, n),
                'anxiety_level': np.random.randint(1, 11, n),
                'productivity_score': np.random.randint(1, 11, n)
            })
            df.to_csv(self.data_path, index=False)
        self.user_data = df

    def train(self):
        df = self.user_data.copy()
        features = ['stress_level', 'sleep_hours', 'study_hours',
                    'social_interaction', 'exercise_frequency',
                    'mood_rating', 'anxiety_level', 'productivity_score']
        X = self.scaler.fit_transform(df[features])
        best_k, best_score = 2, -1
        for k in range(2, 7):
            labels = KMeans(n_clusters=k, random_state=42, n_init=10).fit_predict(X)
            score = silhouette_score(X, labels)
            if score > best_score:
                best_k, best_score = k, score
        self.kmeans = KMeans(n_clusters=best_k, random_state=42, n_init=10).fit(X)
        df['cluster'] = self.kmeans.labels_
        df.to_csv(self.data_path, index=False)

    def predict_cluster(self, profile):
        features = ['stress_level', 'sleep_hours', 'study_hours',
                    'social_interaction', 'exercise_frequency',
                    'mood_rating', 'anxiety_level', 'productivity_score']
        X = self.scaler.transform([[profile[f] for f in features]])
        return int(self.kmeans.predict(X)[0])

    def recommend(self, profile):
        recs = []
        if profile['stress_level'] > 7:
            recs.append('meditation')
        if profile['anxiety_level'] > 7:
            recs.append('deep_breathing')
        if profile['mood_rating'] < 4:
            recs.append('social_call')
        if profile['productivity_score'] < 4:
            recs.append('study_break')
        if profile['exercise_frequency'] < 2:
            recs.append('light_exercise')
        if profile['sleep_hours'] < 6:
            recs.append('power_nap')
        if not recs:
            recs.append('journaling')
        return recs

    def optimize(self, recs):
        model = cp_model.CpModel()
        slots = range(6, 23)
        vars_ = {}
        for act in recs:
            dur = int(np.ceil(self.activity_catalog.get(act, 15) / 30))
            vars_[act] = {t: model.NewBoolVar(f"{act}_{t}") for t in slots if t + dur <= 23}
            model.Add(sum(vars_[act].values()) <= 1)
        for t in slots:
            model.Add(sum(vars_[a][t2]
                          for a in vars_
                          for t2 in vars_[a]
                          if t2 <= t < t2 + int(np.ceil(self.activity_catalog.get(a, 15) / 30))
                          ) <= 1)
        model.Maximize(sum(vars_[a][t] for a in vars_ for t in vars_[a]))
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 5
        solver.Solve(model)
        sched = {}
        for a in vars_:
            for t, var in vars_[a].items():
                if solver.Value(var):
                    end = t + self.activity_catalog.get(a, 15) / 60
                    sched[t] = (a, int(self.activity_catalog.get(a, 15)), end)
        return sched

    def load_gamify_profiles(self):
        if os.path.exists(self.gamify_path):
            try:
                df = pd.read_csv(self.gamify_path)
                profiles = {}
                for idx, row in df.iterrows():
                    user_id = row.get('user_id')
                    if user_id:
                        profiles[user_id] = GamifiedProfile.from_dict(row)
                return profiles
            except:
                return {}
        else:
            return {}

    def save_gamify_profiles(self):
        rows = []
        for user_id, profile in self.gamified_profiles.items():
            d = profile.to_dict()
            d.update({"user_id": user_id})
            rows.append(d)
        df = pd.DataFrame(rows)
        os.makedirs(os.path.dirname(self.gamify_path), exist_ok=True)
        df.to_csv(self.gamify_path, index=False)

    def update_gamification(self, user_id, recommended_activities, today):
        profile = self.gamified_profiles.setdefault(user_id, GamifiedProfile())
        total_points_today = 0
        completed_activities = []
        for act in recommended_activities:
            total_points_today += 10
            completed_activities.append(act)
            profile.add_badge(f"{act}_completed")
        if len(completed_activities) == len(recommended_activities) and recommended_activities:
            profile.update_streak(today)
        profile.add_points(total_points_today)
        profile.last_completion_date = today
        self.save_gamify_profiles()
        return profile

# Pydantic Models
class Location(BaseModel):
    latitude: float
    longitude: float
    radius: Optional[int] = RADIUS

class MentalHealthPlace(BaseModel):
    name: str
    phone: str
    distance_km: float
    location: List[float]
    address: Optional[str] = None
    website: Optional[str] = None
    opening_hours: Optional[str] = None
    specialties: Optional[List[str]] = None

class UserProfile(BaseModel):
    user_id: str
    stress_level: int
    sleep_hours: float
    study_hours: float
    social_interaction: int
    exercise_frequency: int
    mood_rating: int
    anxiety_level: int
    productivity_score: int
    today_date: str

class ScheduleItem(BaseModel):
    start_hour: int
    activity: str
    duration_min: int
    end_hour_float: float

class RecommendationResponse(BaseModel):
    cluster: int
    recommended_activities: List[str]
    schedule: List[ScheduleItem]
    points: int
    streak: int
    streak_badge: str

class GamificationProfileResponse(BaseModel):
    points: int
    streak: int
    badges: List[str]
    last_completion_date: Optional[str]

# Initialize AI System
try:
    mh_system = MentalHealthPersonalizationSystem()
    mh_system.load_or_generate_data()
    mh_system.train()
    print("✅ AI Personalization System initialized successfully")
except Exception as e:
    print(f"⚠️  AI System initialization failed: {e}")
    mh_system = None

# Simple auth
async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    return {"user_id": "dev_user"}

def _find_places_via_nominatim(lat: float, lon: float, radius: int) -> List[Dict[str, Any]]:
    """Fallback mental health place search via Nominatim bounded viewbox."""
    import math
    import time

    lat_delta = radius / 111000.0
    lon_delta = radius / max(111000.0 * math.cos(math.radians(lat)), 1.0)
    viewbox = f"{lon - lon_delta},{lat + lat_delta},{lon + lon_delta},{lat - lat_delta}"
    headers = {"User-Agent": "MentalHealthSystem/2.0 (local-dev)"}

    queries = ["psychiatrist", "psychiatry", "psychologist", "therapist", "mental health"]
    places = []
    seen_locations = set()
    any_success = False
    last_error = None

    for i, term in enumerate(queries):
        if i > 0:
            time.sleep(0.3)
        try:
            response = requests.get(
                "https://nominatim.openstreetmap.org/search",
                params={
                    "q": term,
                    "format": "jsonv2",
                    "addressdetails": 1,
                    "extratags": 1,
                    "limit": 15,
                    "bounded": 1,
                    "viewbox": viewbox,
                },
                headers=headers,
                timeout=8,
            )
            response.raise_for_status()
            items = response.json()
            any_success = True
        except Exception as e:
            last_error = e
            continue

        for item in items:
            try:
                element_lat = float(item["lat"])
                element_lon = float(item["lon"])
            except (KeyError, TypeError, ValueError):
                continue

            location_key = f"{round(element_lat, 4)},{round(element_lon, 4)}"
            if location_key in seen_locations:
                continue
            seen_locations.add(location_key)

            distance_km = round(geodesic((lat, lon), (element_lat, element_lon)).km, 2)
            if distance_km > (radius / 1000):
                continue

            extratags = item.get("extratags") or {}
            addr = item.get("address") or {}
            address_parts = [
                p for p in [addr.get("house_number"), addr.get("road"), addr.get("city") or addr.get("town") or addr.get("suburb")]
                if p
            ]
            address = ", ".join(address_parts) if address_parts else item.get("display_name", "Address not available")

            specialties = [term]
            if extratags.get("healthcare:speciality"):
                specialties.append(extratags["healthcare:speciality"])
            if extratags.get("healthcare"):
                specialties.append(extratags["healthcare"])

            places.append({
                "name": item.get("name") or item.get("display_name", "Mental Health Facility").split(",")[0],
                "phone": extratags.get("contact:phone") or extratags.get("phone") or "Not available",
                "website": extratags.get("contact:website") or extratags.get("website"),
                "address": address,
                "distance_km": distance_km,
                "location": [element_lat, element_lon],
                "opening_hours": extratags.get("opening_hours", "Hours not available"),
                "specialties": list(dict.fromkeys(specialties)),
            })

    if not any_success:
        raise RuntimeError(f"Nominatim fallback failed: {last_error}")

    places.sort(key=lambda x: x["distance_km"])
    return places[:25]


# Mental Health Places Functions
def find_mental_health_places(lat: float, lon: float, radius: int = RADIUS) -> List[Dict[str, Any]]:
    """Find mental health places using Overpass API with Nominatim fallback"""
    overpass_urls = [
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass-api.de/api/interpreter",
        "https://lz4.overpass-api.de/api/interpreter",
        "https://z.overpass-api.de/api/interpreter",
    ]

    query = f"""
    [out:json][timeout:10];
    (
        nwr["office"~"^(psychologist|therapist)$"](around:{radius},{lat},{lon});
        nwr["healthcare"~"^(psychotherapist|counselling|mental_health)$"](around:{radius},{lat},{lon});
        nwr["healthcare:speciality"~"^(psychiatry|psychology)$"](around:{radius},{lat},{lon});
        nwr["amenity"="mental_health_centre"](around:{radius},{lat},{lon});
    );
    out center tags;
    """

    headers = {"User-Agent": "MentalHealthSystem/2.0"}

    data = None
    last_error = None
    for overpass_url in overpass_urls:
        try:
            response = requests.post(overpass_url, data={"data": query}, headers=headers, timeout=8)
            response.raise_for_status()
            payload = response.json()
            if "elements" not in payload or (payload.get("remark") and not payload.get("elements")):
                raise ValueError(payload.get("remark") or "Invalid Overpass response")
            data = payload
            break
        except Exception as e:
            last_error = e
            continue

    if data is None:
        try:
            return _find_places_via_nominatim(lat, lon, radius)
        except Exception as fallback_error:
            raise HTTPException(
                status_code=502,
                detail=f"API error: {str(last_error)}; fallback error: {str(fallback_error)}"
            )

    places = []
    seen_locations = set()

    for element in data.get("elements", []):
        tags = element.get("tags", {})
        name = tags.get("name", "Mental Health Facility")
        
        # Get coordinates
        if element.get("type") in ("way", "relation"):
            element_lat = element.get("center", {}).get("lat") or element.get("lat")
            element_lon = element.get("center", {}).get("lon") or element.get("lon")
        else:
            element_lat = element.get("lat")
            element_lon = element.get("lon")
            
        if not element_lat or not element_lon:
            continue
            
        location_key = f"{round(element_lat, 4)},{round(element_lon, 4)}"
        if location_key in seen_locations:
            continue
        seen_locations.add(location_key)

        # Extract info
        phone = (tags.get("contact:phone") or tags.get("phone") or "Not available")
        website = (tags.get("contact:website") or tags.get("website"))
        
        address_parts = []
        if tags.get("addr:housenumber"): address_parts.append(tags.get("addr:housenumber"))
        if tags.get("addr:street"): address_parts.append(tags.get("addr:street"))
        if tags.get("addr:city"): address_parts.append(tags.get("addr:city"))
        address = ", ".join(address_parts) if address_parts else "Address not available"
        
        specialties = []
        if tags.get("healthcare:speciality"): specialties.append(tags.get("healthcare:speciality"))
        if tags.get("office"): specialties.append(tags.get("office"))
        if tags.get("healthcare"): specialties.append(tags.get("healthcare"))
        
        opening_hours = tags.get("opening_hours", "Hours not available")
        location = (element_lat, element_lon)
        distance_km = round(geodesic((lat, lon), location).km, 2)
        
        # Filter relevant places
        is_relevant = (
            any(keyword in name.lower() for keyword in MENTAL_HEALTH_KEYWORDS) or
            any(keyword in str(tags.values()).lower() for keyword in ["mental", "psych", "counsel", "therapy"])
        )
        
        if is_relevant and distance_km <= (radius / 1000):
            places.append({
                "name": name,
                "phone": phone,
                "website": website,
                "address": address,
                "distance_km": distance_km,
                "location": [element_lat, element_lon],
                "opening_hours": opening_hours,
                "specialties": specialties
            })

    places.sort(key=lambda x: x["distance_km"])
    return places[:25]

# API Routes
@app.get("/")
def read_root():
    return {
        "message": "Enhanced Mental Health System API",
        "version": "2.0.0",
        "features": [
            "AI Personalized Recommendations",
            "Gamification System", 
            "Mental Health Places Finder",
            "Optimized Scheduling"
        ],
        "status": "running"
    }

@app.get("/health")
def health_check():
    ai_status = "enabled" if mh_system else "disabled"
    return {
        "status": "healthy", 
        "timestamp": datetime.now().isoformat(),
        "ai_system": ai_status
    }

# Mental Health Places Routes
@app.post("/api/mental-health-places")
def find_places(location: Location, user: dict = Depends(verify_token)):
    try:
        lat, lon = location.latitude, location.longitude
        radius = location.radius or RADIUS
        
        if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
            raise HTTPException(status_code=400, detail="Invalid coordinates")
            
        places = find_mental_health_places(lat, lon, radius)
        return places
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# AI Personalization Routes
@app.post("/api/ai/recommend", response_model=RecommendationResponse)
def get_ai_recommendations(profile: UserProfile, user: dict = Depends(verify_token)):
    if not mh_system:
        raise HTTPException(status_code=503, detail="AI system not available")
    
    try:
        profile_dict = profile.dict()
        user_id = profile_dict.pop("user_id")
        today_str = profile_dict.pop("today_date")

        try:
            today = datetime.strptime(today_str, "%Y-%m-%d").date()
        except:
            today = date.today()

        cluster = mh_system.predict_cluster(profile_dict)
        recs = mh_system.recommend(profile_dict)
        sched_raw = mh_system.optimize(recs)

        schedule = [
            ScheduleItem(
                start_hour=start,
                activity=activity,
                duration_min=duration,
                end_hour_float=end,
            )
            for start, (activity, duration, end) in sorted(sched_raw.items())
        ]

        profile_obj = mh_system.update_gamification(user_id, recs, today)

        badge_order = [
            "Eternal Flame",
            "Platinum Legend", 
            "Diamond Glow",
            "Golden Streak",
            "Silver Flame",
            "Bronze Spark",
        ]
        streak_badge = next((b for b in badge_order if b in profile_obj.badges), "No badge")

        return RecommendationResponse(
            cluster=cluster,
            recommended_activities=recs,
            schedule=schedule,
            points=profile_obj.points,
            streak=profile_obj.streak,
            streak_badge=streak_badge,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI recommendation error: {str(e)}")

@app.get("/api/ai/profile/{user_id}", response_model=GamificationProfileResponse)
def get_gamification_profile(user_id: str, user: dict = Depends(verify_token)):
    if not mh_system:
        raise HTTPException(status_code=503, detail="AI system not available")
    
    try:
        if user_id not in mh_system.gamified_profiles:
            mh_system.gamified_profiles[user_id] = GamifiedProfile()
            mh_system.save_gamify_profiles()

        profile = mh_system.gamified_profiles[user_id]
        return GamificationProfileResponse(
            points=profile.points,
            streak=profile.streak,
            badges=list(profile.badges),
            last_completion_date=profile.last_completion_date.isoformat()
            if profile.last_completion_date
            else None,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Profile error: {str(e)}")

@app.post("/api/ai/complete-activity/{user_id}")
def complete_activity(user_id: str, activity: str, user: dict = Depends(verify_token)):
    if not mh_system:
        raise HTTPException(status_code=503, detail="AI system not available")
    
    try:
        today = date.today()
        profile = mh_system.gamified_profiles.setdefault(user_id, GamifiedProfile())
        
        # Award points for completing activity
        profile.add_points(10)
        profile.add_badge(f"{activity}_completed")
        profile.last_completion_date = today
        
        mh_system.save_gamify_profiles()
        
        return {
            "message": f"Activity '{activity}' completed successfully!",
            "points_earned": 10,
            "total_points": profile.points,
            "new_badges": list(profile.badges)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Activity completion error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
