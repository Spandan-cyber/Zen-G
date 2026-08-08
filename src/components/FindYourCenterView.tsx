import React, { useState, useEffect, useRef } from 'react';
import { UserPreferences, VoiceMessage } from '../types';
import { useSpatialTilt } from '../hooks/useSpatialTilt';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  MicOff, 
  Send, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Wind, 
  Heart, 
  CheckCircle,
  Loader2,
  Clock,
  MessageSquare
} from 'lucide-react';

interface FindYourCenterViewProps {
  userPrefs: UserPreferences;
  onUpdateMood: (mood: string) => void;
  onIncrementStreak: () => void;
}

export const FindYourCenterView: React.FC<FindYourCenterViewProps> = ({
  userPrefs,
  onUpdateMood,
  onIncrementStreak,
}) => {
  const leftSpatial = useSpatialTilt({ maxRotation: 5, perspective: 1200 });
  const rightSpatial = useSpatialTilt({ maxRotation: 5, perspective: 1200 });
  // Breathing state
  const [technique, setTechnique] = useState<'box' | '478' | 'calm'>('box');
  const [isBreathing, setIsBreathing] = useState<boolean>(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [timerSeconds, setTimerSeconds] = useState<number>(180); // 3 mins default
  const [activeSessionTime, setActiveSessionTime] = useState<number>(0);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);
  const [aiAffirmation, setAiAffirmation] = useState<string>('');

  // Voice AI Companion state
  const [voiceMessages, setVoiceMessages] = useState<VoiceMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: `Hello. I am Serenity, your companion. Notice how your body rests right now. What is on your mind today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [userInputText, setUserInputText] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState<boolean>(false);
  const [voiceTone, setVoiceTone] = useState<'Gentle & Reassuring' | 'Deep Grounding' | 'Uplifting' | 'Breath Guide'>('Gentle & Reassuring');
  const [voiceName, setVoiceName] = useState<'Zephyr' | 'Kore' | 'Puck' | 'Fenrir' | 'Charon'>('Zephyr');
  const [useGeminiTts, setUseGeminiTts] = useState<boolean>(true);
  const [autoListen, setAutoListen] = useState<boolean>(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Audio Context & Recorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const recognitionRef = useRef<any>(null);

  // Audio Synth for Breathing Chime
  const playChime = (freq = 440) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.8);
    } catch (e) {
      // Ignore audio policy blocks
    }
  };

  // Breathing Phase Loop Configuration
  const timingConfigs = {
    box: { inhale: 4, hold1: 4, exhale: 4, hold2: 4, name: 'Box Breathing (4-4-4-4)' },
    '478': { inhale: 4, hold1: 7, exhale: 8, hold2: 0, name: '4-7-8 Deep Relaxation' },
    calm: { inhale: 5, hold1: 2, exhale: 6, hold2: 0, name: 'Coherent Calming (5-2-6)' },
  };

  useEffect(() => {
    let interval: any = null;
    if (isBreathing && timerSeconds > 0) {
      interval = setInterval(() => {
        setActiveSessionTime((prev) => prev + 1);
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsBreathing(false);
            setSessionCompleted(true);
            onIncrementStreak();
            fetchBreathingAffirmation();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBreathing, timerSeconds]);

  // Handle phase switching cycle during breathing
  useEffect(() => {
    if (!isBreathing) return;
    const cfg = timingConfigs[technique];
    let currentPhase: 'Inhale' | 'Hold' | 'Exhale' | 'Rest' = 'Inhale';
    let elapsed = activeSessionTime;

    const totalCycle = cfg.inhale + cfg.hold1 + cfg.exhale + cfg.hold2;
    const cycleTime = elapsed % totalCycle;

    if (cycleTime < cfg.inhale) {
      currentPhase = 'Inhale';
    } else if (cycleTime < cfg.inhale + cfg.hold1) {
      currentPhase = 'Hold';
    } else if (cycleTime < cfg.inhale + cfg.hold1 + cfg.exhale) {
      currentPhase = 'Exhale';
    } else {
      currentPhase = 'Rest';
    }

    if (currentPhase !== phase) {
      setPhase(currentPhase);
      if (currentPhase === 'Inhale') playChime(523.25); // C5
      if (currentPhase === 'Exhale') playChime(392.00); // G4
    }
  }, [activeSessionTime, isBreathing, technique, phase]);

  const fetchBreathingAffirmation = async () => {
    try {
      const res = await fetch('/api/gemini/breathing-coaching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: userPrefs.currentMood,
          duration: `${Math.round((180 - timerSeconds) / 60)} minutes`,
        }),
      });
      const data = await res.json();
      if (data.affirmation) setAiAffirmation(data.affirmation);
    } catch (err) {
      setAiAffirmation('Your mind is calm, clear, and grounded in this present moment.');
    }
  };

  // Client-side intelligent empathetic conversational generator for dynamic responses
  const getClientEmpatheticResponse = (
    text: string,
    mood?: string,
    tone?: string,
    goals?: string[],
    history?: VoiceMessage[]
  ): string => {
    const raw = (text || '').toLowerCase().trim();
    const historyCount = (history || []).length;

    // Detect non-mental-health topics (math, coding, general trivia, sports, weather, etc.)
    const isMath = /\b(\d+\s*[\+\-\*\/\^=x]\s*\d+|derivative|integral|algebra|trigonometry|matrix|calculate\s+\d+)\b/.test(raw);
    const techTerms = ['write code', 'python code', 'javascript', 'typescript', 'java code', 'c++', 'html tag', 'css flexbox', 'react hook', 'sql query', 'quicksort', 'binary search', 'api endpoint', 'docker', 'kubernetes', 'debug this', 'write a function', 'write a program'];
    const isTech = techTerms.some(term => raw.includes(term));
    const triviaTerms = ['capital of', 'president of', 'prime minister', 'who won', 'cricket score', 'football score', 'recipe for', 'how to cook', 'weather in', 'stock price', 'bitcoin', 'crypto', 'speed of light', 'population of', 'translate this'];
    const isTrivia = triviaTerms.some(term => raw.includes(term));

    if (isMath || isTech || isTrivia) {
      const boundaryResponses = [
        `I am Serenity, your companion dedicated exclusively to your mental, emotional, and inner well-being. While I don't answer general facts, technical tasks, or trivia, I am always here to listen whenever you'd like to share what you're feeling. How is your mind and heart doing today?`,
        `My purpose here in Zen-G is solely to support your emotional health, mindfulness, and peace of mind. I don't handle general questions or technical requests, but I would love to support you with any thoughts or feelings you are carrying right now.`,
        `As your mindfulness companion, I focus entirely on your inner emotional sanctuary. For technical or general topics, other tools can help, but if there is any stress, worry, or emotion you would like to unburden, I am here with you.`
      ];
      return boundaryResponses[historyCount % boundaryResponses.length];
    }

    // Detect specific intents and emotions
    const isQuestion = raw.includes('?') || raw.startsWith('how') || raw.startsWith('why') || raw.startsWith('what') || raw.startsWith('can you') || raw.startsWith('tell me');
    const isWork = raw.includes('work') || raw.includes('job') || raw.includes('boss') || raw.includes('deadline') || raw.includes('study') || raw.includes('exam') || raw.includes('career') || raw.includes('project');
    const isSleep = raw.includes('sleep') || raw.includes('tired') || raw.includes('insomnia') || raw.includes('awake') || raw.includes('night') || raw.includes('bed') || raw.includes('exhaust');
    const isAnxiety = raw.includes('anxious') || raw.includes('anxiety') || raw.includes('panic') || raw.includes('fear') || raw.includes('worry') || raw.includes('nervous') || raw.includes('overthink') || raw.includes('racing');
    const isOverwhelm = raw.includes('overwhelm') || raw.includes('too much') || raw.includes('burnout') || raw.includes('stress') || raw.includes('heavy') || raw.includes('pressure');
    const isRelationship = raw.includes('friend') || raw.includes('partner') || raw.includes('family') || raw.includes('parent') || raw.includes('lonely') || raw.includes('alone') || raw.includes('argument') || raw.includes('love');
    const isPhysical = raw.includes('headache') || raw.includes('chest') || raw.includes('stomach') || raw.includes('tense') || raw.includes('pain') || raw.includes('muscle') || raw.includes('tight') || raw.includes('heart');
    const isGratitude = raw.includes('happy') || raw.includes('grateful') || raw.includes('good') || raw.includes('thank') || raw.includes('better') || raw.includes('peace') || raw.includes('calm') || raw.includes('joy');
    const isSelfDoubt = raw.includes('fail') || raw.includes('not good enough') || raw.includes('imposter') || raw.includes('mistake') || raw.includes('guilt') || raw.includes('worthless');

    if (isWork) {
      const options = [
        `Work demands often blur the line between what you do and who you are. When deadlines press in, ask yourself what truly needs attention in the next fifteen minutes. You are allowed to take this pause right now.`,
        `I hear the heavy weight of work pressures in what you shared. Remember that your productivity does not determine your human worth. What is one small demand you can set down until tomorrow?`,
        `When tasks pile up, single-tasking is your most powerful boundary. Give your mind credit for all it has managed today, and let this moment belong entirely to your recovery.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isSleep) {
      const options = [
        `When your mind refuses to settle at night, it is often trying to resolve things that only daylight can fix. Place a hand over your chest, feel its steady cadence, and give yourself permission to unhook from tonight's puzzle.`,
        `Rest is not an all-or-nothing achievement; even resting quietly with relaxed shoulders nourishes your body. Let the quiet darkness hold you without expecting yourself to perform.`,
        `Try visualizing placing every pending thought into a small wooden box outside your door. It will all keep until morning, but this quiet space belongs solely to your peace.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isAnxiety || isOverwhelm) {
      const options = [
        `Anxiety often pulls us into a future that hasn't arrived yet. Look around you and notice three tangible objects in your room; their stillness is proof that in this exact second, you are safe.`,
        `When overwhelm strikes, your nervous system is simply trying to protect you. Thank your mind for looking out for you, and gently remind it that you only need to navigate one single moment at a time.`,
        `Your feelings are completely valid, and having an anxious wave does not mean you are losing ground. Place both feet flat on the floor, feel the solid earth supporting you, and allow the urgency to soften.`,
        `It feels like a storm inside right now, but storms always pass when given space. You don't have to figure everything out today; just staying right here with your natural rhythm is more than enough.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isRelationship) {
      const options = [
        `Navigating our connections with others brings some of life's deepest joys and deepest friction. Remember that you can only control your own tenderness and boundaries, not how others respond.`,
        `Feeling disconnected or misunderstood leaves a tender ache. Give yourself the same patience and gentle listening you would offer a dearest friend right now.`,
        `Human connections naturally move in waves of closeness and distance. How can you extend a little warmth to yourself in this present moment?`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isPhysical) {
      const options = [
        `Our bodies often store the emotional tension that our thoughts haven't had time to process. Notice where you might be bracing—your jaw, brow, or shoulders—and invite those muscles to unclench.`,
        `Physical tightness is a gentle signal from your body asking for kindness. Rest your hands open in your lap and feel the tension melting downward into the ground.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isSelfDoubt) {
      const options = [
        `That harsh inner critic can be so loud, but its volume does not make its words true. You are allowed to be a work in progress and still be completely worthy of peace and respect.`,
        `Mistakes and uncertainty are the natural soil where wisdom grows, not proof of failure. What would you say to someone you cherish who was facing this same doubt?`,
        `You do not need to be flawless to deserve rest and calm. Give yourself permission to be beautifully human today.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isGratitude) {
      const options = [
        `What a wonderful feeling to savor. When peace or gratitude arrives, pause for just three seconds to anchor how good it feels in your body so your memory holds onto it.`,
        `I am glad to share in this uplifting moment with you. Cultivating appreciation for the simple things turns ordinary moments into quiet sanctuaries. What made you notice this feeling today?`,
        `Let this warmth fill your awareness. Carrying this calm forward will ripple into everything you do next.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (isQuestion) {
      const options = [
        `That is an important question to explore. Often clarity unfolds not from analyzing harder, but from creating quiet space where your intuition can speak without rush. What does your heart lean toward when things get quiet?`,
        `When we seek direction, slowing down our tempo is usually the most fruitful first step. If you look at this through the lens of compassion rather than pressure, what becomes clearer?`,
        `I hear you seeking a way forward. Start by simplifying: what is the smallest, kindest choice you can make for yourself in the next hour?`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (tone === 'Deep Grounding') {
      const options = [
        `Feel the steady pull of gravity holding you securely right where you sit. The world outside may be rushing, but here you are rooted, present, and undisturbed.`,
        `Notice the contact points between your body and the surface beneath you. Let that solid foundation remind you that you are anchored and supported through whatever today brings.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (tone === 'Uplifting') {
      const options = [
        `There is a quiet resilience within you that has carried you through every difficult day before this one. Trust that strength, even if you feel weary right now.`,
        `Every gentle moment you give yourself creates space for new energy and clarity to bloom. You are taking meaningful care of your mind today.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    if (tone === 'Breath Guide') {
      const options = [
        `Let your breath move like ocean tides—effortless, rhythmic, and natural. With each exhale, imagine releasing whatever thoughts no longer serve you.`,
        `Observe the cool sensation of air entering and the warmth as it leaves. With every mindful cycle, your heart naturally finds its calm cadence.`
      ];
      return options[Math.floor(Math.random() * options.length)];
    }

    // Varied, thoughtful conversational responses
    const generalOptions = [
      `I hear you clearly, and I am glad you shared that with me. It takes real self-awareness to pause and listen to your inner world. How does it feel to put that into words?`,
      `Thank you for sharing what is on your mind. Sometimes simply naming our experience takes away its sharp edges. What would feel most comforting for you right now?`,
      `I am listening with an open heart. Whatever you are moving through today, you don't have to rush through it alone. Take all the space you need here in our sanctuary.`,
      `Your thoughts and feelings deserve this quiet space to be heard without judgment. Allow yourself to rest in this pause for just a little longer.`,
      `It is so easy to overlook how much energy daily life demands from us. Acknowledging where you are right now is the first step toward genuine balance.`
    ];

    return generalOptions[(historyCount + Math.floor(Math.random() * generalOptions.length)) % generalOptions.length];
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [voiceMessages, isAiThinking]);

  // Voice AI companion interaction
  const handleSendMessage = async (textToSend?: string) => {
    const msgText = textToSend || userInputText.trim();
    if (!msgText) return;

    const userMsg: VoiceMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setVoiceMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setUserInputText('');
    setIsAiThinking(true);

    try {
      const res = await fetch('/api/gemini/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: msgText,
          history: voiceMessages.map((m) => ({ role: m.sender === 'ai' ? 'model' : 'user', sender: m.sender, content: m.text, text: m.text })),
          userGoals: userPrefs.goals,
          mood: userPrefs.currentMood,
          tone: voiceTone,
        }),
      });
      const data = await res.json();
      const aiReply = data.text && data.text.trim().length > 0 && !data.error
        ? data.text.trim()
        : getClientEmpatheticResponse(msgText, userPrefs.currentMood, voiceTone, userPrefs.goals, voiceMessages);

      const aiMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setVoiceMessages((prev) => [...prev, aiMsg]);
      speakText(aiReply);
    } catch (err) {
      const aiReply = getClientEmpatheticResponse(msgText, userPrefs.currentMood, voiceTone, userPrefs.goals, voiceMessages);
      const fallbackMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setVoiceMessages((prev) => [...prev, fallbackMsg]);
      speakText(aiReply);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Play PCM audio from Gemini TTS
  const playGeminiTtsAudio = async (base64Pcm: string) => {
    try {
      setIsTtsSpeaking(true);
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const binaryStr = atob(base64Pcm);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }

      const sampleRate = 24000;
      const numSamples = Math.floor(len / 2);
      const float32Samples = new Float32Array(numSamples);
      const dataView = new DataView(bytes.buffer);

      for (let i = 0; i < numSamples; i++) {
        const int16 = dataView.getInt16(i * 2, true);
        float32Samples[i] = int16 / 32768.0;
      }

      const ctx = new AudioCtx({ sampleRate });
      const buffer = ctx.createBuffer(1, numSamples, sampleRate);
      buffer.getChannelData(0).set(float32Samples);

      if (activeAudioSourceRef.current) {
        try { activeAudioSourceRef.current.stop(); } catch (e) {}
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      activeAudioSourceRef.current = source;

      source.onended = () => {
        setIsTtsSpeaking(false);
        if (autoListen) {
          setTimeout(() => {
            toggleSpeechRecognition();
          }, 800);
        }
      };

      source.start();
    } catch (err) {
      setIsTtsSpeaking(false);
    }
  };

  // Text-to-speech helper with Gemini TTS support
  const speakText = async (text: string) => {
    if (useGeminiTts) {
      try {
        setIsTtsSpeaking(true);
        const res = await fetch('/api/gemini/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voiceName }),
        });
        const data = await res.json();
        if (data.audioData) {
          await playGeminiTtsAudio(data.audioData);
          return;
        }
      } catch (e) {
        // Fallback to browser SpeechSynthesis
      }
    }

    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsTtsSpeaking(true);
    utterance.onend = () => {
      setIsTtsSpeaking(false);
      if (autoListen) {
        setTimeout(() => {
          toggleSpeechRecognition();
        }, 800);
      }
    };
    utterance.onerror = () => setIsTtsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // Web Speech API Voice Recognition
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      startAudioRecording();
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      if (interim) {
        setUserInputText(interim);
      }
      if (final) {
        setUserInputText(final);
        handleSendMessage(final);
      }
    };

    recognition.start();
  };

  // Direct Audio Recording via MediaRecorder + Gemini Multimodal
  const startAudioRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateVolume = () => {
          if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
          setAudioLevel(Math.min(100, Math.round((sum / dataArray.length) * 1.5)));
          requestAnimationFrame(updateVolume);
        };
        updateVolume();
      }

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        setIsRecordingAudio(false);
        setAudioLevel(0);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          if (base64Data) {
            sendRecordedAudioToGemini(base64Data, 'audio/webm');
          }
        };

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecordingAudio(true);
    } catch (err) {
      alert('Microphone access is required for voice recording.');
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const sendRecordedAudioToGemini = async (base64Audio: string, mimeType: string) => {
    setIsAiThinking(true);
    try {
      const res = await fetch('/api/gemini/voice-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Audio,
          mimeType,
          userGoals: userPrefs.goals,
          mood: userPrefs.currentMood,
          tone: voiceTone,
        }),
      });
      const data = await res.json();
      const transcript = data.userTranscript || 'Spoken voice message';
      const aiReply = data.aiReply && data.aiReply.trim().length > 0 && !data.error
        ? data.aiReply.trim()
        : getClientEmpatheticResponse(transcript, userPrefs.currentMood, voiceTone, userPrefs.goals, voiceMessages);

      const userMsg: VoiceMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: `🎤 "${transcript}"`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const aiMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setVoiceMessages((prev) => [...prev, userMsg, aiMsg]);
      speakText(aiReply);
    } catch (e) {
      const aiReply = getClientEmpatheticResponse('Voice sharing', userPrefs.currentMood, voiceTone, userPrefs.goals, voiceMessages);
      const fallbackMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setVoiceMessages((prev) => [...prev, fallbackMsg]);
      speakText(aiReply);
    } finally {
      setIsAiThinking(false);
    }
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Top Welcome Banner */}
      <div className="skeuo-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Liquid ambient blur element in background */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#cee9d5]/40 rounded-full blur-2xl pointer-events-none" />
        
        <div>
          <div className="flex items-center space-x-2 text-[#3d5e49] font-bold text-xs tracking-wider uppercase mb-1">
            <Sparkles className="w-4 h-4 text-[#3d5e49]" />
            <span>Present Moment Guidance</span>
          </div>
          <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-[#1e2a22]">
            Find Your Center
          </h1>
          <p className="text-xs sm:text-sm text-[#526b5c] max-w-xl mt-1 leading-relaxed font-medium">
            Regulate your nervous system with guided rhythmic breathing or converse with your empathetic voice companion.
          </p>
        </div>

        {/* Quick Mood Selector Pill */}
        <div className="skeuo-inset p-4 rounded-2xl shadow-inner border border-white/60">
          <p className="text-[11px] font-bold text-[#5e6b62] uppercase tracking-wider mb-2">
            Current Self-Reported Mood
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['Anxious', 'Calm', 'Overwhelmed', 'Seeking Focus', 'Restful'].map((m) => (
              <button
                key={m}
                onClick={() => onUpdateMood(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  userPrefs.currentMood === m
                    ? 'skeuo-btn text-white'
                    : 'skeuo-btn-secondary text-[#334237]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Dual Grid: Breathing Circle & Voice AI Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Breathing Visualizer */}
        <div 
          ref={leftSpatial.cardRef}
          style={leftSpatial.style}
          {...leftSpatial.bind}
          className="lg:col-span-6 spatial-panel p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
        >
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif-display font-bold text-xl text-[#1e2a22] flex items-center gap-2">
                <Wind className="w-5 h-5 text-[#3d5e49]" />
                Rhythmic Pacing
              </h2>
              <p className="text-xs text-[#526b5c] font-medium">{timingConfigs[technique].name}</p>
            </div>

            {/* Technique Tabs */}
            <div className="flex skeuo-inset p-1.5 rounded-xl">
              {(['box', '478', 'calm'] as const).map((tech) => (
                <button
                  key={tech}
                  onClick={() => {
                    setTechnique(tech);
                    setIsBreathing(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                    technique === tech
                      ? 'skeuo-btn text-white'
                      : 'text-[#5e6b62] hover:text-[#1e2a22]'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Liquid Breathing Visualizer Orb */}
          <div className="my-8 flex flex-col items-center justify-center min-h-[300px] relative">
            
            {/* Outer Pulsing Liquid Aura Orb */}
            <div
              className={`w-64 h-64 flex items-center justify-center transition-all duration-[4000ms] relative ${
                isBreathing
                  ? phase === 'Inhale'
                    ? 'scale-125 liquid-orb border-4 border-white/80 shadow-[0_20px_50px_rgba(61,94,73,0.4)]'
                    : phase === 'Hold'
                    ? 'scale-125 liquid-orb border-4 border-white/80'
                    : 'scale-90 liquid-orb opacity-80'
                  : 'liquid-orb'
              }`}
            >
              {/* Inner Glossy Glass Capsule */}
              <div
                className={`w-44 h-44 rounded-full flex flex-col items-center justify-center text-center p-4 transition-all duration-1000 liquid-glass shadow-xl border border-white/90 ${
                  isBreathing ? 'scale-105' : ''
                }`}
              >
                <span className="font-serif-display font-bold text-2xl text-[#1e2a22] drop-shadow-xs">
                  {isBreathing ? phase : 'Ready'}
                </span>
                <span className="text-xs text-[#3d5e49] font-bold mt-1">
                  {isBreathing
                    ? phase === 'Inhale'
                      ? 'Slowly fill your lungs'
                      : phase === 'Hold'
                      ? 'Pause and soften'
                      : 'Gently release air'
                    : 'Tap start to begin'}
                </span>
              </div>
            </div>

            {/* Time Remaining Badge */}
            <div className="mt-8 flex items-center space-x-2 px-4 py-2 rounded-full skeuo-btn-secondary text-xs font-bold text-[#2b3a30]">
              <Clock className="w-3.5 h-3.5 text-[#3d5e49]" />
              <span>Session: {formatTime(timerSeconds)}</span>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="pt-4 border-t border-white/60 flex items-center justify-between">
            <button
              onClick={() => {
                setTimerSeconds(180);
                setIsBreathing(false);
                setSessionCompleted(false);
              }}
              className="p-3.5 rounded-2xl skeuo-btn-secondary text-[#334237]"
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsBreathing(!isBreathing)}
              className={`flex-1 mx-4 flex items-center justify-center space-x-2 py-3.5 rounded-2xl font-bold text-sm transition-all skeuo-btn text-white ${
                isBreathing ? 'bg-gradient-to-r from-[#64597c] to-[#4c4263]' : ''
              }`}
            >
              {isBreathing ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Breathing</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Guided Rhythm</span>
                </>
              )}
            </button>

            <button
              onClick={() => playChime(440)}
              className="p-3.5 rounded-2xl skeuo-btn-secondary text-[#334237]"
              title="Test gentle chime"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Session Affirmation Notification */}
          {sessionCompleted && (
            <div className="mt-4 p-4 rounded-2xl liquid-glass border border-[#3d5e49]/30 animate-fadeIn shadow-md">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-[#3d5e49] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#1e2a22]">Session Complete • 1 Day Added to Streak!</p>
                  <p className="text-xs text-[#2c4735] mt-0.5 italic font-serif-display font-medium">
                    "{aiAffirmation || 'Your heart rate and breath have found natural equilibrium.'}"
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Col: Empathetic AI Voice & Text Companion */}
        <div 
          ref={rightSpatial.cardRef}
          style={rightSpatial.style}
          {...rightSpatial.bind}
          className="lg:col-span-6 spatial-panel p-6 sm:p-8 flex flex-col justify-between min-h-[520px]"
        >
          
          {/* Header & Controls */}
          <div className="space-y-3 pb-4 border-b border-white/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#64597c] to-[#4c4263] text-white flex items-center justify-center font-serif-display font-bold shadow-[3px_3px_8px_rgba(100,89,124,0.4)] border border-white/50">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-display font-bold text-lg text-[#1e2a22]">
                    Serenity Voice Companion
                  </h3>
                  <p className="text-xs text-[#526b5c] font-semibold">Gemini 3.6 Multimodal AI Voice</p>
                </div>
              </div>

              {/* Status Indicator Badges */}
              <div className="flex items-center gap-1.5">
                {isTtsSpeaking && (
                  <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#cee9d5] text-[#2c4735] text-xs font-bold animate-pulse border border-white/80 shadow-xs">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Speaking...</span>
                  </span>
                )}
                {(isListening || isRecordingAudio) && (
                  <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold animate-pulse border border-white/80 shadow-xs">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Listening...</span>
                  </span>
                )}
              </div>
            </div>

            {/* Voice Settings & Tone Selector Pill Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
              
              {/* Voice Choice */}
              <div className="flex items-center space-x-1.5 skeuo-inset px-2.5 py-1 rounded-xl">
                <span className="text-[10px] font-bold text-[#5e6b62] uppercase tracking-wider">Voice:</span>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value as any)}
                  className="bg-transparent font-bold text-[#1e2a22] focus:outline-none cursor-pointer"
                >
                  <option value="Zephyr">Zephyr (Calm Female)</option>
                  <option value="Kore">Kore (Warm Female)</option>
                  <option value="Puck">Puck (Gentle Male)</option>
                  <option value="Fenrir">Fenrir (Deep Male)</option>
                  <option value="Charon">Charon (Grounding Deep)</option>
                </select>
              </div>

              {/* Voice Tone */}
              <div className="flex items-center space-x-1.5 skeuo-inset px-2.5 py-1 rounded-xl">
                <span className="text-[10px] font-bold text-[#5e6b62] uppercase tracking-wider">Tone:</span>
                <select
                  value={voiceTone}
                  onChange={(e) => setVoiceTone(e.target.value as any)}
                  className="bg-transparent font-bold text-[#1e2a22] focus:outline-none cursor-pointer"
                >
                  <option value="Gentle & Reassuring">Gentle & Soft</option>
                  <option value="Deep Grounding">Deep Grounding</option>
                  <option value="Uplifting">Uplifting</option>
                  <option value="Breath Guide">Breath Guide</option>
                </select>
              </div>

              {/* Hands-Free Mode Toggle */}
              <button
                type="button"
                onClick={() => setAutoListen(!autoListen)}
                className={`px-2.5 py-1 rounded-xl font-bold transition-all text-[11px] flex items-center space-x-1 ${
                  autoListen ? 'skeuo-btn text-white' : 'skeuo-btn-secondary text-[#5e6b62]'
                }`}
                title="Automatically resumes listening after Serenity speaks"
              >
                <span>Hands-Free</span>
                <span className={`w-2 h-2 rounded-full ${autoListen ? 'bg-emerald-300' : 'bg-gray-400'}`} />
              </button>
            </div>
          </div>

          {/* Sound Wave Equalizer / Audio Visualizer Bar */}
          {(isListening || isRecordingAudio || isTtsSpeaking) && (
            <div className="my-2 p-3 rounded-2xl liquid-glass flex items-center justify-between border border-[#3d5e49]/30 animate-fadeIn">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 h-6">
                  {[40, 70, 30, 90, 50, 80, 40, 100, 60, 30].map((h, i) => (
                    <div
                      key={i}
                      className="w-1 bg-gradient-to-t from-[#3d5e49] to-[#80b18f] rounded-full animate-pulse"
                      style={{
                        height: `${Math.max(15, (h * (isRecordingAudio ? audioLevel : 80)) / 100)}%`,
                        animationDelay: `${i * 100}ms`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#1e2a22]">
                  {isTtsSpeaking
                    ? 'Serenity is synthesizing voice reply...'
                    : isRecordingAudio
                    ? `Recording voice input (${audioLevel}% level)`
                    : 'Listening to your voice...'}
                </span>
              </div>
              <button
                onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  if (activeAudioSourceRef.current) {
                    try { activeAudioSourceRef.current.stop(); } catch (e) {}
                  }
                  setIsTtsSpeaking(false);
                  setIsListening(false);
                  stopAudioRecording();
                }}
                className="text-[11px] font-bold text-rose-700 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Chat / Voice Stream History */}
          <div className="flex-1 my-3 space-y-3 overflow-y-auto max-h-[290px] pr-2 no-scrollbar">
            {voiceMessages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isAi
                        ? 'liquid-glass text-[#1e2a22] font-serif-display font-medium shadow-sm'
                        : 'skeuo-btn text-white font-sans'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] uppercase font-bold opacity-75">
                        {isAi ? 'Serenity Voice AI' : 'You'}
                      </span>
                      {isAi && (
                        <button
                          onClick={() => speakText(msg.text)}
                          className="hover:scale-110 transition-transform text-[#3d5e49]"
                          title="Replay spoken voice"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-[#5e6b62] font-medium mt-1 px-1">{msg.timestamp}</span>
                </div>
              );
            })}

            {isAiThinking && (
              <div className="flex items-center space-x-2 text-xs text-[#3d5e49] liquid-glass p-3.5 rounded-2xl w-fit font-bold">
                <Loader2 className="w-4 h-4 animate-spin text-[#3d5e49]" />
                <span>Serenity is processing your voice...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="py-1.5 flex overflow-x-auto gap-2 no-scrollbar">
            {[
              'I feel overwhelmed by tasks',
              'Can you guide me to ground myself?',
              'Help me wind down for sleep',
              'Tell me an uplifting reflection',
            ].map((p) => (
              <button
                key={p}
                onClick={() => handleSendMessage(p)}
                className="px-3 py-1 rounded-xl skeuo-btn-secondary text-[11px] font-bold whitespace-nowrap transition-all shrink-0"
              >
                "{p}"
              </button>
            ))}
          </div>

          {/* Input Bar with Speech Recognition & Direct Mic Recorder */}
          <div className="pt-3 border-t border-white/60 flex items-center space-x-2">
            
            {/* Live Speech Recognition Toggle */}
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-3 rounded-2xl border transition-all ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-700 animate-bounce shadow-md'
                  : 'skeuo-btn-secondary text-[#334237]'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Speech-to-Text Live Microphone'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Direct Audio Recorder for Gemini Multimodal */}
            <button
              type="button"
              onClick={isRecordingAudio ? stopAudioRecording : startAudioRecording}
              className={`p-3 rounded-2xl border transition-all ${
                isRecordingAudio
                  ? 'bg-amber-600 text-white border-amber-700 animate-pulse shadow-md'
                  : 'skeuo-btn-secondary text-[#334237]'
              }`}
              title={isRecordingAudio ? 'Stop audio recording' : 'Record Direct Audio Chunk to Gemini'}
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={userInputText}
              onChange={(e) => setUserInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Speak via mic or type what is on your heart..."
              className="flex-1 skeuo-inset rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#1e2a22] font-medium placeholder-[#78887e] focus:outline-none focus:ring-2 focus:ring-[#3d5e49]"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!userInputText.trim() || isAiThinking}
              className="p-3 rounded-2xl skeuo-btn text-white disabled:opacity-40 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
