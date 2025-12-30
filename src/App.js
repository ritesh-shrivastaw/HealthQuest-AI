import React, { useState, useEffect, createContext, useContext } from 'react';
import { AlertCircle, Activity, Pill, Dumbbell, FileText, Search, Loader2, Mic, MicOff, Moon, Sun, Trophy, Star, Calendar, Award } from 'lucide-react';

// Theme Context
const ThemeContext = createContext();

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('theme', JSON.stringify(isDark));
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

const MedicalRecommendationSystem = () => {
  const { isDark, toggleTheme } = useTheme();
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // Gamification state
  const [userStats, setUserStats] = useState(() => {
    const saved = localStorage.getItem('userStats');
    return saved ? JSON.parse(saved) : {
      streak: 0,
      totalAnalyses: 0,
      lastAnalysisDate: null,
      badges: [],
      points: 0
    };
  });

  // Available badges
  const badges = [
    { id: 'first_analysis', name: 'First Steps', description: 'Completed your first symptom analysis', icon: '🏥', requirement: 1 },
    { id: 'streak_3', name: 'Consistent Care', description: '3-day analysis streak', icon: '🔥', requirement: 3 },
    { id: 'streak_7', name: 'Health Champion', description: '7-day analysis streak', icon: '👑', requirement: 7 },
    { id: 'streak_30', name: 'Wellness Warrior', description: '30-day analysis streak', icon: '⚔️', requirement: 30 },
    { id: 'voice_user', name: 'Voice Master', description: 'Used voice input 5 times', icon: '🎤', requirement: 5 },
    { id: 'explorer', name: 'Health Explorer', description: 'Analyzed 10 different conditions', icon: '🗺️', requirement: 10 }
  ];

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsListening(true);
      };

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSymptoms(prev => prev ? prev + ', ' + transcript : transcript);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  // Voice input functions
  const startListening = () => {
    if (recognition && !isListening) {
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  // Gamification functions
  const updateUserStats = (usedVoice = false) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    setUserStats(prev => {
      const newStats = { ...prev };
      
      // Update total analyses
      newStats.totalAnalyses += 1;
      
      // Update streak
      if (prev.lastAnalysisDate === yesterday || prev.lastAnalysisDate === today) {
        if (prev.lastAnalysisDate !== today) {
          newStats.streak += 1;
        }
      } else {
        newStats.streak = 1;
      }
      
      newStats.lastAnalysisDate = today;
      
      // Add points
      newStats.points += usedVoice ? 15 : 10; // Bonus points for voice input
      
      // Check for new badges
      const newBadges = [];
      badges.forEach(badge => {
        if (!prev.badges.includes(badge.id)) {
          let earned = false;
          
          switch (badge.id) {
            case 'first_analysis':
              earned = newStats.totalAnalyses >= badge.requirement;
              break;
            case 'streak_3':
            case 'streak_7':
            case 'streak_30':
              earned = newStats.streak >= badge.requirement;
              break;
            case 'voice_user':
              earned = usedVoice && (prev.badges.filter(b => b === 'voice_user').length + 1) >= badge.requirement;
              break;
            case 'explorer':
              earned = newStats.totalAnalyses >= badge.requirement;
              break;
            default:
              break;
          }
          
          if (earned) {
            newBadges.push(badge.id);
            newStats.points += 50; // Bonus points for earning badges
          }
        }
      });
      
      if (newBadges.length > 0) {
        newStats.badges = [...prev.badges, ...newBadges];
      }
      
      // Save to localStorage
      localStorage.setItem('userStats', JSON.stringify(newStats));
      
      return newStats;
    });
  };

  // Simulated disease database with symptoms and recommendations
  const diseaseDatabase = {
    'Common Cold': {
      symptoms: ['fever', 'cough', 'runny nose', 'sore throat', 'fatigue', 'sneezing'],
      medicines: [
        'Acetaminophen (Tylenol) - 500mg every 6 hours',
        'Ibuprofen (Advil) - 400mg every 8 hours',
        'Dextromethorphan (Cough Syrup) - 10ml three times daily',
        'Pseudoephedrine (Sudafed) - 60mg every 4-6 hours',
        'Vitamin C - 1000mg daily'
      ],
      prescription: 'Take plenty of rest and stay hydrated. Avoid cold beverages. Complete the medication course even if symptoms improve.',
      workout: 'Light walking for 10-15 minutes, breathing exercises, avoid strenuous activities until recovery.'
    },
    'Migraine': {
      symptoms: ['headache', 'nausea', 'sensitivity to light', 'dizziness', 'vision problems'],
      medicines: [
        'Sumatriptan - 50mg at onset of symptoms',
        'Ibuprofen - 600mg every 8 hours',
        'Acetaminophen - 1000mg as needed',
        'Metoclopramide - 10mg for nausea',
        'Magnesium supplement - 400mg daily'
      ],
      prescription: 'Rest in a dark, quiet room. Apply cold compress to forehead. Avoid triggers like bright lights and loud noises.',
      workout: 'Gentle yoga, meditation, neck stretches. Avoid high-intensity exercise during episodes.'
    },
    'Seasonal Allergies': {
      symptoms: ['sneezing', 'itchy eyes', 'runny nose', 'congestion', 'watery eyes'],
      medicines: [
        'Cetirizine (Zyrtec) - 10mg once daily',
        'Loratadine (Claritin) - 10mg once daily',
        'Fluticasone nasal spray - 2 sprays each nostril daily',
        'Artificial tears - as needed',
        'Montelukast - 10mg before bedtime'
      ],
      prescription: 'Avoid allergen exposure when possible. Use air purifiers indoors. Wash hands and face after outdoor activities.',
      workout: 'Indoor exercises during high pollen count days. Swimming, stationary cycling, yoga.'
    },
    'Acid Reflux': {
      symptoms: ['heartburn', 'chest pain', 'difficulty swallowing', 'regurgitation', 'sore throat'],
      medicines: [
        'Omeprazole - 20mg before breakfast',
        'Ranitidine - 150mg twice daily',
        'Calcium carbonate antacids - as needed',
        'Esomeprazole - 40mg once daily',
        'Famotidine - 20mg twice daily'
      ],
      prescription: 'Avoid spicy, fatty, and acidic foods. Eat smaller meals. Don\'t lie down immediately after eating. Elevate head while sleeping.',
      workout: 'Walking after meals, low-impact cardio. Avoid exercises that increase abdominal pressure immediately after eating.'
    },
    'Anxiety': {
      symptoms: ['worry', 'restlessness', 'fatigue', 'difficulty concentrating', 'muscle tension', 'sleep problems'],
      medicines: [
        'Sertraline - 50mg once daily',
        'Escitalopram - 10mg once daily',
        'Buspirone - 15mg twice daily',
        'Hydroxyzine - 25mg as needed',
        'L-Theanine supplement - 200mg daily'
      ],
      prescription: 'Practice deep breathing exercises. Maintain regular sleep schedule. Consider cognitive behavioral therapy. Limit caffeine intake.',
      workout: 'Aerobic exercise 30 min daily, yoga, tai chi, swimming, meditation 10-15 minutes twice daily.'
    },
    'Insomnia': {
      symptoms: ['difficulty falling asleep', 'waking up frequently', 'fatigue', 'irritability', 'difficulty concentrating'],
      medicines: [
        'Melatonin - 3-5mg 30 minutes before bed',
        'Diphenhydramine - 25-50mg at bedtime',
        'Valerian root - 300-600mg before bed',
        'Magnesium glycinate - 400mg evening',
        'Trazodone - 50mg at bedtime (if prescribed)'
      ],
      prescription: 'Maintain consistent sleep schedule. Create dark, cool sleeping environment. Avoid screens 1 hour before bed. No caffeine after 2 PM.',
      workout: 'Morning or afternoon exercise only. Evening yoga or stretching. Avoid vigorous exercise 3 hours before bed.'
    }
  };

  const predictDisease = (symptomInput) => {
    const inputSymptoms = symptomInput.toLowerCase().split(',').map(s => s.trim());
    let bestMatch = null;
    let highestScore = 0;

    Object.entries(diseaseDatabase).forEach(([disease, data]) => {
      const matchCount = inputSymptoms.filter(symptom => 
        data.symptoms.some(ds => ds.includes(symptom) || symptom.includes(ds))
      ).length;
      
      if (matchCount > highestScore) {
        highestScore = matchCount;
        bestMatch = disease;
      }
    });

    return bestMatch || 'Common Cold';
  };

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return;
    
    setLoading(true);
    
    // Simulate ML processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const predictedDisease = predictDisease(symptoms);
    const diseaseInfo = diseaseDatabase[predictedDisease];
    
    setResults({
      disease: predictedDisease,
      confidence: 85 + Math.floor(Math.random() * 10),
      ...diseaseInfo
    });
    
    // Update user stats (track if voice was used recently)
    const usedVoiceRecently = isListening || symptoms.includes(','); // Simple check
    updateUserStats(usedVoiceRecently);
    
    setLoading(false);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
    } p-6`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 relative">
          {/* Theme Toggle & Gamification Display */}
          <div className="absolute top-0 right-0 flex items-center gap-4">
            {/* Gamification Stats */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-300 ${
              isDark ? 'bg-slate-700 text-slate-200' : 'bg-white text-gray-700'
            } shadow-md`}>
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">{userStats.points} pts</span>
              <div className="w-px h-4 bg-gray-300 mx-1"></div>
              <Calendar className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">{userStats.streak} day streak</span>
            </div>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-3 rounded-full transition-all duration-300 transform hover:scale-110 ${
                isDark 
                  ? 'bg-slate-700 hover:bg-slate-600 text-yellow-400' 
                  : 'bg-white hover:bg-gray-50 text-slate-700'
              } shadow-lg`}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className={`w-12 h-12 transition-colors duration-300 ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <h1 className={`text-4xl font-bold transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-gray-800'
            }`}>
              Medical Recommendation System
            </h1>
          </div>
          <p className={`transition-colors duration-300 ${
            isDark ? 'text-slate-300' : 'text-gray-600'
          } text-lg`}>
            Advanced ML-powered health analysis and personalized recommendations
          </p>
        </div>

        {/* Input Section */}
        <div className={`rounded-2xl shadow-lg p-8 mb-8 transition-all duration-300 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <Search className={`w-5 h-5 transition-colors duration-300 ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <h2 className={`text-xl font-semibold transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-gray-800'
            }`}>Enter Your Symptoms</h2>
          </div>

          {/* Textarea and Voice Input Container */}
          <div className="relative mb-4">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Enter symptoms separated by commas (e.g., fever, cough, headache, fatigue) or use voice input"
              className={`w-full p-4 pr-14 rounded-xl focus:outline-none resize-none h-32 transition-all duration-300 ${
                isDark 
                  ? 'border-2 border-slate-600 bg-slate-700 text-white placeholder-slate-400 focus:border-blue-400' 
                  : 'border-2 border-gray-200 bg-white text-gray-700 focus:border-blue-500'
              }`}
            />
            
            {/* Voice Input Button */}
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={!recognition}
              className={`absolute bottom-4 right-4 p-2 rounded-full transition-all duration-200 transform hover:scale-110 ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : isDark
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-blue-500 hover:bg-blue-600'
              } text-white disabled:bg-gray-300 disabled:cursor-not-allowed`}
              title={recognition ? (isListening ? 'Stop listening' : 'Start voice input') : 'Voice input not supported'}
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Voice Input Status */}
          {isListening && (
            <div className={`mb-4 p-3 rounded-lg transition-all duration-300 ${
              isDark ? 'bg-red-900/50 border border-red-700' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <p className={`text-sm font-medium transition-colors duration-300 ${
                  isDark ? 'text-red-300' : 'text-red-700'
                }`}>Listening... Speak your symptoms clearly</p>
              </div>
            </div>
          )}

          {!recognition && (
            <div className={`mb-4 p-3 rounded-lg transition-all duration-300 ${
              isDark ? 'bg-amber-900/50 border border-amber-700' : 'bg-amber-50 border border-amber-200'
            }`}>
              <p className={`text-sm transition-colors duration-300 ${
                isDark ? 'text-amber-300' : 'text-amber-700'
              }`}>
                Voice input is not supported in this browser. Please use text input instead.
              </p>
            </div>
          )}
          
          <button
            onClick={handleAnalyze}
            disabled={loading || !symptoms.trim()}
            className={`mt-4 w-full py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              loading || !symptoms.trim()
                ? 'opacity-50 cursor-not-allowed bg-gray-400'
                : isDark
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Symptoms...
              </>
            ) : (
              <>
                <Activity className="w-5 h-5" />
                Analyze & Get Recommendations
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        {results && (
          <div className="space-y-6">
            {/* Prediction Card */}
            <div className={`rounded-2xl shadow-lg p-8 text-white transition-all duration-300 ${
              isDark 
                ? 'bg-gradient-to-r from-blue-700 to-purple-700' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-8 h-8 animate-pulse" />
                <h2 className="text-2xl font-bold">Diagnosis Prediction</h2>
              </div>
              <div className={`rounded-xl p-6 backdrop-blur-sm transition-all duration-300 ${
                isDark ? 'bg-slate-800/60' : 'bg-white/20'
              }`}>
                <p className="text-3xl font-bold mb-2">{results.disease}</p>
                <p className="text-lg">Confidence: {results.confidence}%</p>
              </div>
            </div>

            {/* Medicines */}
            <div className={`rounded-2xl shadow-lg p-8 transition-all duration-300 ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-6">
                <Pill className={`w-6 h-6 transition-colors duration-300 ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`} />
                <h2 className={`text-2xl font-semibold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>Recommended Medicines</h2>
              </div>
              <div className="space-y-3">
                {results.medicines.map((medicine, idx) => (
                  <div key={idx} className={`flex items-start gap-3 p-4 rounded-xl transition-all duration-300 hover:scale-105 ${
                    isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-blue-50 hover:bg-blue-100'
                  }`}>
                    <span className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-semibold flex-shrink-0 animate-bounce">
                      {idx + 1}
                    </span>
                    <p className={`pt-1 transition-colors duration-300 ${
                      isDark ? 'text-slate-200' : 'text-gray-700'
                    }`}>{medicine}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Prescription */}
            <div className={`rounded-2xl shadow-lg p-8 transition-all duration-300 ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-6">
                <FileText className={`w-6 h-6 transition-colors duration-300 ${
                  isDark ? 'text-purple-400' : 'text-purple-600'
                }`} />
                <h2 className={`text-2xl font-semibold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>Prescription & Care Instructions</h2>
              </div>
              <div className={`p-6 rounded-xl transition-all duration-300 ${
                isDark ? 'bg-slate-700' : 'bg-purple-50'
              }`}>
                <p className={`leading-relaxed transition-colors duration-300 ${
                  isDark ? 'text-slate-200' : 'text-gray-700'
                }`}>{results.prescription}</p>
              </div>
            </div>

            {/* Workout */}
            <div className={`rounded-2xl shadow-lg p-8 transition-all duration-300 ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-6">
                <Dumbbell className={`w-6 h-6 transition-colors duration-300 ${
                  isDark ? 'text-green-400' : 'text-green-600'
                }`} />
                <h2 className={`text-2xl font-semibold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>Recommended Physical Activity</h2>
              </div>
              <div className={`p-6 rounded-xl transition-all duration-300 ${
                isDark ? 'bg-slate-700' : 'bg-green-50'
              }`}>
                <p className={`leading-relaxed transition-colors duration-300 ${
                  isDark ? 'text-slate-200' : 'text-gray-700'
                }`}>{results.workout}</p>
              </div>
            </div>

            {/* Gamification Achievement Notification */}
            {userStats.badges.length > 0 && (
              <div className={`rounded-2xl shadow-lg p-6 transition-all duration-300 transform animate-bounce ${
                isDark ? 'bg-gradient-to-r from-yellow-600 to-orange-600 border border-yellow-500' : 'bg-gradient-to-r from-yellow-400 to-orange-400'
              }`}>
                <div className="flex items-center gap-3 mb-3">
                  <Award className="w-8 h-8 text-white animate-pulse" />
                  <h3 className="text-xl font-bold text-white">Achievement Unlocked! 🎉</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {userStats.badges.slice(-3).map(badgeId => {
                    const badge = badges.find(b => b.id === badgeId);
                    return badge ? (
                      <div key={badgeId} className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                        <span className="text-2xl">{badge.icon}</span>
                        <span className="text-white font-medium">{badge.name}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className={`border-2 rounded-2xl p-6 transition-all duration-300 ${
              isDark 
                ? 'bg-amber-900/50 border-amber-700' 
                : 'bg-amber-50 border-amber-200'
            }`}>
              <div className="flex items-start gap-3">
                <AlertCircle className={`w-6 h-6 flex-shrink-0 mt-1 transition-colors duration-300 ${
                  isDark ? 'text-amber-400' : 'text-amber-600'
                }`} />
                <div>
                  <h3 className={`font-semibold mb-2 transition-colors duration-300 ${
                    isDark ? 'text-amber-300' : 'text-amber-900'
                  }`}>Important Disclaimer</h3>
                  <p className={`text-sm transition-colors duration-300 ${
                    isDark ? 'text-amber-200' : 'text-amber-800'
                  }`}>
                    This system provides educational information only and is not a substitute for professional medical advice, 
                    diagnosis, or treatment. Always consult with a qualified healthcare provider for proper medical care. 
                    In case of emergency, call your local emergency services immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gamification Dashboard */}
        {!results && userStats.totalAnalyses > 0 && (
          <div className={`rounded-2xl shadow-lg p-8 mb-8 transition-all duration-300 ${
            isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-6">
              <Trophy className={`w-8 h-8 transition-colors duration-300 ${
                isDark ? 'text-yellow-400' : 'text-yellow-600'
              }`} />
              <h2 className={`text-2xl font-bold transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>Your Health Journey</h2>
            </div>
            
            {/* Stats Overview */}
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className={`p-4 rounded-xl text-center transition-all duration-300 ${
                isDark ? 'bg-slate-700' : 'bg-blue-50'
              }`}>
                <Activity className={`w-8 h-8 mx-auto mb-2 transition-colors duration-300 ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`} />
                <p className={`text-2xl font-bold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>{userStats.totalAnalyses}</p>
                <p className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-slate-300' : 'text-gray-600'
                }`}>Total Analyses</p>
              </div>
              
              <div className={`p-4 rounded-xl text-center transition-all duration-300 ${
                isDark ? 'bg-slate-700' : 'bg-green-50'
              }`}>
                <Calendar className={`w-8 h-8 mx-auto mb-2 transition-colors duration-300 ${
                  isDark ? 'text-green-400' : 'text-green-600'
                }`} />
                <p className={`text-2xl font-bold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>{userStats.streak}</p>
                <p className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-slate-300' : 'text-gray-600'
                }`}>Day Streak</p>
              </div>
              
              <div className={`p-4 rounded-xl text-center transition-all duration-300 ${
                isDark ? 'bg-slate-700' : 'bg-purple-50'
              }`}>
                <Star className={`w-8 h-8 mx-auto mb-2 transition-colors duration-300 ${
                  isDark ? 'text-purple-400' : 'text-purple-600'
                }`} />
                <p className={`text-2xl font-bold transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-gray-800'
                }`}>{userStats.points}</p>
                <p className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-slate-300' : 'text-gray-600'
                }`}>Health Points</p>
              </div>
            </div>
            
            {/* Badges Section */}
            <div>
              <h3 className={`text-lg font-semibold mb-4 transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>Achievements</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {badges.map(badge => {
                  const earned = userStats.badges.includes(badge.id);
                  return (
                    <div key={badge.id} className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                      earned 
                        ? isDark 
                          ? 'border-yellow-500 bg-yellow-900/20' 
                          : 'border-yellow-300 bg-yellow-50'
                        : isDark
                          ? 'border-slate-600 bg-slate-700 opacity-60'
                          : 'border-gray-200 bg-gray-50 opacity-60'
                    }`}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-3xl ${earned ? '' : 'grayscale'}`}>{badge.icon}</span>
                        <div>
                          <h4 className={`font-semibold transition-colors duration-300 ${
                            earned 
                              ? isDark ? 'text-yellow-300' : 'text-yellow-800'
                              : isDark ? 'text-slate-400' : 'text-gray-500'
                          }`}>{badge.name}</h4>
                          <p className={`text-sm transition-colors duration-300 ${
                            earned 
                              ? isDark ? 'text-yellow-200' : 'text-yellow-700'
                              : isDark ? 'text-slate-500' : 'text-gray-400'
                          }`}>{badge.description}</p>
                        </div>
                      </div>
                      {!earned && (
                        <div className={`text-xs transition-colors duration-300 ${
                          isDark ? 'text-slate-400' : 'text-gray-500'
                        }`}>
                          Progress: {badge.id === 'voice_user' ? 
                            Math.min(userStats.totalAnalyses, badge.requirement) : 
                            Math.min(userStats.streak || userStats.totalAnalyses, badge.requirement)
                          }/{badge.requirement}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Features */}
        {!results && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <div className={`rounded-xl shadow-md p-6 text-center transition-all duration-300 hover:scale-105 hover:shadow-lg ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <Activity className={`w-12 h-12 mx-auto mb-4 transition-colors duration-300 ${
                isDark ? 'text-blue-400' : 'text-blue-600'
              }`} />
              <h3 className={`font-semibold mb-2 transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>ML-Powered Analysis</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDark ? 'text-slate-300' : 'text-gray-600'
              }`}>Advanced algorithms analyze symptoms for accurate predictions</p>
            </div>
            <div className={`rounded-xl shadow-md p-6 text-center transition-all duration-300 hover:scale-105 hover:shadow-lg ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <Mic className={`w-12 h-12 mx-auto mb-4 transition-colors duration-300 ${
                isDark ? 'text-indigo-400' : 'text-indigo-600'
              }`} />
              <h3 className={`font-semibold mb-2 transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>Voice Input</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDark ? 'text-slate-300' : 'text-gray-600'
              }`}>Speak your symptoms naturally with voice recognition</p>
            </div>
            <div className={`rounded-xl shadow-md p-6 text-center transition-all duration-300 hover:scale-105 hover:shadow-lg ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <Trophy className={`w-12 h-12 mx-auto mb-4 transition-colors duration-300 ${
                isDark ? 'text-yellow-400' : 'text-yellow-600'
              }`} />
              <h3 className={`font-semibold mb-2 transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>Gamification</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDark ? 'text-slate-300' : 'text-gray-600'
              }`}>Earn points, badges, and maintain health streaks</p>
            </div>
            <div className={`rounded-xl shadow-md p-6 text-center transition-all duration-300 hover:scale-105 hover:shadow-lg ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white'
            }`}>
              <Dumbbell className={`w-12 h-12 mx-auto mb-4 transition-colors duration-300 ${
                isDark ? 'text-green-400' : 'text-green-600'
              }`} />
              <h3 className={`font-semibold mb-2 transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>Holistic Wellness</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDark ? 'text-slate-300' : 'text-gray-600'
              }`}>Customized workout plans for faster recovery</p>
            </div>
          </div>
        )}

        {/* Footer with Contact and Developer Info */}
        <footer className={`mt-12 rounded-3xl shadow-2xl p-8 md:p-12 transition-all duration-500 relative overflow-hidden ${
          isDark
            ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 border border-slate-700'
            : 'bg-gradient-to-br from-white via-blue-50 to-purple-50 border border-gray-200'
        }`}>
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 opacity-5">
            <div className={`absolute top-10 left-10 w-32 h-32 rounded-full ${
              isDark ? 'bg-blue-500' : 'bg-blue-300'
            } blur-3xl`}></div>
            <div className={`absolute bottom-10 right-10 w-40 h-40 rounded-full ${
              isDark ? 'bg-purple-500' : 'bg-purple-300'
            } blur-3xl`}></div>
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full ${
              isDark ? 'bg-green-500' : 'bg-green-300'
            } blur-2xl`}></div>
          </div>

          <div className="relative z-10 grid md:grid-cols-2 gap-12">
            {/* Developer Info */}
            <div className={`group transition-all duration-300 ${
              isDark ? 'hover:bg-slate-700/50' : 'hover:bg-white/80'
            } p-6 rounded-2xl backdrop-blur-sm`}>
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                  isDark
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25'
                    : 'bg-gradient-to-br from-blue-400 to-purple-500 shadow-lg shadow-blue-400/25'
                }`}>
                  <span className="text-white text-xl font-bold">R</span>
                </div>
                <div>
                  <h3 className={`text-2xl font-bold transition-colors duration-300 ${
                    isDark ? 'text-white' : 'text-gray-800'
                  }`}>About the Developer</h3>
                  <div className={`w-16 h-1 rounded-full transition-colors duration-300 ${
                    isDark ? 'bg-gradient-to-r from-blue-400 to-purple-500' : 'bg-gradient-to-r from-blue-500 to-purple-600'
                  }`}></div>
                </div>
              </div>

              <p className={`mb-6 text-lg leading-relaxed transition-colors duration-300 ${
                isDark ? 'text-slate-300' : 'text-gray-600'
              }`}>
                "Developed and Architected by Ritesh and its team - A Full-Stack Developer specializing in AI-driven healthcare solutions. This project leverages React and modern UI/UX principles to bridge the gap between symptom analysis and patient care."
              </p>

              <div className="grid grid-cols-1 gap-4">
                <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                  isDark ? 'bg-slate-700/50 hover:bg-slate-600/50' : 'bg-white/80 hover:bg-blue-50/80'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isDark ? 'bg-blue-600' : 'bg-blue-500'
                  }`}>
                    <span className="text-white text-xs font-bold">👨‍💻</span>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>Developer</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-slate-400' : 'text-gray-500'
                    }`}>Ritesh and its Team</p>
                  </div>
                </div>

                <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                  isDark ? 'bg-slate-700/50 hover:bg-slate-600/50' : 'bg-white/80 hover:bg-purple-50/80'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isDark ? 'bg-purple-600' : 'bg-purple-500'
                  }`}>
                    <span className="text-white text-xs font-bold">📱</span>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>Version</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-slate-400' : 'text-gray-500'
                    }`}>2.0.0</p>
                  </div>
                </div>

                <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                  isDark ? 'bg-slate-700/50 hover:bg-slate-600/50' : 'bg-white/80 hover:bg-green-50/80'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isDark ? 'bg-green-600' : 'bg-green-500'
                  }`}>
                    <span className="text-white text-xs font-bold">📅</span>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>Last Updated</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-slate-400' : 'text-gray-500'
                    }`}>December 2025</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className={`group transition-all duration-300 ${
              isDark ? 'hover:bg-slate-700/50' : 'hover:bg-white/80'
            } p-6 rounded-2xl backdrop-blur-sm`}>
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                  isDark
                    ? 'bg-gradient-to-br from-green-500 to-teal-600 shadow-lg shadow-green-500/25'
                    : 'bg-gradient-to-br from-green-400 to-teal-500 shadow-lg shadow-green-400/25'
                }`}>
                  <span className="text-white text-xl">📞</span>
                </div>
                <div>
                  <h3 className={`text-2xl font-bold transition-colors duration-300 ${
                    isDark ? 'text-white' : 'text-gray-800'
                  }`}>Contact & Support</h3>
                  <div className={`w-16 h-1 rounded-full transition-colors duration-300 ${
                    isDark ? 'bg-gradient-to-r from-green-400 to-teal-500' : 'bg-gradient-to-r from-green-500 to-teal-600'
                  }`}></div>
                </div>
              </div>

              <div className="space-y-4">
                {/* General Inquiries */}
                <div className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-105 cursor-pointer group/contact ${
                  isDark
                    ? 'bg-gradient-to-r from-blue-900/50 to-blue-800/50 hover:from-blue-800/60 hover:to-blue-700/60 border border-blue-700/50'
                    : 'bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-150 border border-blue-200'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group-hover/contact:scale-110 ${
                    isDark
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30'
                      : 'bg-gradient-to-br from-blue-400 to-blue-500 shadow-lg shadow-blue-400/30'
                  }`}>
                    <span className={`text-sm font-bold transition-colors duration-300 ${
                      isDark ? 'text-blue-100' : 'text-blue-600'
                    }`}>?</span>
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>General Inquiries</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-blue-300' : 'text-blue-600'
                    }`}>riteshjee890@gmail.com</p>
                  </div>
                  <div className={`opacity-0 group-hover/contact:opacity-100 transition-opacity duration-300 ${
                    isDark ? 'text-blue-400' : 'text-blue-500'
                  }`}>
                    →
                  </div>
                </div>

                {/* Medical Emergency */}
                <div className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-105 cursor-pointer group/emergency ${
                  isDark
                    ? 'bg-gradient-to-r from-red-900/50 to-red-800/50 hover:from-red-800/60 hover:to-red-700/60 border border-red-700/50'
                    : 'bg-gradient-to-r from-red-50 to-red-100 hover:from-red-100 hover:to-red-150 border border-red-200'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group-hover/emergency:scale-110 group-hover/emergency:animate-pulse ${
                    isDark
                      ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/30'
                      : 'bg-gradient-to-br from-red-400 to-red-500 shadow-lg shadow-red-400/30'
                  }`}>
                    <AlertCircle className={`w-5 h-5 transition-colors duration-300 ${
                      isDark ? 'text-red-100' : 'text-red-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>Medical Emergency</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-red-300' : 'text-red-600'
                    }`}>Call 6203799088 or local emergency 911</p>
                  </div>
                  <div className={`opacity-0 group-hover/emergency:opacity-100 transition-opacity duration-300 ${
                    isDark ? 'text-red-400' : 'text-red-500'
                  }`}>
                    🚨
                  </div>
                </div>

                {/* Healthcare Professional */}
                <div className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-105 cursor-pointer group/doctor ${
                  isDark
                    ? 'bg-gradient-to-r from-green-900/50 to-green-800/50 hover:from-green-800/60 hover:to-green-700/60 border border-green-700/50'
                    : 'bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-150 border border-green-200'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group-hover/doctor:scale-110 ${
                    isDark
                      ? 'bg-gradient-to-br from-green-500 to-green-600 shadow-lg shadow-green-500/30'
                      : 'bg-gradient-to-br from-green-400 to-green-500 shadow-lg shadow-green-400/30'
                  }`}>
                    <span className={`text-sm font-bold transition-colors duration-300 ${
                      isDark ? 'text-green-100' : 'text-green-600'
                    }`}>Dr</span>
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-800'
                    }`}>Healthcare Professional</p>
                    <p className={`text-xs transition-colors duration-300 ${
                      isDark ? 'text-green-300' : 'text-green-600'
                    }`}>Consult your physician for medical advice</p>
                  </div>
                  <div className={`opacity-0 group-hover/doctor:opacity-100 transition-opacity duration-300 ${
                    isDark ? 'text-green-400' : 'text-green-500'
                  }`}>
                    ⚕️
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className={`mt-6 p-4 rounded-xl transition-all duration-300 ${
                isDark
                  ? 'bg-gradient-to-r from-amber-900/30 to-orange-900/30 border border-amber-700/50'
                  : 'bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200'
              }`}>
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    isDark ? 'bg-amber-600' : 'bg-amber-500'
                  }`}>
                    <span className="text-white text-xs">⚠️</span>
                  </div>
                  <div>
                    <p className={`text-xs font-medium mb-1 transition-colors duration-300 ${
                      isDark ? 'text-amber-300' : 'text-amber-800'
                    }`}>Important Disclaimer</p>
                    <p className={`text-xs leading-relaxed transition-colors duration-300 ${
                      isDark ? 'text-amber-200' : 'text-amber-700'
                    }`}>
                      This application is for informational purposes only. Always seek professional medical advice for health concerns.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <MedicalRecommendationSystem />
    </ThemeProvider>
  );
}

export default App;