
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertCircle } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Message = {
  id: number;
  text: string;
  isBot: boolean;
  timestamp: Date;
};

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your mental health support companion. I'm here to listen and help you work through whatever you're facing. How are you feeling today?",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini AI
  const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: "You are a compassionate mental health support companion. Provide helpful, empathetic responses while being supportive and understanding. Always encourage professional help when needed."
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (inputText.trim() === '') return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText;
    setInputText('');
    setIsTyping(true);
    setError('');

    try {
      // Generate response using Gemini AI
      const result = await model.generateContent(currentInput);
      const response = await result.response;
      const text = response.text();

      const botMessage: Message = {
        id: messages.length + 2,
        text: text,
        isBot: true,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Gemini API Error:', error);
      
      let errorMessage = "I'm having trouble connecting to my AI service right now. Please try again in a moment.";
      
      if (error instanceof Error) {
        if (error.message.includes('API_KEY_INVALID')) {
          errorMessage = "API key is invalid. Please check your configuration.";
        } else if (error.message.includes('RATE_LIMIT_EXCEEDED')) {
          errorMessage = "I'm receiving too many requests. Please wait a moment and try again.";
        }
      }

      const botMessage: Message = {
        id: messages.length + 2,
        text: errorMessage,
        isBot: true,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
      setError(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mental Health Support Chat
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            
            This is a safe, confidential, and judgment-free space. I'm here to listen and support you.
          </p>
          {error && (
            <div className="mt-3 flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg h-[600px] flex flex-col animate-slide-up">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-teal-500 to-blue-600 p-4 rounded-t-2xl">
            <div className="flex items-center">
              <div className="bg-white/20 p-2 rounded-full">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div className="ml-3">
                <h3 className="text-white font-semibold">Mental Health Support Companion</h3>
                <p className="text-white/80 text-sm">Always here to listen</p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex animate-fade-in ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-xs md:max-w-md rounded-2xl px-4 py-3 transform hover:scale-105 transition-all duration-200 ${
                    message.isBot
                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                      : 'bg-gradient-to-r from-teal-500 to-blue-600 text-white'
                  }`}
                >
                  <div className="flex items-start">
                    {message.isBot && (
                      <Bot className="h-4 w-4 mr-2 mt-1 flex-shrink-0 text-teal-500" />
                    )}
                    <div className="flex-1">
                      {message.isBot ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.text}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed">{message.text}</p>
                      )}
                      <p className={`text-xs mt-1 ${message.isBot ? 'text-gray-500 dark:text-gray-400' : 'text-white/80'}`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {!message.isBot && (
                      <User className="h-4 w-4 ml-2 mt-1 flex-shrink-0 text-white" />
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-3 max-w-xs">
                  <div className="flex items-center">
                    <Bot className="h-4 w-4 mr-2 text-teal-500" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-end space-x-2">
              <div className="flex-1">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message here... (Press Enter to send)"
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none transition-all duration-200"
                  rows={3}
                  maxLength={500}
                  disabled={isTyping}
                />
              </div>
              <button
                onClick={handleSend}
                disabled={inputText.trim() === '' || isTyping}
                className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transform hover:scale-105 transition-all duration-200 disabled:transform-none"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-2 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
              
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
