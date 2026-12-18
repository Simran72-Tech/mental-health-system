import React, { useState, useEffect } from 'react';
import { Smile, Heart, TrendingUp, Users, BookOpen, MessageCircle, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
type DashboardProps = {
  setCurrentPage: (page: string) => void;
};

const Dashboard: React.FC<DashboardProps> = ({ setCurrentPage }) => {
  const [currentQuote, setCurrentQuote] = useState(0);
  const [selectedMood, setSelectedMood] = useState<string>('');

  const quotes = [
    "You are stronger than you think, braver than you believe, and more loved than you know.",
    "Every step forward, no matter how small, is progress worth celebrating.",
    "Your mental health is a priority. Your happiness is essential. Your self-care is necessary.",
    "Healing isn't linear, and that's perfectly okay. Take it one day at a time.",
    "You have survived 100% of your worst days. You're doing amazing.",
  ];

  const moods = [
    { emoji: '😊', label: 'Great', value: 'great', color: 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300' },
    { emoji: '🙂', label: 'Good', value: 'good', color: 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300' },
    { emoji: '😐', label: 'Okay', value: 'okay', color: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300' },
    { emoji: '😔', label: 'Low', value: 'low', color: 'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300' },
    { emoji: '😢', label: 'Struggling', value: 'struggling', color: 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300' },
  ];

  useEffect(() => {
    const today = new Date().getDate();
    setCurrentQuote(today % quotes.length);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
    

     

        {/* Mood Tracker */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
              <Smile className="h-6 w-6 mr-2 text-teal-500" />
              Daily Mood Tracker
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">How are you feeling right now?</p>
            <div className="flex flex-wrap gap-6">
              {moods.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setSelectedMood(mood.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-110 ${
                    selectedMood === mood.value
                      ? `${mood.color} border-current shadow-lg`
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                  }`}
                >
                  <div className="text-2xl mb-2">{mood.emoji}</div>
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{mood.label}</div>
                </button>
              ))}
            </div>
            {selectedMood && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg animate-fade-in">
                <p className="text-green-800 dark:text-green-300">
                  Thank you for sharing! Your feelings matter, and we're here to support you.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg transform hover:scale-105 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Progress</h3>
                <p className="text-gray-600 dark:text-gray-400">7 days streak</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg transform hover:scale-105 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-green-500 to-teal-500 p-3 rounded-lg">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Community</h3>
                <p className="text-gray-600 dark:text-gray-400">245 students</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg transform hover:scale-105 transition-all duration-300 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-3 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resources</h3>
                <p className="text-gray-600 dark:text-gray-400">150+ available</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              onClick={() => setCurrentPage('/Chatbot')}
              className="p-4 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Chat Support</span>
            </button>
            <button 
              onClick={() => setCurrentPage('booking')}
              className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <Calendar className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Book Session</span>
            </button>
            <button 
              onClick={() => setCurrentPage('resources')}
              className="p-4 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <BookOpen className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Browse Resources</span>
            </button>
            <button 
              onClick={() => setCurrentPage('forum')}
              className="p-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <Users className="h-8 w-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Join Forum</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
