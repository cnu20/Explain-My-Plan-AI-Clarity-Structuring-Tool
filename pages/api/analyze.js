// export default async function handler(req, res) {
//   if (req.method !== "POST") {
//     return res.status(405).json({ error: "Method not allowed" });
//   }

//   const { input } = req.body;

//   if (!input || typeof input !== "string" || input.trim().length < 5) {
//     return res.status(400).json({ error: "Please provide a valid plan or idea." });
//   }

//   const apiKey = process.env.GEMINI_API_KEY;
//   if (!apiKey) {
//     return res.status(500).json({ error: "API key not configured." });
//   }

//   const prompt = `You are an expert plan analysis AI. A user has shared a raw, unstructured idea or plan. Your job is to analyze it deeply and return a structured JSON response.

// Return ONLY a valid JSON object — no markdown fences, no explanation, no extra text. The JSON must follow this exact structure:

// {
//   "simplified": "A single clear sentence that captures the core intention of the plan",
//   "goal": "The specific main goal extracted from the input",
//   "method": "The approach or method mentioned. If not present, write 'Not specified'",
//   "steps": ["step 1", "step 2", "step 3"],
//   "timeline": "The timeline or deadline mentioned. If not present, write 'Not specified'",
//   "gaps": [
//     "Missing element 1 with brief explanation",
//     "Missing element 2 with brief explanation",
//     "Missing element 3 with brief explanation"
//   ],
//   "actions": [
//     "Specific actionable next step 1",
//     "Specific actionable next step 2",
//     "Specific actionable next step 3",
//     "Specific actionable next step 4",
//     "Specific actionable next step 5"
//   ],
//   "score": <integer from 0 to 100>,
//   "scoreBreakdown": {
//     "hasGoal": <true or false — is there a clear, specific goal?>,
//     "hasSteps": <true or false — are execution steps mentioned?>,
//     "hasTimeline": <true or false — is a timeline or deadline mentioned?>,
//     "hasPlan": <true or false — is a method or approach defined?>
//   },
//   "scoreReason": "One sentence explaining the score based on what is present and missing"
// }

// SCORING LOGIC (be strict and honest):
// - hasGoal = true → +25 points (goal must be specific, not just vague intent)
// - hasSteps = true → +25 points (at least 2 concrete steps must be mentioned)
// - hasTimeline = true → +25 points (a time frame or deadline must be explicitly stated)
// - hasPlan = true → +25 points (a method, approach, or strategy must be defined)
// Total score = sum of applicable points (0, 25, 50, 75, or 100)

// For gaps: identify what critical elements are missing from: goal clarity, execution steps, resources required, timeline, success metrics, risk assessment.

// For actions: make them specific, practical, and immediately actionable — not generic advice.

// User's input: "${input.replace(/"/g, "'").replace(/\n/g, " ")}"`;

//   try {
//     const response = await fetch(
//       `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
//       {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           contents: [{ parts: [{ text: prompt }] }],
//           generationConfig: {
//             temperature: 0.4,
//             maxOutputTokens: 1200,
//           },
//         }),
//       }
//     );

//     if (!response.ok) {
//       const errData = await response.json();
//       console.error("Gemini API error:", JSON.stringify(errData));
//       return res.status(500).json({ error: `Gemini error: ${errData?.error?.message || "Unknown error"}` });
//     }

//     const data = await response.json();
//     const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

//     // Strip any markdown fences
//     const cleaned = rawText
//       .replace(/```json\s*/gi, "")
//       .replace(/```\s*/g, "")
//       .trim();

//     let parsed;
//     try {
//       parsed = JSON.parse(cleaned);
//     } catch {
//       // Try to extract JSON from within the text
//       const match = cleaned.match(/\{[\s\S]*\}/);
//       if (match) {
//         parsed = JSON.parse(match[0]);
//       } else {
//         throw new Error("Could not parse AI response as JSON");
//       }
//     }

//     return res.status(200).json(parsed);
//   } catch (err) {
//     console.error("Handler error:", err);
//     return res.status(500).json({ error: "Failed to analyze your plan. Please try again." });
//   }
// }

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { input } = req.body;

  if (!input || typeof input !== "string" || input.trim().length < 5) {
    return res.status(400).json({ error: "Please provide a valid plan or idea." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured." });
  }

  const prompt = `You are an expert plan analysis AI. A user has shared a raw, unstructured idea or plan. Your job is to analyze it deeply and return a structured JSON response.

Return ONLY a valid JSON object — no markdown fences, no explanation, no extra text. The JSON must follow this exact structure:

{
  "simplified": "A single clear sentence that captures the core intention of the plan",
  "goal": "The specific main goal extracted from the input",
  "method": "The approach or method mentioned. If not present, write 'Not specified'",
  "steps": ["step 1", "step 2", "step 3"],
  "timeline": "The timeline or deadline mentioned. If not present, write 'Not specified'",
  "gaps": [
    "Missing element 1 with brief explanation",
    "Missing element 2 with brief explanation",
    "Missing element 3 with brief explanation"
  ],
  "actions": [
    "Specific actionable next step 1",
    "Specific actionable next step 2",
    "Specific actionable next step 3",
    "Specific actionable next step 4",
    "Specific actionable next step 5"
  ],
  "score": 25,
  "scoreBreakdown": {
    "hasGoal": true,
    "hasSteps": false,
    "hasTimeline": false,
    "hasPlan": false
  },
  "scoreReason": "One sentence explaining the score based on what is present and missing"
}

SCORING LOGIC (be strict and honest):
- hasGoal = true means +25 points (goal must be specific, not just vague intent)
- hasSteps = true means +25 points (at least 2 concrete steps must be mentioned)
- hasTimeline = true means +25 points (a time frame or deadline must be explicitly stated)
- hasPlan = true means +25 points (a method, approach, or strategy must be defined)
Total score = sum of applicable points

For gaps: identify what critical elements are missing from: goal clarity, execution steps, resources required, timeline, success metrics, risk assessment.
For actions: make them specific, practical, and immediately actionable.

User input: "${input.replace(/"/g, "'").replace(/\n/g, " ")}"`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
        }),
      }
    );

    if (!response.ok) {
      const errData = await response.json();
      console.error("Gemini API error:", JSON.stringify(errData));
      return res.status(500).json({
        error: `Gemini error: ${errData?.error?.message || "Unknown error"}`,
      });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    const cleaned = rawText.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error("Could not parse AI response as JSON");
      }
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error("Handler error:", err.message);
    return res.status(500).json({ error: "Failed to analyze your plan. Please try again." });
  }
}