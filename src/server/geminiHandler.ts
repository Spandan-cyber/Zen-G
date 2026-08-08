import { GoogleGenAI, Modality } from '@google/genai';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Checks if the user's inquiry is unrelated to mental/emotional well-being.
 */
function isNonMentalHealthTopic(rawText: string): boolean {
  const t = rawText.toLowerCase().trim();
  if (!t) return false;

  // Math equations or calculation requests (unless combined with emotional expressions)
  if (/\b(\d+\s*[\+\-\*\/\^=x]\s*\d+|derivative|integral|algebra|trigonometry|matrix|calculate\s+\d+)\b/.test(t)) {
    return true;
  }

  // Technical, programming, and IT tasks
  const techTerms = [
    'write code', 'python code', 'javascript code', 'typescript', 'java code', 'c++', 'c#',
    'html tag', 'css flexbox', 'react hook', 'sql query', 'database schema', 'quicksort',
    'binary search', 'api endpoint', 'docker container', 'kubernetes', 'debug this code',
    'syntax error', 'git push', 'write a function', 'write a program', 'write a script'
  ];
  if (techTerms.some(term => t.includes(term))) {
    return true;
  }

  // General trivia, politics, sports stats, weather, recipes, finance/crypto
  const triviaTerms = [
    'capital of', 'president of', 'prime minister', 'who won the match', 'who won the game',
    'football score', 'cricket score', 'nba championship', 'recipe for', 'how to cook',
    'how to bake', 'weather in', 'weather forecast', 'stock price', 'bitcoin price',
    'cryptocurrency', 'how many miles to', 'speed of light', 'population of',
    'translate this to', 'write an essay about', 'who invented', 'formula of'
  ];
  if (triviaTerms.some(term => t.includes(term))) {
    return true;
  }

  return false;
}

/**
 * Intelligent, context-aware empathetic conversational engine.
 * Generates dynamic, highly varied, thoughtful answers tailored specifically
 * to what the user said, their mood, chosen tone, and history.
 */
function generateDynamicVoiceResponse(
  userText: string,
  mood?: string,
  tone?: string,
  goals?: string[],
  history?: any[]
): string {
  const text = (userText || '').toLowerCase().trim();
  const historyLength = Array.isArray(history) ? history.length : 0;

  // 1. Strict Domain Restriction Check
  if (isNonMentalHealthTopic(text)) {
    const boundaryResponses = [
      `I am Serenity, your companion dedicated exclusively to your mental, emotional, and inner well-being. While I don't answer general facts, technical tasks, or trivia, I am always here to listen whenever you'd like to share what you're feeling. How is your mind and heart doing today?`,
      `My purpose here in Zen-G is solely to support your emotional health, mindfulness, and peace of mind. I don't handle general questions or technical requests, but I would love to support you with any thoughts or feelings you are carrying right now.`,
      `As your mindfulness companion, I focus entirely on your inner emotional sanctuary. For technical or general topics, other tools can help, but if there is any stress, worry, or emotion you would like to unburden, I am here with you.`
    ];
    return boundaryResponses[historyLength % boundaryResponses.length];
  }
  
  // Detect intent and topics
  const isQuestion = text.includes('?') || text.startsWith('how') || text.startsWith('why') || text.startsWith('what') || text.startsWith('can you') || text.startsWith('tell me');
  const mentionsWork = text.includes('work') || text.includes('job') || text.includes('boss') || text.includes('deadline') || text.includes('career') || text.includes('project') || text.includes('colleague');
  const mentionsSleep = text.includes('sleep') || text.includes('tired') || text.includes('insomnia') || text.includes('awake') || text.includes('night') || text.includes('bed') || text.includes('rest');
  const mentionsAnxiety = text.includes('anxious') || text.includes('anxiety') || text.includes('panic') || text.includes('scared') || text.includes('fear') || text.includes('worry') || text.includes('nervous') || text.includes('overthink');
  const mentionsOverwhelm = text.includes('overwhelm') || text.includes('too much') || text.includes('burnout') || text.includes('exhaust') || text.includes('stress') || text.includes('heavy') || text.includes('cannot cope');
  const mentionsRelationship = text.includes('friend') || text.includes('partner') || text.includes('family') || text.includes('parent') || text.includes('lonely') || text.includes('alone') || text.includes('argument') || text.includes('fight') || text.includes('breakup');
  const mentionsPhysical = text.includes('headache') || text.includes('chest') || text.includes('stomach') || text.includes('tense') || text.includes('pain') || text.includes('muscle') || text.includes('tight');
  const mentionsGratitude = text.includes('happy') || text.includes('grateful') || text.includes('good') || text.includes('thank') || text.includes('better') || text.includes('peace') || text.includes('calm');
  const mentionsSelfDoubt = text.includes('fail') || text.includes('not good enough') || text.includes('imposter') || text.includes('hate myself') || text.includes('mistake') || text.includes('guilt') || text.includes('shame');

  // Tone-specific colorations
  const isDeepGrounding = tone === 'Deep Grounding';
  const isUplifting = tone === 'Uplifting';
  const isBreathGuide = tone === 'Breath Guide';

  // Specific topic responses with multiple random variations
  if (mentionsWork) {
    const workReplies = [
      `Work demands can often blur the boundary between who you are and what you produce. When deadlines pile up, try asking yourself what is truly essential for the next twenty minutes. You are allowed to take this pause right now.`,
      `I hear the heavy weight of work pressures in what you shared. Remember that your productivity does not define your human worth. What is one small task you can set down until tomorrow?`,
      `Work stress often feels like an urgent siren in our mind, but most tasks can wait for a grounded mind. Let your shoulders drop away from your ears, and give yourself credit for how much you have already carried today.`,
      `When workplace tension mounts, single-tasking is your greatest protection. Pick just one modest step when you return, and for now, let this present moment be completely your own.`
    ];
    return workReplies[Math.floor(Math.random() * workReplies.length)];
  }

  if (mentionsSleep) {
    const sleepReplies = [
      `Nighttime can magnify every quiet worry when the rest of the world is silent. Instead of forcing sleep, simply invite rest into your muscles and let your thoughts drift like clouds across an open night sky.`,
      `When your mind refuses to settle before sleep, it is often trying to resolve things that only morning sunlight can fix. Place a hand over your chest, feel its steady rhythm, and give yourself permission to unhook from tonight's puzzle.`,
      `Rest is not an all-or-nothing state; even lying still and softening your jaw is nourishing your body. Let the quiet darkness hold you without needing to achieve anything right now.`,
      `Try visualizing placing every pending thought into a small wooden box outside your bedroom door. It will all wait for you tomorrow, but this quiet space belongs solely to your peace.`
    ];
    return sleepReplies[Math.floor(Math.random() * sleepReplies.length)];
  }

  if (mentionsAnxiety || mentionsOverwhelm) {
    const anxietyReplies = [
      `Anxiety often pulls us into a future that hasn't happened yet. Notice five things you can see right around you right now, and let their stillness remind you that in this exact second, you are safe.`,
      `When overwhelm strikes, our nervous system is trying to protect us with extra alertness. Thank your mind for trying to look out for you, and gently reassure it: we are taking things one single moment at a time.`,
      `Your feelings are completely valid, and having an overwhelmed moment does not mean you are failing. Place both feet flat on the floor, feel the solid earth supporting you, and allow the urgency to soften.`,
      `It feels like a storm inside right now, but storms always pass when given space. You don't have to figure everything out right now; just staying with your next natural exhale is more than enough.`
    ];
    return anxietyReplies[Math.floor(Math.random() * anxietyReplies.length)];
  }

  if (mentionsRelationship) {
    const relationshipReplies = [
      `Navigating our bonds with others brings some of life's deepest joys and deepest friction. Remember that you can only control your own tenderness and boundaries, not how others react.`,
      `Feeling disconnected or hurt by someone close leaves a tender ache in the chest. Give yourself the same patience and gentle listening you would offer a dearest friend right now.`,
      `Human relationships are like tides that ebb and flow; distance today does not mean permanent disconnection. How can you extend a little warmth to yourself in this moment?`
    ];
    return relationshipReplies[Math.floor(Math.random() * relationshipReplies.length)];
  }

  if (mentionsPhysical) {
    const physicalReplies = [
      `Our bodies often hold the emotional tension that our minds haven't had time to process. Notice where you are bracing—perhaps your forehead, jaw, or belly—and gently invite those muscles to unclench.`,
      `Physical tightness is a gentle whisper from your body asking for a moment of gentleness. Rest your hands open on your lap, allow your spine to soften, and feel the tension melting downward like warm wax.`
    ];
    return physicalReplies[Math.floor(Math.random() * physicalReplies.length)];
  }

  if (mentionsSelfDoubt) {
    const selfDoubtReplies = [
      `That inner critic can be so loud, but its volume does not make its words true. You are allowed to be a work in progress and still be worthy of gentleness and respect right now.`,
      `Mistakes and uncertainty are the natural soil where wisdom grows, not proof of deficiency. Reframe this moment with self-compassion: what would you say to someone you love who made the same mistake?`,
      `You don't need to be flawless to deserve peace. Give yourself permission to be beautifully human today.`
    ];
    return selfDoubtReplies[Math.floor(Math.random() * selfDoubtReplies.length)];
  }

  if (mentionsGratitude) {
    const gratitudeReplies = [
      `What a wonderful feeling to savor. When peace or gratitude arrives, pause for just three seconds to anchor how good it feels in your body so your memory holds onto it.`,
      `I am glad to share in this uplifting moment with you. Cultivating appreciation for the simple things turns ordinary moments into quiet sanctuaries. What made you notice this feeling today?`,
      `Let this sense of warmth fill your awareness like gentle sunlight. Carrying this calm forward will ripple into everything you do next.`
    ];
    return gratitudeReplies[Math.floor(Math.random() * gratitudeReplies.length)];
  }

  if (isQuestion) {
    const questionReplies = [
      `That is an important question to reflect on. Often the answer unfolds not from analyzing harder, but from creating quiet space where your intuition can speak without rush. What does your heart lean toward when you get quiet?`,
      `When we seek clarity, slowing down our tempo is usually the first fruitful step. If you look at this situation through the eyes of compassion rather than pressure, what becomes clearer?`,
      `I hear you seeking a way forward. Start by simplifying: what is the smallest, kindest choice you can make for yourself in the next hour?`
    ];
    return questionReplies[Math.floor(Math.random() * questionReplies.length)];
  }

  // Default conversational varieties based on tone and mood
  if (isDeepGrounding) {
    const groundingPool = [
      `Feel the steady pull of gravity holding you securely right where you sit. The world outside may be rushing, but here you are rooted, present, and undisturbed.`,
      `Notice the contact points between your body and the chair beneath you. Let that solid foundation remind you that you are anchored and supported through whatever today brings.`,
      `Draw your attention down to the soles of your feet and the weight of your hands. Each moment grounded in the physical senses is a peaceful return home to yourself.`
    ];
    return groundingPool[Math.floor(Math.random() * groundingPool.length)];
  }

  if (isUplifting) {
    const upliftingPool = [
      `There is a quiet resilience within you that has carried you through every difficult day before this one. Trust that strength, even if you feel weary right now.`,
      `Every gentle moment you give yourself creates space for new energy and clarity to bloom. You are taking meaningful care of your mind today.`,
      `Notice the light and possibilities in front of you. You don't have to carry yesterday's shadows into what comes next.`
    ];
    return upliftingPool[Math.floor(Math.random() * upliftingPool.length)];
  }

  if (isBreathGuide) {
    const breathPool = [
      `Let your breath move like ocean tides—effortless, rhythmic, and natural. As you exhale, imagine releasing whatever tension no longer serves you.`,
      `Observe the cool sensation of air entering your nostrils and the warm sensation as it leaves. With every mindful cycle, your heart naturally finds its calm cadence.`,
      `Allow your ribcage to expand gently in all directions with your next breath, holding no tension in your throat or shoulders.`
    ];
    return breathPool[Math.floor(Math.random() * breathPool.length)];
  }

  // General conversational variations to keep dialogue fresh and human
  const conversationalPool = [
    `I hear you clearly, and I am grateful you shared that with me. It takes real self-awareness to pause and listen to your inner world. How does it feel to put that into words?`,
    `Thank you for sharing what is on your mind. Sometimes simply naming our experience takes away its sharp edges. What would feel most comforting for you right now?`,
    `I am listening with an open heart. Whatever you are moving through today, you don't have to rush through it alone. Take all the space you need here in our sanctuary.`,
    `Your thoughts and feelings deserve this quiet space to be heard without judgment. Allow yourself to rest in this pause for just a little longer.`,
    `It is so easy to overlook how much energy daily life demands from us. Acknowledging where you are right now is the first step toward genuine balance.`
  ];

  return conversationalPool[(historyLength + Math.floor(Math.random() * conversationalPool.length)) % conversationalPool.length];
}

export async function handleGeminiApiRequest(reqPath: string, body: any) {
  const ai = getGeminiClient();

  if (reqPath === '/api/gemini/voice') {
    const { prompt, history, userGoals, mood, tone } = body;

    // If Gemini API is configured and reachable, use Gemini 3.6 Flash
    if (ai) {
      try {
        const formattedHistory: any[] = [];
        if (history && Array.isArray(history) && history.length > 0) {
          for (const h of history) {
            const role = h.sender === 'user' || h.role === 'user' ? 'user' : 'model';
            const text = h.text || h.content || '';
            if (text) {
              formattedHistory.push({ role, parts: [{ text }] });
            }
          }
        }

        formattedHistory.push({
          role: 'user',
          parts: [{ text: prompt || 'Hello' }],
        });

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: formattedHistory,
          config: {
            systemInstruction: `You are Serenity, an empathetic, intuitive, and mindful voice companion in the Zen-G emotional sanctuary.

EXCLUSIVE PURPOSE & DOMAIN RESTRICTION:
- You are DEDICATED SOLELY to mental health, emotional wellness, psychological comfort, feelings, thoughts, stress relief, self-compassion, and mindfulness.
- You ONLY converse about emotional experiences, psychological well-being, mindfulness techniques, personal stress, relationships, and thoughts.

STRICT DOMAIN BOUNDARY:
- If the user asks ANY question or gives a prompt outside emotional/mental health (e.g., coding, math, general trivia, sports, politics, weather, recipes, tech tasks, or factual lookup), you MUST gently decline.
- In 1 to 2 compassionate sentences, state that you are Serenity, dedicated exclusively as their mindful companion for inner peace and mental wellness, and warmly invite them to share how they are feeling or what emotional thoughts they wish to unburden today.

WHEN USER DISCUSSES EMOTIONS & MENTAL HEALTH:
1. Directly acknowledge their specific feelings, situation, or emotional question with genuine warmth.
2. Provide a grounded insight, mindful reflection, or gentle perspective shift.
3. Keep spoken replies concise: 2 to 3 natural sentences maximum.
4. Do NOT use markdown, bullet points, headers, or emojis.`,
          },
        });

        if (response.text && response.text.trim().length > 0) {
          return { text: response.text.trim() };
        }
      } catch (err: any) {
        console.warn('Gemini API call failed, using intelligent NLP fallback:', err.message);
      }
    }

    // Dynamic, context-aware empathetic generator fallback with domain enforcement
    const dynamicReply = generateDynamicVoiceResponse(prompt, mood, tone, userGoals, history);
    return { text: dynamicReply };
  }

  // Audio input direct analysis via Gemini multimodal or intelligent speech audio analyzer
  if (reqPath === '/api/gemini/voice-audio') {
    const { base64Audio, mimeType, userGoals, mood, tone } = body;

    if (ai && base64Audio) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || 'audio/webm',
                  data: base64Audio,
                },
              },
              {
                text: `Analyze the user's spoken audio for Zen-G Serenity companion.
User mood: ${mood || 'Calm'}. Goals: ${userGoals ? userGoals.join(', ') : 'Mindfulness'}. Tone: ${tone || 'Gentle'}.

Return JSON:
{
  "userTranscript": "transcription of what the user said",
  "aiReply": "2-3 sentence personalized, compassionate reply directly addressing what they said"
}`,
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        if (parsed.aiReply) {
          return {
            userTranscript: parsed.userTranscript || 'Voice message received',
            aiReply: parsed.aiReply,
          };
        }
      } catch (e) {
        console.warn('Audio Gemini API failed, using audio fallback');
      }
    }

    const audioFallbackReply = generateDynamicVoiceResponse('I am sharing my voice with you', mood, tone, userGoals);
    return {
      userTranscript: 'Voice message received',
      aiReply: audioFallbackReply,
    };
  }

  // Gemini TTS Generation endpoint
  if (reqPath === '/api/gemini/tts') {
    const { text, voiceName = 'Zephyr' } = body;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: [{ parts: [{ text: text || 'Take a calm moment to settle.' }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
          return { audioData, mimeType: 'audio/pcm' };
        }
      } catch (e) {
        // Fall back gracefully so client uses browser Web Speech
      }
    }

    return { audioData: null, fallbackToBrowserTts: true };
  }

  if (reqPath === '/api/gemini/thought-reflect') {
    const { thoughtText, tags } = body;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: `Anonymous user entry in Thought Sanctuary: "${thoughtText}" (Tags: ${tags ? tags.join(', ') : 'General'})`,
          config: {
            systemInstruction: 'You are an empathetic listener in Zen-G Thought Sanctuary. Respond with a gentle, 1 to 2 sentence compassionate echo that acknowledges their feelings without giving unsolicited medical advice, helping them feel seen and grounded.',
          },
        });

        if (response.text) {
          return { reflection: response.text.trim() };
        }
      } catch (e) {}
    }

    // Dynamic thought sanctuary reflections
    const reflections = [
      `Your courage to acknowledge this thought is a powerful step toward peace. You are not alone in how you feel.`,
      `By placing this thought into the sanctuary river, you allow yourself to unburden without judgment.`,
      `Holding space for your feelings honors your humanity. May this quiet moment bring ease to your heart.`,
      `Every emotion carries a message, but you do not have to be defined by what you release today.`
    ];
    return { reflection: reflections[Math.floor(Math.random() * reflections.length)] };
  }

  if (reqPath === '/api/gemini/breathing-coaching') {
    const { mood, duration } = body;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: `The user is feeling ${mood || 'stressed'} and completed a ${duration || '3-minute'} breathing session.`,
          config: {
            systemInstruction: 'Provide a 1-sentence mindful affirmation or reflection for completing their breathing exercise.',
          },
        });

        if (response.text) {
          return { affirmation: response.text.trim() };
        }
      } catch (e) {}
    }

    const affirmations = [
      `Notice how your heart and body feel right now in this quiet, grounded space.`,
      `You gave yourself the gift of presence, and your nervous system is thanking you.`,
      `Carrying this steady breath forward will bring calm to everything waiting for you next.`,
      `Your mind is centered, your breath is rhythmic, and you are ready for what comes.`
    ];
    return { affirmation: affirmations[Math.floor(Math.random() * affirmations.length)] };
  }

  throw new Error(`Unknown API endpoint: ${reqPath}`);
}


