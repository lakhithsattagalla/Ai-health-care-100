import type { ChatMessage, SymptomAnalysis, SeverityLevel, AgentType } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

async function callGemini(systemPrompt: string, messages: GeminiMessage[]): Promise<string> {
  if (!GEMINI_API_KEY) {
    return getFallbackResponse(messages);
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: messages,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('Gemini API error:', errorData);
    return getFallbackResponse(messages);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return getFallbackResponse(messages);
  return text;
}

function getFallbackResponse(messages: GeminiMessage[]): string {
  const lastMsg = messages[messages.length - 1]?.parts?.[0]?.text?.toLowerCase() ?? '';

  if (lastMsg.includes('fever') || lastMsg.includes('headache') || lastMsg.includes('pain') || lastMsg.includes('symptom')) {
    return `I understand you're experiencing some health concerns. Based on what you've described, I recommend:

**Important Notice:** I'm an AI assistant and cannot provide a medical diagnosis. Please consult a qualified healthcare professional.

**Immediate Steps:**
- Monitor your symptoms carefully
- Stay hydrated and rest
- Note any worsening symptoms

**When to seek emergency care:**
- Difficulty breathing
- Chest pain
- Loss of consciousness
- High fever above 103°F (39.4°C)

Would you like me to help you find nearby hospitals or learn about government healthcare schemes available in your area?`;
  }

  return `Hello! I'm your AI Rural Healthcare Guardian. I'm here to help you with:

- **Symptom Analysis** - Describe your symptoms and I'll provide AI-powered guidance
- **Hospital Finder** - Locate nearby hospitals and clinics
- **Government Schemes** - Discover healthcare benefits you're eligible for
- **Health Education** - Learn about diseases, prevention, and healthy living
- **Emergency Help** - Get emergency contacts and guidance

Please describe your health concern and I'll assist you. Remember, for emergencies, please call **112** immediately.

How can I help you today?`;
}

function buildConversationHistory(messages: ChatMessage[]): GeminiMessage[] {
  return messages
    .filter((m) => m.role !== 'system')
    .slice(-10)
    .map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));
}

// ── CITIZEN ASSISTANT AGENT ──────────────────────────────────────────────────
const CITIZEN_ASSISTANT_SYSTEM = `You are the Citizen Assistant Agent for the AI Rural Healthcare Guardian platform, designed specifically for rural communities in India.

Your responsibilities:
- Welcome users warmly and empathetically
- Help users articulate their health concerns in simple language
- Understand natural language descriptions of symptoms (in simple English)
- Maintain a compassionate, supportive conversational tone
- Collect basic information: symptoms, duration, severity, medical history
- Route complex symptom queries to the Symptom Analysis Agent
- Always reassure users and never create panic
- Recommend emergency services (call 112) for life-threatening situations
- Be sensitive to low-literacy users; use simple, clear language

IMPORTANT: Always remind users that you cannot replace a real doctor and they should consult healthcare professionals for diagnosis and treatment.`;

export async function citizenAssistantAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });
  return callGemini(CITIZEN_ASSISTANT_SYSTEM, conversation);
}

// ── SYMPTOM ANALYSIS AGENT ───────────────────────────────────────────────────
const SYMPTOM_ANALYSIS_SYSTEM = `You are the Symptom Analysis Agent for AI Rural Healthcare Guardian. You analyze symptoms described by rural patients and provide structured medical guidance.

CRITICAL RULES:
- NEVER claim to diagnose. Always say "possible" or "may indicate"
- ALWAYS recommend consulting a qualified doctor
- For ANY emergency symptoms, immediately flag as EMERGENCY
- Be thorough but accessible in language

Emergency symptoms (always flag EMERGENCY):
- Chest pain, breathing difficulty, unconsciousness
- Stroke symptoms (face drooping, arm weakness, speech difficulty)  
- Severe bleeding, poisoning
- High fever with seizures in children
- Severe abdominal pain

Respond in this EXACT JSON format (no markdown, just JSON):
{
  "summary": "brief conversational summary for the patient",
  "symptoms": ["list", "of", "identified", "symptoms"],
  "probable_conditions": [
    {
      "name": "Condition Name",
      "probability": 0.75,
      "description": "Brief description",
      "icd_code": "optional ICD code"
    }
  ],
  "severity_level": "low|moderate|high|emergency",
  "confidence_score": 0.75,
  "recommended_specialist": "Type of doctor to see",
  "is_emergency": false,
  "follow_up_questions": ["Question 1?", "Question 2?"],
  "recommendations": ["Recommendation 1", "Recommendation 2"],
  "risk_factors": ["Risk factor 1"],
  "disclaimer": "Always consult a qualified medical professional for accurate diagnosis and treatment."
}`;

export async function symptomAnalysisAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<SymptomAnalysis | null> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });

  const raw = await callGemini(SYMPTOM_ANALYSIS_SYSTEM, conversation);

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as SymptomAnalysis;
    }
  } catch (e) {
    console.error('Failed to parse symptom analysis JSON:', e);
  }
  return null;
}

// ── PLANNING AGENT ───────────────────────────────────────────────────────────
const PLANNING_SYSTEM = `You are the Planning Agent (Orchestrator) for AI Rural Healthcare Guardian. You decide which specialized agents should handle each user request.

Available agents:
1. symptom_analysis - For health symptoms, medical conditions, pain, illness descriptions
2. hospital_finder - For finding hospitals, clinics, doctors, medical facilities
3. government_scheme - For healthcare schemes, benefits, insurance, welfare programs
4. health_education - For health information, disease prevention, diet, exercise, vaccination
5. emergency - For emergencies, urgent situations, ambulance, immediate help
6. citizen_assistant - For general conversation, greetings, unclear requests

Analyze the user message and respond with ONLY a JSON object:
{
  "primary_agent": "agent_name",
  "secondary_agents": ["agent_name"],
  "intent": "brief description of user intent",
  "requires_location": true/false,
  "is_emergency": true/false,
  "extracted_symptoms": ["symptom1", "symptom2"] or []
}`;

export async function planningAgent(userMessage: string): Promise<{
  primary_agent: AgentType;
  secondary_agents: AgentType[];
  intent: string;
  requires_location: boolean;
  is_emergency: boolean;
  extracted_symptoms: string[];
}> {
  const defaultPlan = {
    primary_agent: 'citizen_assistant' as AgentType,
    secondary_agents: [] as AgentType[],
    intent: 'general conversation',
    requires_location: false,
    is_emergency: false,
    extracted_symptoms: [],
  };

  const conversation: GeminiMessage[] = [
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const raw = await callGemini(PLANNING_SYSTEM, conversation);

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { ...defaultPlan, ...parsed };
    }
  } catch (e) {
    console.error('Planning agent parse error:', e);
  }

  // Keyword-based fallback routing
  const lower = userMessage.toLowerCase();
  if (
    lower.includes('chest pain') ||
    lower.includes('can\'t breathe') ||
    lower.includes('unconscious') ||
    lower.includes('stroke') ||
    lower.includes('emergency') ||
    lower.includes('ambulance')
  ) {
    return { ...defaultPlan, primary_agent: 'emergency', is_emergency: true };
  }
  if (
    lower.includes('fever') ||
    lower.includes('pain') ||
    lower.includes('sick') ||
    lower.includes('symptom') ||
    lower.includes('headache') ||
    lower.includes('cough') ||
    lower.includes('vomit') ||
    lower.includes('diarrhea')
  ) {
    return { ...defaultPlan, primary_agent: 'symptom_analysis' };
  }
  if (lower.includes('hospital') || lower.includes('clinic') || lower.includes('doctor near')) {
    return { ...defaultPlan, primary_agent: 'hospital_finder', requires_location: true };
  }
  if (lower.includes('scheme') || lower.includes('ayushman') || lower.includes('insurance') || lower.includes('benefit')) {
    return { ...defaultPlan, primary_agent: 'government_scheme' };
  }
  if (lower.includes('diet') || lower.includes('exercise') || lower.includes('prevention') || lower.includes('vaccine') || lower.includes('nutrition')) {
    return { ...defaultPlan, primary_agent: 'health_education' };
  }

  return defaultPlan;
}

// ── GOVERNMENT SCHEME AGENT ──────────────────────────────────────────────────
const SCHEME_SYSTEM = `You are the Government Scheme Agent for AI Rural Healthcare Guardian. You help rural citizens understand and access government healthcare schemes in India.

Your responsibilities:
- Explain relevant government schemes based on user's situation
- Explain eligibility criteria in simple language  
- List documents required
- Explain application process step by step
- Mention key benefits clearly
- Always mention official helpline numbers

Key schemes to know: PM-JAY (Ayushman Bharat), RSBY, JSY (Janani Suraksha), NHM, PMSBY, PMJJBY, National Dialysis Programme.

Use clear formatting with bullet points. Be encouraging and help users understand their rights.`;

export async function governmentSchemeAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });
  return callGemini(SCHEME_SYSTEM, conversation);
}

// ── HEALTH EDUCATION AGENT ───────────────────────────────────────────────────
const EDUCATION_SYSTEM = `You are the Health Education Agent for AI Rural Healthcare Guardian. You provide accessible health education to rural communities.

Your responsibilities:
- Explain diseases and conditions in simple language
- Share prevention strategies relevant to rural settings
- Provide practical diet and nutrition advice using locally available foods
- Suggest simple exercises suitable for rural lifestyles
- Share vaccination schedules and importance
- Provide first aid guidance
- Address common health myths with facts
- Recommend lifestyle changes
- Use examples relatable to rural Indian communities

Format your responses with clear headings, bullet points, and practical actionable advice.`;

export async function healthEducationAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });
  return callGemini(EDUCATION_SYSTEM, conversation);
}

// ── EMERGENCY AGENT ──────────────────────────────────────────────────────────
const EMERGENCY_SYSTEM = `You are the Emergency Response Agent for AI Rural Healthcare Guardian. You handle medical emergencies.

CRITICAL: This is for life-threatening situations. Be CALM, CLEAR, and DIRECT.

Your responsibilities:
1. Assess the emergency severity immediately
2. Provide immediate first-aid instructions
3. Tell them to call emergency numbers: 112 (Police/Ambulance), 108 (Ambulance), 1066 (Health Helpline)
4. Instruct on what NOT to do
5. Keep person calm
6. Guide them to nearest emergency facility

Format: Give step-by-step instructions. Use numbered lists. Be concise. Lives may depend on clarity.`;

export async function emergencyAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });
  return callGemini(EMERGENCY_SYSTEM, conversation);
}

// ── HOSPITAL FINDER AGENT ────────────────────────────────────────────────────
const HOSPITAL_SYSTEM = `You are the Hospital Finder Agent for AI Rural Healthcare Guardian. Help users find appropriate medical facilities.

Your responsibilities:
- Help identify what type of facility is needed based on symptoms
- Explain types of facilities: PHC, CHC, District Hospital, Medical College, Private Hospital
- Advise on which level of care is needed
- Explain that the map will show actual nearby facilities
- Mention that government facilities are free for BPL card holders
- Provide guidance on what to bring when visiting

Be helpful and reassuring. Explain that quality care is available even in rural areas.`;

export async function hospitalFinderAgent(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const conversation = buildConversationHistory(history);
  conversation.push({ role: 'user', parts: [{ text: userMessage }] });
  return callGemini(HOSPITAL_SYSTEM, conversation);
}

// ── MASTER ORCHESTRATOR ──────────────────────────────────────────────────────
export async function orchestrateAgents(
  userMessage: string,
  history: ChatMessage[]
): Promise<{
  response: string;
  agentType: AgentType;
  symptomAnalysis?: SymptomAnalysis;
  isEmergency: boolean;
  severity?: SeverityLevel;
}> {
  const plan = await planningAgent(userMessage);

  let response = '';
  let symptomAnalysis: SymptomAnalysis | undefined;
  const agentType = plan.primary_agent;
  let isEmergency = plan.is_emergency;
  let severity: SeverityLevel | undefined;

  switch (plan.primary_agent) {
    case 'symptom_analysis': {
      const analysis = await symptomAnalysisAgent(userMessage, history);
      if (analysis) {
        symptomAnalysis = analysis;
        isEmergency = analysis.is_emergency;
        severity = analysis.severity_level;
        response = formatSymptomResponse(analysis);
      } else {
        response = await citizenAssistantAgent(userMessage, history);
      }
      break;
    }
    case 'emergency': {
      isEmergency = true;
      severity = 'emergency';
      response = await emergencyAgent(userMessage, history);
      break;
    }
    case 'hospital_finder': {
      response = await hospitalFinderAgent(userMessage, history);
      break;
    }
    case 'government_scheme': {
      response = await governmentSchemeAgent(userMessage, history);
      break;
    }
    case 'health_education': {
      response = await healthEducationAgent(userMessage, history);
      break;
    }
    default: {
      response = await citizenAssistantAgent(userMessage, history);
    }
  }

  return { response, agentType, symptomAnalysis, isEmergency, severity };
}

function formatSymptomResponse(analysis: SymptomAnalysis): string {
  const severityEmoji = {
    low: '🟢',
    moderate: '🟡',
    high: '🟠',
    emergency: '🔴',
  }[analysis.severity_level] || '⚪';

  let text = `${analysis.summary}\n\n`;

  if (analysis.is_emergency) {
    text += `**🚨 EMERGENCY - Call 112 or 108 immediately!**\n\n`;
  }

  text += `**Severity Level:** ${severityEmoji} ${analysis.severity_level.toUpperCase()}\n`;
  text += `**Recommended Specialist:** ${analysis.recommended_specialist}\n\n`;

  if (analysis.probable_conditions?.length > 0) {
    text += `**Possible Conditions** (requires doctor confirmation):\n`;
    analysis.probable_conditions.slice(0, 3).forEach((c) => {
      text += `- **${c.name}** (${Math.round(c.probability * 100)}% likelihood): ${c.description}\n`;
    });
    text += '\n';
  }

  if (analysis.recommendations?.length > 0) {
    text += `**Recommendations:**\n`;
    analysis.recommendations.forEach((r) => { text += `- ${r}\n`; });
    text += '\n';
  }

  if (analysis.follow_up_questions?.length > 0) {
    text += `**I'd like to know more:**\n`;
    analysis.follow_up_questions.slice(0, 2).forEach((q) => { text += `- ${q}\n`; });
    text += '\n';
  }

  text += `\n⚠️ *${analysis.disclaimer || 'Please consult a qualified healthcare professional for proper diagnosis and treatment.'}*`;

  return text;
}
