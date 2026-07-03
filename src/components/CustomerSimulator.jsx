import React, { useState, useEffect, useRef } from 'react';
import { 
  Utensils, ShoppingBag, Coffee, Car, 
  Mic, Square, Wifi, Battery, Check, RotateCcw, 
  ArrowRight, ShieldAlert, Sparkles, Volume2 
} from 'lucide-react';
import './CustomerSimulator.css';

const CONTEXTS = {
  restaurant: {
    id: 'restaurant',
    name: 'Zomato',
    icon: Utensils,
    color: '#E23744',
    bgLight: 'rgba(226, 55, 68, 0.1)',
    logoText: 'zomato',
    prompt: 'How was the food and delivery?',
    positiveTags: ['Delicious Food', 'Secure Packaging', 'Super Fast', 'Polite Rider', 'Good Portions'],
    negativeTags: ['Cold/Stale Food', 'Spilled Packaging', 'Late Delivery', 'Missing Items', 'Wrong Order Detail'],
    voiceMocks: {
      excellent: "The biryani was piping hot and absolutely delicious! The rider arrived 10 minutes early and was extremely polite. Excellent packaging.",
      bad: "Extremely disappointed. The packaging was crushed and the curry spilled all over the box. The food was cold and arrived 40 minutes late."
    }
  },
  grocery: {
    id: 'grocery',
    name: 'Zepto',
    icon: ShoppingBag,
    color: '#702283',
    bgLight: 'rgba(112, 34, 131, 0.1)',
    logoText: 'zepto',
    prompt: 'How was your grocery delivery?',
    positiveTags: ['Fresh Produce', 'Neat Packaging', 'Delivered in 10m', 'All Items Found', 'Great Quality'],
    negativeTags: ['Rotten Produce', 'Damaged Packaging', 'Very Late Delivery', 'Missing Item', 'Wrong substitution'],
    voiceMocks: {
      excellent: "Amazing delivery, got my fresh vegetables in just 8 minutes! Everything is in perfect condition, super fresh.",
      bad: "The bananas were completely bruised and rotten, and one carton of milk was leaking and soaked the bag. Plus it took 25 minutes instead of 10."
    }
  },
  cafe: {
    id: 'cafe',
    name: 'Starbucks',
    icon: Coffee,
    color: '#00704A',
    bgLight: 'rgba(0, 112, 74, 0.1)',
    logoText: 'STARBUCKS',
    prompt: 'How was your brew & service?',
    positiveTags: ['Piping Hot', 'No Spills', 'Perfect Sweetness', 'Quick Brew', 'Friendly Barista'],
    negativeTags: ['Luke Warm/Cold', 'Lid Leaked', 'Too Sweet/Bitter', 'Took Too Long', 'Wrong Milk Choice'],
    voiceMocks: {
      excellent: "My iced macchiato was absolutely perfect. The sweetness level is just right, and the barista drew a smiley face. Lovely!",
      bad: "The cappuccino was completely cold and half of it spilled in the bag because the lid wasn't secured. They also gave me whole milk instead of oat milk."
    }
  },
  ride: {
    id: 'ride',
    name: 'Uber',
    icon: Car,
    color: '#000000',
    bgLight: 'rgba(255, 255, 255, 0.1)',
    logoText: 'Uber',
    prompt: 'How was your ride?',
    positiveTags: ['Clean Vehicle', 'Safe Driving', 'Polite Driver', 'Optimal Route', 'Perfect AC'],
    negativeTags: ['Dirty Cab', 'Reckless Driving', 'Rude Behavior', 'Long Detour', 'AC Not Working'],
    voiceMocks: {
      excellent: "The ride was incredibly smooth and comfortable. The cab was super clean, smelled fresh, and the driver took the fastest route.",
      bad: "The driver was playing extremely loud music and refused to turn down the volume. He was also driving very aggressively and tailgating other cars. AC was broken too."
    }
  }
};

const RATINGS = [
  { value: 5, emoji: '😁', text: 'Excellent', color: 'var(--rating-5)' },
  { value: 4, emoji: '🙂', text: 'Good', color: 'var(--rating-4)' },
  { value: 3, emoji: '😐', text: 'Okay', color: 'var(--rating-3)' },
  { value: 2, emoji: '☹️', text: 'Bad', color: 'var(--rating-2)' },
  { value: 1, emoji: '😡', text: 'Terrible', color: 'var(--rating-1)' }
];

export default function CustomerSimulator({ onFeedbackSubmit }) {
  const [activeContext, setActiveContext] = useState('restaurant');
  const [rating, setRating] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customComment, setCustomComment] = useState('');
  
  // Voice simulation state
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [useSpeechReal, setUseSpeechReal] = useState(false);

  // Success screen state
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [simulatedTime, setSimulatedTime] = useState('19:38');

  const contextData = CONTEXTS[activeContext];
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  // Set up real time inside simulator and check speech recognition
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      minutes = minutes < 10 ? '0' + minutes : minutes;
      setSimulatedTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    // Check Speech Recognition API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCustomComment((prev) => prev ? `${prev} ${transcript}` : transcript);
        stopRecordingState();
      };

      rec.onerror = (e) => {
        console.error("Speech recognition error:", e);
        // Fallback to mock text on error
        injectMockSpeech();
        stopRecordingState();
      };

      rec.onend = () => {
        stopRecordingState();
      };

      recognitionRef.current = rec;
    }

    return () => {
      clearInterval(interval);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeContext]);

  const stopRecordingState = () => {
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleContextChange = (ctxKey) => {
    setActiveContext(ctxKey);
    resetForm();
  };

  const handleRatingSelect = (val) => {
    setRating(val);
    setSelectedTags([]);
    setCustomComment('');
    
    // Quick auto-submit logic if "Excellent" is chosen to show the "frictionless" speed:
    // Actually, in the dashboard/survey comparison, we show that 1-tap is enough!
    // But we let them add tags if they want. If rating is 5, we can show them tags but let them submit instantly.
  };

  const handleTagToggle = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const startVoiceRecording = () => {
    if (isRecording) {
      // Stop recording
      if (recognitionRef.current && useSpeechReal) {
        recognitionRef.current.stop();
      } else {
        injectMockSpeech();
        stopRecordingState();
      }
      return;
    }

    setIsRecording(true);
    setRecordingSeconds(0);
    
    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    // Decide whether to use real Speech API or mock
    if (voiceSupported && recognitionRef.current) {
      try {
        setUseSpeechReal(true);
        recognitionRef.current.start();
      } catch (err) {
        console.warn("Speech recognition failed to start, falling back to mock", err);
        setUseSpeechReal(false);
      }
    } else {
      setUseSpeechReal(false);
    }
  };

  const injectMockSpeech = () => {
    const isPositive = rating >= 4;
    const key = isPositive ? 'excellent' : 'bad';
    const mockText = contextData.voiceMocks[key] || "Everything went perfectly fine, thank you!";
    
    // Type out effect or just paste
    setCustomComment(mockText);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) return;

    const feedbackObj = {
      id: 'f-' + Math.random().toString(36).substr(2, 9),
      rating: rating,
      tags: selectedTags,
      comment: customComment,
      context: activeContext,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sentiment: rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative'
    };

    onFeedbackSubmit(feedbackObj);
    setIsSubmitted(true);
  };

  const resetForm = () => {
    setRating(null);
    setSelectedTags([]);
    setCustomComment('');
    setIsSubmitted(false);
    stopRecordingState();
  };

  return (
    <div className="simulator-wrapper">
      {/* Top Toggle for Customer Brand Simulator */}
      <div className="brand-selector">
        {Object.entries(CONTEXTS).map(([key, item]) => {
          const Icon = item.icon;
          const isActive = activeContext === key;
          return (
            <button
              key={key}
              className={`brand-tab ${isActive ? 'active' : ''}`}
              onClick={() => handleContextChange(key)}
              style={{ '--brand-color': item.color }}
            >
              <Icon size={16} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* High-fidelity Phone Frame */}
      <div className="phone-bezel">
        <div className="phone-screen">
          {/* Phone Top Notch / Dynamic Island */}
          <div className="phone-notch">
            <div className="notch-camera"></div>
            {isRecording && (
              <div className="notch-island-pulse">
                <span className="live-dot"></span>
                <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>REC</span>
              </div>
            )}
          </div>
          
          {/* Phone Status Bar */}
          <div className="phone-status-bar">
            <span className="time">{simulatedTime}</span>
            <div className="status-icons">
              <span className="carrier">5G</span>
              <Wifi size={13} className="status-icon" />
              <Battery size={15} className="status-icon" />
            </div>
          </div>

          {/* App Header (Zomato, Uber, etc.) */}
          <div className="phone-app-header" style={{ borderBottomColor: contextData.color }}>
            <div className="app-logo" style={{ color: contextData.color }}>
              <span className="app-logo-icon"><contextData.icon size={18} /></span>
              <span className="app-logo-text">{contextData.logoText}</span>
            </div>
            <div className="order-status-badge">Delivered</div>
          </div>

          {/* App Content */}
          <div className="phone-content">
            {!isSubmitted ? (
              <div className="feedback-flow">
                
                {/* Step 1: Smiley Rating Prompt */}
                <div className="flow-step feedback-prompt-card">
                  <span className="delivery-anim">📦</span>
                  <h3>How was your order?</h3>
                  <p className="subtext">{contextData.prompt}</p>

                  <div className="emoji-rating-grid">
                    {RATINGS.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        className={`emoji-btn ${rating === r.value ? 'selected' : ''}`}
                        onClick={() => handleRatingSelect(r.value)}
                        style={{ 
                          '--rating-color': r.color,
                          '--rating-hover-bg': `${r.color}15`
                        }}
                        title={r.text}
                      >
                        <span className="emoji-char">{r.emoji}</span>
                        <span className="emoji-text">{r.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Adaptive Follow-up Questions (Only visible if rating is set) */}
                {rating && (
                  <form onSubmit={handleSubmit} className="adaptive-followup animate-scale">
                    {/* Dynamic Question Header */}
                    <div className="followup-header">
                      {rating >= 4 ? (
                        <div className="prompt-header text-success">
                          <Sparkles size={16} />
                          <span>What went exceptionally well?</span>
                        </div>
                      ) : (
                        <div className="prompt-header text-danger">
                          <ShieldAlert size={16} />
                          <span>What went wrong?</span>
                        </div>
                      )}
                    </div>

                    {/* Tag Checklist */}
                    <div className="tag-checklist">
                      {(rating >= 4 ? contextData.positiveTags : contextData.negativeTags).map((tag) => {
                        const isChecked = selectedTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            className={`tag-checkbox-btn ${isChecked ? 'active' : ''}`}
                            onClick={() => handleTagToggle(tag)}
                            style={{ 
                              '--btn-active-color': contextData.color,
                              '--btn-active-bg': contextData.bgLight
                            }}
                          >
                            {isChecked && <Check size={14} className="check-icon" />}
                            <span>{tag}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Speech / Text Feedback Area */}
                    <div className="text-feedback-section">
                      <div className="section-header">
                        <label>Additional details (Optional)</label>
                        <span className="ai-assist-tag">
                          <Sparkles size={10} /> AI Transcribe
                        </span>
                      </div>

                      <div className="textarea-container">
                        <textarea
                          placeholder={isRecording ? "Listening to your voice..." : "Tell us what happened or use voice..."}
                          value={customComment}
                          onChange={(e) => setCustomComment(e.target.value)}
                          rows={3}
                          disabled={isRecording}
                        />
                        
                        {/* Audio Waveform animation overlay when recording */}
                        {isRecording && (
                          <div className="voice-recording-overlay">
                            <div className="waveform">
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                              <span className="wave-bar"></span>
                            </div>
                            <span className="timer-text">
                              0:{(recordingSeconds < 10 ? '0' : '') + recordingSeconds}
                            </span>
                            <span className="listening-label">
                              {useSpeechReal ? 'Speak now...' : 'Generating mock feedback...'}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Voice Mic Toggle Button */}
                      <button
                        type="button"
                        className={`voice-mic-btn ${isRecording ? 'recording' : ''}`}
                        onClick={startVoiceRecording}
                        style={{ '--brand-color': contextData.color }}
                      >
                        {isRecording ? (
                          <>
                            <Square size={16} fill="white" />
                            <span>Stop Recording</span>
                          </>
                        ) : (
                          <>
                            <Mic size={16} />
                            <span>{voiceSupported ? 'Tap to Speak Review' : 'Simulate Voice Review'}</span>
                          </>
                        )}
                      </button>
                      
                      {!voiceSupported && !isRecording && (
                        <p className="mic-notice">
                          *Microphone API not supported in this browser, using auto-generated mock speech.
                        </p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="phone-submit-btn"
                      style={{ backgroundColor: contextData.color }}
                    >
                      <span>Submit Feedback</span>
                      <ArrowRight size={16} />
                    </button>
                  </form>
                )}

              </div>
            ) : (
              /* Success / Delight State */
              <div className="success-state">
                <div className="success-badge-container">
                  <div className="success-ring" style={{ borderColor: contextData.color }}></div>
                  <div className="success-circle" style={{ backgroundColor: contextData.color }}>
                    <Check size={40} className="draw-checkmark" strokeWidth={3} />
                  </div>
                </div>

                <h2>Thank You!</h2>
                <p>Your one-tap feedback helps us improve instantly.</p>

                <div className="frictionless-stat">
                  <span className="stat-label">Effort spent:</span>
                  <span className="stat-value" style={{ color: contextData.color }}>~2.8 seconds</span>
                </div>

                <button 
                  type="button" 
                  className="reset-btn"
                  onClick={resetForm}
                >
                  <RotateCcw size={14} />
                  <span>Test Again</span>
                </button>
              </div>
            )}
          </div>
          
          {/* Phone Bottom Home Bar */}
          <div className="phone-home-indicator"></div>
        </div>
      </div>
    </div>
  );
}
