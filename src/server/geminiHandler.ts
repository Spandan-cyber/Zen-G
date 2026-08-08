import { GoogleGenAI, Modality } from '@google/genai';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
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

export async function handleGeminiApiRequest(reqPath: string, body: any) {
  const ai = getGeminiClient();

  if (reqPath === '/api/gemini/voice') {
    const { prompt, history, userGoals, mood, tone } = body;

    let contentsPayload: any = prompt;
    if (history && Array.isArray(history) && history.length > 0) {
      const formattedHistory = history.map((h: any) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }],
      }));
      formattedHistory.push({
        role: 'user',
        parts: [{ text: prompt }],
      });
      contentsPayload = formattedHistory;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contentsPayload,
      config: {
        systemInstruction: `You are Serenity, an empathetic, warm, and grounded voice companion for Zen-G.
The user's current self-reported mood is: ${mood || 'Seeking calm'}.
Their wellness focus includes: ${userGoals ? userGoals.join(', ') : 'Mindfulness and stress management'}.
Voice Tone Profile: ${tone || 'Gentle & Reassuring'}.

GUIDELINES FOR SPOKEN OUTPUT:
- Keep your answers concise, reassuring, and conversational (2 to 3 sentences maximum).
- Speak naturally like a compassionate mental health guide.
- Do NOT use markdown symbols, bullet points, asterisks, or complex technical code.
- Focus on grounding techniques, gentle validation, and mindful breathing when appropriate.`,
      },
    });

    return { text: response.text || "I'm here with you. Take a soft, slow breath in." };
  }

  // Audio input direct analysis via Gemini multimodal
  if (reqPath === '/api/gemini/voice-audio') {
    const { base64Audio, mimeType, userGoals, mood, tone } = body;

    if (!base64Audio) {
      throw new Error('Audio payload is missing');
    }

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
            text: `Analyze the spoken audio from the user for Zen-G companion Serenity.
User mood: ${mood || 'Calm'}. Goals: ${userGoals ? userGoals.join(', ') : 'Mindfulness'}. Tone: ${tone || 'Gentle'}.

Provide JSON output with:
1. "userTranscript": exact transcription of what the user said in the audio.
2. "aiReply": concise 2-3 sentence compassionate, reassuring response.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
      },
    });

    try {
      const parsed = JSON.parse(response.text || '{}');
      return {
        userTranscript: parsed.userTranscript || 'Spoken message received.',
        aiReply: parsed.aiReply || "I hear you. Let's take a deep breath together.",
      };
    } catch (e) {
      return {
        userTranscript: 'Voice recording received',
        aiReply: response.text || "I am here with you. Take a gentle breath.",
      };
    }
  }

  // Gemini TTS Generation endpoint
  if (reqPath === '/api/gemini/tts') {
    const { text, voiceName = 'Zephyr' } = body;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: text || 'Take a soft breath and relax.' }] }],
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
    return { audioData, mimeType: 'audio/pcm' };
  }

  if (reqPath === '/api/gemini/thought-reflect') {
    const { thoughtText, tags } = body;
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Anonymous user entry in Thought Sanctuary: "${thoughtText}" (Tags: ${tags ? tags.join(', ') : 'General'})`,
      config: {
        systemInstruction: 'You are an empathetic listener in Zen-G Thought Sanctuary. Respond with a gentle, 1 to 2 sentence compassionate echo that acknowledges their feelings without giving unsolicited medical advice, helping them feel seen and grounded.',
      },
    });

    return { reflection: response.text || 'Thank you for releasing this thought into the sanctuary. You are not alone in how you feel.' };
  }

  if (reqPath === '/api/gemini/breathing-coaching') {
    const { mood, duration } = body;
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `The user is feeling ${mood || 'stressed'} and completed a ${duration || '3-minute'} breathing session.`,
      config: {
        systemInstruction: 'Provide a 1-sentence mindful affirmation or reflection for completing their breathing exercise.',
      },
    });

    return { affirmation: response.text || 'Notice how your heart and body feel right now in this quiet moment.' };
  }

  throw new Error(`Unknown API endpoint: ${reqPath}`);
}

