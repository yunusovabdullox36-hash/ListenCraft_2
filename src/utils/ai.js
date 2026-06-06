const env = typeof process !== 'undefined' ? process.env : {};
const GEMINI_API_KEY = env.EXPO_PUBLIC_GEMINI_API_KEY || '';

export const generateQuestions = async (params) => {
  const { topic, description, level, sourceType, transcriptOrImageNote } = params;

  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured. Set EXPO_PUBLIC_GEMINI_API_KEY in .env');
  }

  const prompt = `You are an expert English listening test question generator for an educational app called ListenCraft.

Your task: Generate listening exercise questions as a valid JSON array.

=== USER INPUT ===
Topic: ${topic}
Description: ${description}
Level: ${level}
Source type: ${sourceType}
${transcriptOrImageNote}

=== RULES ===
1. Generate exactly 8 questions for the given level.
2. Use ONLY these question types: MCQ, T/F, Fill, Short, Match, Order.
3. Every question MUST have: id (number), type, text (in English), points ("5" for basic, "10" for Match/Order).
4. Questions must be appropriate for level: ${level}
5. For Fill: put ___ where the blank is. correctAnswer = single word only.
6. For Order: items[] must be in CORRECT order (app will shuffle for student).
7. For Match: pairs[] with "left" and "right" keys (3-5 pairs).
8. For MCQ: options[] with 4 choices, correctIndex is 0-based.
9. For T/F: correctValue must be boolean true or false (not string).
10. Return ONLY the raw JSON array. No markdown. No explanation. No extra text.
Start with [ and end with ]

=== LEVEL DESCRIPTION ===
Beginner: simple vocabulary, short sentences, basic facts from audio.
Elementary: slightly complex, 2-3 sentence answers, common idioms.
Intermediate: inference, paraphrasing, moderate vocabulary.
Upper-Intermediate: detailed comprehension, cause-effect, complex grammar.
Advanced: critical thinking, implied meaning, academic vocabulary.

=== OUTPUT FORMAT EXAMPLE ===
[
  {"id":1,"type":"Fill","text":"The train arrives at ___ o'clock.","points":"5","correctAnswer":"nine"},
  {"id":2,"type":"T/F","text":"The man is late for work.","points":"5","correctValue":false},
  {"id":3,"type":"MCQ","text":"Where is the woman going?","points":"5","options":["School","Hospital","Market","Library"],"correctIndex":2},
  {"id":4,"type":"Order","text":"Put events in order.","points":"10","items":["Woke up","Had breakfast","Left home","Arrived at work"]},
  {"id":5,"type":"Match","text":"Match the items.","points":"10","pairs":[{"left":"Bus","right":"Red"},{"left":"Train","right":"Fast"},{"left":"Taxi","right":"Yellow"}]}
]

Return ONLY the raw JSON array starting with [ and ending with ]. No markdown backticks. No explanation. No preamble.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      })
    });

    const data = await response.json();
    
    if (data.error) {
      console.error('Gemini API Error Detail:', JSON.stringify(data.error, null, 2));
      throw new Error(data.error.message || 'AI generation failed');
    }

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts) {
      console.error('Unexpected Gemini Response Format:', JSON.stringify(data, null, 2));
      throw new Error('Invalid response from AI: Content missing');
    }

    const rawText = data.candidates[0].content.parts[0].text;
    
    // Clean and parse JSON
    const clean = rawText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    const start = clean.indexOf('[');
    const end = clean.lastIndexOf(']');
    if (start === -1 || end === -1) {
      console.error('Failed to find JSON array in response:', rawText);
      throw new Error('AI response did not contain a valid question array');
    }
    
    return JSON.parse(clean.slice(start, end + 1));
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw error;
  }
};
