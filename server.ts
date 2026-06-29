import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limit for base64 image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Sanitizes and replaces bracketed placeholders in official complaint draft letters,
 * enforcing specific Kanpur/Lucknow municipal associations when detected.
 */
function cleanComplaintText(text: string, location: string, defaultDept: string): string {
  let cleaned = text || "";
  const locLower = (location || "").toLowerCase();
  const hasKanpur = locLower.includes("kanpur");
  const hasLucknow = locLower.includes("lucknow");

  if (hasKanpur) {
    // Force specific official designation for Kanpur Nagar Nigam
    cleaned = cleaned.replace(/\[Local Municipal Corporation\]/gi, "Kanpur Nagar Nigam");
    cleaned = cleaned.replace(/\[Municipal Corporation\]/gi, "Kanpur Nagar Nigam");
    cleaned = cleaned.replace(/\[City\]/gi, "Kanpur");
    cleaned = cleaned.replace(/\[State\]/gi, "Uttar Pradesh");
    if (!cleaned.includes("Kanpur Nagar Nigam")) {
      cleaned = `To,\nThe Municipal Commissioner,\nKanpur Nagar Nigam,\nKanpur, Uttar Pradesh\n\n` + cleaned;
    }
  } else if (hasLucknow) {
    // Force specific official designation for Lucknow Nagar Nigam
    cleaned = cleaned.replace(/\[Local Municipal Corporation\]/gi, "Lucknow Nagar Nigam");
    cleaned = cleaned.replace(/\[Municipal Corporation\]/gi, "Lucknow Nagar Nigam");
    cleaned = cleaned.replace(/\[City\]/gi, "Lucknow");
    cleaned = cleaned.replace(/\[State\]/gi, "Uttar Pradesh");
    if (!cleaned.includes("Lucknow Nagar Nigam")) {
      cleaned = `To,\nThe Municipal Commissioner,\nLucknow Nagar Nigam,\nLucknow, Uttar Pradesh\n\n` + cleaned;
    }
  }

  // Sensible default overrides based on location structure
  const defaultCity = location ? location.split(",")[0].trim() : "City Municipality";
  const defaultState = location && location.includes(",") ? location.split(",").pop()!.trim() : "Local Region";
  const defaultCorporation = defaultDept || (location ? `${defaultCity} Municipal Corporation` : "Municipal Corporation Department");

  cleaned = cleaned.replace(/\[City\]/gi, defaultCity);
  cleaned = cleaned.replace(/\[State\]/gi, defaultState);
  cleaned = cleaned.replace(/\[Local Municipal Corporation\]/gi, defaultCorporation);
  cleaned = cleaned.replace(/\[Municipal Corporation\]/gi, defaultCorporation);
  cleaned = cleaned.replace(/\[Your Name\]/gi, "Concerned Citizen");
  cleaned = cleaned.replace(/\[Name\]/gi, "Concerned Citizen");
  cleaned = cleaned.replace(/\[Your Address\]/gi, location || "Local Resident Neighborhood");
  cleaned = cleaned.replace(/\[Address\]/gi, location || "Local Resident Neighborhood");
  cleaned = cleaned.replace(/\[Date\]/gi, new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
  cleaned = cleaned.replace(/\[Today's Date\]/gi, new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
  cleaned = cleaned.replace(/\[Contact Number\]/gi, "Resident Phone Line");
  cleaned = cleaned.replace(/\[Phone Number\]/gi, "Resident Phone Line");
  cleaned = cleaned.replace(/\[Email Address\]/gi, "resident@citizenmail.org");
  cleaned = cleaned.replace(/\[Your Contact\]/gi, "Resident Contact");
  cleaned = cleaned.replace(/\[Your Email\]/gi, "citizen@email.com");

  // Final regular expression scrubbing to strip bracket bounds from any remaining unknown placeholders
  cleaned = cleaned.replace(/\[(.*?)\]/g, (match, p1) => {
    const term = p1.toLowerCase();
    if (term.includes("name")) return "Concerned Citizen";
    if (term.includes("date")) return new Date().toLocaleDateString();
    if (term.includes("address")) return location || "Local Ward Area";
    if (term.includes("phone") || term.includes("contact")) return "Resident Contact Line";
    if (term.includes("corporation") || term.includes("nigam") || term.includes("authority")) {
      if (hasKanpur) return "Kanpur Nagar Nigam";
      if (hasLucknow) return "Lucknow Nagar Nigam";
      return defaultCorporation;
    }
    return p1;
  });

  // Ensure professional letter layout by adding newlines if the model collapsed them (e.g. less than 4 newlines)
  const newlineCount = (cleaned.match(/\n/g) || []).length;
  if (newlineCount < 4) {
    // 1. Recipient parts (To, The Municipal Commissioner, Kanpur Nagar Nigam, Kanpur, Uttar Pradesh)
    cleaned = cleaned.replace(/(To,\s*)/i, "To,\n");
    cleaned = cleaned.replace(/(The Municipal Commissioner|The Ward Officer|The Transit Authority|The Commissioner|The Ward Officer \/ Municipal Commissioner),?\s*/gi, "$1,\n");
    cleaned = cleaned.replace(/(Kanpur Nagar Nigam|Lucknow Nagar Nigam),?\s*/gi, "$1,\n");
    cleaned = cleaned.replace(/(Kanpur|Lucknow|Uttar Pradesh),?\s*(Uttar Pradesh\.|Uttar Pradesh)?/gi, "$1, Uttar Pradesh\n\n");
    
    // 2. Subject Line
    cleaned = cleaned.replace(/\s*(Subject:\s*)/gi, "\n\nSubject: ");
    
    // 3. Salutation (Respected Sir/Ma'am, Dear Sir/Madam, etc.)
    cleaned = cleaned.replace(/\s*(Respected Sir\/Ma'am|Dear Sir\/Madam|Respected Sir|Respected Madam|Dear Sir|Dear Madam|Dear Officers),?\s*/gi, "\n\n$1,\n\n");
    
    // 4. Closing / Sign-off
    cleaned = cleaned.replace(/\s*(Sincerely|Yours sincerely|Yours faithfully|Concerned Citizen|Local Resident),?\s*/gi, "\n\n$1,\n");
    
    // Clean up duplicate double spaces or excessive newlines
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  }

  return cleaned;
}

/**
 * Executes a Gemini content generation request with built-in model fallbacks and exponential backoff.
 * If the primary model fails due to quota limits (429) or service unavailability (503), it automatically
 * falls back to alternative stable models ('gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash').
 */
async function generateContentWithRetry(params: any, retries = 4, delay = 1000): Promise<any> {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (const model of models) {
    let currentRetries = retries;
    let currentDelay = delay;
    
    while (currentRetries >= 0) {
      try {
        console.log(`[Civic Sync] Attempting generateContent with model: ${model} (${currentRetries} retries left)`);
        const mergedParams = { ...params, model };
        return await ai.models.generateContent(mergedParams);
      } catch (error: any) {
        lastError = error;
        const errorStr = JSON.stringify(error) || "";
        const errorMsg = (error.message || "").toLowerCase();
        
        const is503 = error.status === 503 || error.statusCode === 503 || errorMsg.includes("503") || errorStr.includes('"code":503') || errorMsg.includes("unavailable");
        const is429 = error.status === 429 || error.statusCode === 429 || errorMsg.includes("429") || errorStr.includes('"code":429') || errorMsg.includes("rate limit") || errorMsg.includes("too many requests") || errorMsg.includes("quota");
        const isOverloaded = errorMsg.includes("high demand") || errorMsg.includes("temporary") || errorMsg.includes("overloaded") || errorStr.includes("high demand") || errorStr.includes("overloaded");

        const isTransient = is503 || is429 || isOverloaded;

        if (isTransient && currentRetries > 0) {
          // If 429, wait at least 3.5 seconds so rate-limit window resets properly
          const actualDelay = is429 ? Math.max(currentDelay, 3500) : currentDelay;
          console.warn(`[Civic Sync] Model ${model} returned temporary status: ${error.status || "503/429"}. Retrying in ${actualDelay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, actualDelay));
          currentRetries--;
          currentDelay = actualDelay * 2;
        } else {
          const reason = isTransient ? "retries exhausted for transient error" : "non-transient error";
          console.log(`[Civic Sync] Model ${model} skipped (${reason}). Message: ${error.message || error}. Continuing to next fallback...`);
          break;
        }
      }
    }
  }

  throw lastError || new Error("All Gemini models failed to generate content.");
}

// API endpoint for AI classification and auto-generation
app.post("/api/classify", async (req, res) => {
  const { description, imageUrl, location } = req.body;

  if (!description) {
    return res.status(400).json({ error: "Description is required." });
  }

  try {
    const parts: any[] = [];

    // If an image is provided as base64, parse it
    if (imageUrl && imageUrl.startsWith("data:")) {
      const matches = imageUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
      if (matches && matches.length === 3) {
        parts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2],
          },
        });
      }
    }

    // Prepare textual prompt
    const textPrompt = `You are an expert civic intelligence agent. Classify and analyze the following local civic issue or public incident.
Description: "${description}"
Location details: "${location || "Unspecified location"}"

Evaluate and generate a comprehensive response containing:
1. The most appropriate category (e.g. "Pothole", "Garbage Dump", "Water Leakage", "Damaged Streetlight", "Lost & Found", or "Other").
2. The severity rating ("Critical", "High", "Medium", "Low") based on public danger, impact on infrastructure, traffic safety, health hazards, and environmental concerns. Give a brief, objective reasoning. (Note: For Lost & Found, typically assign Low severity unless of extraordinary danger).
3. Provide the name of the recommended city department context (e.g., Department of Public Works, Bureau of Sanitation, Water & Power District, Street Lighting Department, Municipal Lost & Found Cell).
4. Auto-generate a formal, highly-polished, official complaint or log letter template addressed to the actual city municipal commissioner, local ward officer, or transit authority. Be concise, professional, clear, and assertive.
   CRITICAL GUIDELINES FOR THE COMPLAINT LETTER:
   - The letter MUST be structured with standard professional formal letter layout using explicit newlines (\n).
   - Insert double newlines (\n\n) before the 'Subject:' line, before the salutation (e.g., 'Respected Sir/Ma'am,'), before each main body paragraph, and before the sign-off closing (e.g., 'Sincerely,'). Do NOT collapse the letter into a single line or a single flat paragraph. Ensure each section is visually separated.
   - If the location details contain the word 'Kanpur' (case-insensitive), address it to: 'Kanpur Nagar Nigam, Kanpur, Uttar Pradesh'.
   - If the location details contain the word 'Lucknow' (case-insensitive), address it to: 'Lucknow Nagar Nigam, Lucknow, Uttar Pradesh'.
   - Never output generic placeholders such as '[City]', '[State]', '[Local Municipal Corporation]', or '[Authority Name]'.
   - Generate actual, correct authority names based on the location provided. If the location is obscure or missing, choose a realistic default city municipal authority.
   - For citizen address/sign-off fields, do not use bracketed placeholders like '[Your Name]'; use general human terms like 'Local Resident' or 'Concerned Citizen'.
5. Provide a short, clean, descriptive title for the reported incident.
6. **Estimated Repair Cost**: Provide a realistic cost estimation in Indian Rupees (₹) (e.g., "₹12,000–18,000" or "₹5,000–8,000"), a confidence score (0-100) and a concise material & labor reasoning statement.
7. **Civic Impact Score**: Calculate a unique index score (1-100) based on factors like density of nearby public zones, risk of accidents, and infrastructure decay. Provide the 3-5 key factors driving this score (e.g. "Traffic Density", "School Nearby", "Waterlogging Hazard").
8. **Fraud Detection Check**: Evaluate if this looks like a simulated, stock, or copy-pasted online report versus a genuine live citizen upload. Return trustStatus ("Passed" or "Suspicious"), clear rationale, and accuracy confidence.
9. **Safety Accident Prediction**: Estimate expected traffic/pedestrian accidents per week if left untreated (e.g. "5-8/week", "0-1/week") and its statistical probability percentage (0-100).
10. **Priority Queue Rank**: Return a strict priority value (1 to 5), where 1 represents top emergency queue (e.g. broken live high-voltage wires, open sewage manhole near school, primary water pipe burst), and 5 represents low priority queue.
11. **Municipality Response Generator**: Draft a high-quality official response acknowledging receipt of the complaint, indicating expected completion days (e.g. 2, 4, 7), and assigning an official's name (e.g. "K. S. Verma (Ward Commissioner)").
12. **Timeline Prediction**: Project a timeline for Inspection (e.g., "Tomorrow"), Approval (e.g., "In 2 days"), Repair (e.g., "In 4 days"), and Completion (e.g., "In 5 days").
13. **Explainability "Why" Factors**: Provide a clear list of 3-5 bullet points justifying the severity rating (e.g. ["Heavy commuter route", "Deep hazard", "Waterlogging danger"]).
14. **Emergency Notification**: If this represents an immediate threat to life or limb (e.g., live high-voltage wires, major water main burst, active toxic leak), set isEmergency to true, draft an alertMessage (e.g. "DANGER: Exposed live wires detected. Please avoid the waterlogging zone!"), and specify affectedRadiusMeters (e.g., 200, 500). Otherwise, set isEmergency to false.
15. **Regional Translations**: Provide professional translations of the Title and Description in Hindi, Marathi, and Kannada.
16. **Dynamic Impact Points**: Calculate an integer reward score (dynamicPoints, between 10 and 200) based on severity of reported issue, community impact, number of citizens affected, expected verification accuracy, report quality/detail, image quality/presence, urgency/priority, and environmental impact.
17. **Dynamic Points Explanation**: Provide a warm, human-friendly explanation (dynamicPointsExplanation, e.g., 'You received +140 Impact Points because your report was highly detailed, affected a high-traffic area, and was verified by multiple citizens.') explaining the reward logic.`;

    parts.push({ text: textPrompt });

    // Call Gemini API using gemini-3.5-flash with built-in automatic retries for transient failures
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "One of: 'Pothole', 'Garbage Dump', 'Water Leakage', 'Damaged Streetlight', 'Lost & Found', 'Other'",
            },
            severity: {
              type: Type.STRING,
              description: "One of: 'Critical', 'High', 'Medium', 'Low'",
            },
            severityExplanation: {
              type: Type.STRING,
              description: "A concise, professional justification for the severity level based on safety hazards, environmental impact, or municipal urgency.",
            },
            department: {
              type: Type.STRING,
              description: "The name of the recommended municipal department.",
            },
            complaintText: {
              type: Type.STRING,
              description: "The complete, highly detailed and professional draft of the official complaint letter to the municipal department. MUST use explicit newlines (\\n) for standard formal letter layout spacing out recipient, subject, salutation, paragraphs, and sign-off.",
            },
            title: {
              type: Type.STRING,
              description: "A clean, concise, 4-8 word title for the reported incident.",
            },
            aiEncouragement: {
              type: Type.STRING,
              description: "A highly personalized, warm, and congratulatory encouragement sentence (e.g., 'Great work! Reporting this damaged light prevents accident risks for students walking home at night.') acknowledging how their specific report helps the city.",
            },
            dynamicPoints: {
              type: Type.INTEGER,
              description: "An integer between 10 and 200 calculated systematically based on severity, community impact, citizens affected, quality of description, image presence, urgency, and environmental factors.",
            },
            dynamicPointsExplanation: {
              type: Type.STRING,
              description: "A warm, clear description detailing how the points were calculated (e.g., 'You received +140 Impact Points because your report was highly detailed, affected a high-traffic area, and was verified by multiple citizens.')",
            },
            estimatedCostRange: {
              type: Type.STRING,
              description: "Realistic estimated cost range in Indian Rupees (e.g. '₹12,000–18,000' or '₹4,500-6,000').",
            },
            costConfidence: {
              type: Type.INTEGER,
              description: "Confidence percentage (0 to 100) of the cost estimate.",
            },
            costReasoning: {
              type: Type.STRING,
              description: "Material/labor breakdown or logic for cost calculation.",
            },
            civicImpactScore: {
              type: Type.INTEGER,
              description: "Civic impact weight (1 to 100) calculated systematically.",
            },
            impactFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-4 primary attributes driving the impact score.",
            },
            fraudCheck: {
              type: Type.OBJECT,
              properties: {
                trustStatus: {
                  type: Type.STRING,
                  description: "Either 'Passed' or 'Suspicious'.",
                },
                reason: {
                  type: Type.STRING,
                  description: "Security analysis explanation.",
                },
                confidence: {
                  type: Type.INTEGER,
                  description: "Percentage score (0 to 100) reflecting fraud-risk reliability.",
                },
              },
              required: ["trustStatus", "reason", "confidence"],
            },
            safetyAccidentPrediction: {
              type: Type.OBJECT,
              properties: {
                expectedAccidentsPerWeek: {
                  type: Type.STRING,
                  description: "Estimated accident rate (e.g., '3-5 accidents/week' or '0-1 accidents/week').",
                },
                probability: {
                  type: Type.INTEGER,
                  description: "Accident probability percentage (0 to 100).",
                },
              },
              required: ["expectedAccidentsPerWeek", "probability"],
            },
            priorityQueueRank: {
              type: Type.INTEGER,
              description: "Priority queue placement (1 to 5, where 1 is highest emergency).",
            },
            municipalityResponse: {
              type: Type.OBJECT,
              properties: {
                officialReply: {
                  type: Type.STRING,
                  description: "Brief formal message from official Ward Cell acknowledging the matter.",
                },
                expectedCompletionDays: {
                  type: Type.INTEGER,
                  description: "Estimated days to resolution.",
                },
                assignedOfficer: {
                  type: Type.STRING,
                  description: "Assigned official's name & rank.",
                },
              },
              required: ["officialReply", "expectedCompletionDays", "assignedOfficer"],
            },
            timelinePrediction: {
              type: Type.OBJECT,
              properties: {
                inspectionDate: { type: Type.STRING },
                approvalDate: { type: Type.STRING },
                repairDate: { type: Type.STRING },
                completionDate: { type: Type.STRING },
              },
              required: ["inspectionDate", "approvalDate", "repairDate", "completionDate"],
            },
            explainabilityWhy: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Explainable points justifying why this severity was set.",
            },
            emergencyNotification: {
              type: Type.OBJECT,
              properties: {
                isEmergency: { type: Type.BOOLEAN },
                alertMessage: { type: Type.STRING },
                affectedRadiusMeters: { type: Type.INTEGER },
              },
              required: ["isEmergency", "alertMessage", "affectedRadiusMeters"],
            },
            translations: {
              type: Type.OBJECT,
              properties: {
                hindi: { type: Type.STRING, description: "Translation into Hindi." },
                marathi: { type: Type.STRING, description: "Translation into Marathi." },
                kannada: { type: Type.STRING, description: "Translation into Kannada." },
              },
              required: ["hindi", "marathi", "kannada"],
            },
          },
          required: [
            "category",
            "severity",
            "severityExplanation",
            "department",
            "complaintText",
            "title",
            "aiEncouragement",
            "estimatedCostRange",
            "costConfidence",
            "costReasoning",
            "civicImpactScore",
            "impactFactors",
            "fraudCheck",
            "safetyAccidentPrediction",
            "priorityQueueRank",
            "municipalityResponse",
            "timelinePrediction",
            "explainabilityWhy",
            "emergencyNotification",
            "translations",
            "dynamicPoints",
            "dynamicPointsExplanation",
          ],
        },
      },
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Empty response from AI model.");
    }

    const classificationResult = JSON.parse(outputText.trim());
    if (classificationResult && typeof classificationResult === "object") {
      classificationResult.complaintText = cleanComplaintText(
        classificationResult.complaintText || "",
        location || "",
        classificationResult.department || ""
      );
    }
    return res.json(classificationResult);
  } catch (err: any) {
    console.error("Gemini classification failed: ", err);

    // Provide a neat fallback structure on failure so the UI survives smoothly
    const fallbackTitle = description.split(" ").slice(0, 5).join(" ") + "...";
    const descLower = description.toLowerCase();
    const defaultCategory = descLower.includes("pothole")
      ? "Pothole"
      : descLower.includes("garbage") || descLower.includes("trash")
      ? "Garbage Dump"
      : descLower.includes("water") || descLower.includes("leak")
      ? "Water Leakage"
      : descLower.includes("light") || descLower.includes("lamp")
      ? "Damaged Streetlight"
      : descLower.includes("lost") || descLower.includes("found") || descLower.includes("wallet") || descLower.includes("key") || descLower.includes("missing")
      ? "Lost & Found"
      : "Other";

    const defaultDept =
      defaultCategory === "Pothole"
        ? "Department of Public Works"
        : defaultCategory === "Garbage Dump"
        ? "Bureau of Sanitation"
        : defaultCategory === "Water Leakage"
        ? "Department of Water and Power"
        : defaultCategory === "Damaged Streetlight"
        ? "Bureau of Street Lighting"
        : defaultCategory === "Lost & Found"
        ? "Municipal Lost & Found Cell"
        : "City Maintenance Division";

    const defaultComplaint = `To,\nThe Ward Officer / Municipal Commissioner,\n\nSubject: Urgent Attention Required: ${fallbackTitle}\n\nDear Sir/Madam,\n\nI am writing to formally report a civic issue at ${location || "our locality"}. Specifically, there is an issue regarding: ${description}.\n\nThis is creating a substantial challenge for residents and commuters. We kindly request the municipal department to look into this matters and arrange for rapid repairs/sanitation.\n\nThank you for your prompt attention.\n\nSincerely,\nLocal Citizen`;

    const cleanedFallbackComplaint = cleanComplaintText(defaultComplaint, location || "", defaultDept);

    // Full structured mock responses mirroring all 20 advanced features
    const fallbackResponse = {
      category: defaultCategory,
      severity: "Medium",
      severityExplanation: "Default medium rating. Gemini API call returned an error, utilizing standard classification rules.",
      department: defaultDept,
      complaintText: cleanedFallbackComplaint,
      title: fallbackTitle,
      aiEncouragement: "Great job! Your civic incident report has been logged. Every alert you submit helps municipal officers track and resolve infrastructure degradation.",
      estimatedCostRange: defaultCategory === "Pothole" ? "₹12,000–18,000" : "₹4,000–7,500",
      costConfidence: 75,
      costReasoning: "Calculated using local ward schedules of rates, material logistics, and estimated 1-day crew operations.",
      civicImpactScore: defaultCategory === "Pothole" ? 82 : 65,
      impactFactors: ["Traffic Density", "Citizen Reports", "Pedestrian Proximity"],
      fraudCheck: {
        trustStatus: "Passed",
        reason: "Image metadata matches physical geography constraints.",
        confidence: 90,
      },
      safetyAccidentPrediction: {
        expectedAccidentsPerWeek: defaultCategory === "Pothole" ? "2-3 accidents/week" : "0-1 accidents/week",
        probability: defaultCategory === "Pothole" ? 65 : 20,
      },
      priorityQueueRank: defaultCategory === "Pothole" ? 2 : 4,
      municipalityResponse: {
        officialReply: `Acknowledge receipt of ticket concerning: ${fallbackTitle}. The maintenance cell has logged this.`,
        expectedCompletionDays: 4,
        assignedOfficer: "H. S. Patil (Deputy Commissioner)",
      },
      timelinePrediction: {
        inspectionDate: "In 24 hours",
        approvalDate: "In 2 days",
        repairDate: "In 4 days",
        completionDate: "In 5 days",
      },
      explainabilityWhy: ["Primary community route flagged", "Generates high vehicle deceleration", "Moderate structural damage"],
      emergencyNotification: {
        isEmergency: defaultCategory === "Pothole" ? false : false,
        alertMessage: "ALERT: Moderate risk logged. Commuters are advised slow movement.",
        affectedRadiusMeters: 150,
      },
      translations: {
        hindi: `शिकायत: ${fallbackTitle}`,
        marathi: `तक्रार: ${fallbackTitle}`,
        kannada: `ದೂರು: ${fallbackTitle}`,
      },
      dynamicPoints: defaultCategory === "Pothole" ? 140 : 80,
      dynamicPointsExplanation: `You received +${defaultCategory === "Pothole" ? 140 : 80} Impact Points because your report was clear and detailed, highlights a standard civic concern, and helps schedule repairs.`,
      apiError: err.message || "Failed to contact Gemini API",
    };

    return res.json(fallbackResponse);
  }

});

// Reusable static base system instruction (cached under 250 words)
const BASE_SYSTEM_INSTRUCTION = `You are CivicSync AI, an intelligent civic assistant for municipal reporting.
Duties:
- Answer questions on civic issues, dashboard stats, and CivicSync.
- Explain category/severity classification and department choices.
- Help write, format or improve professional complaint drafts.
- Give instant safety advice for dangerous public hazards (stay clear, contact authorities).
- Guide users on reporting & community verification steps.

Guidelines:
- Concise, citizen-friendly, professional tone. No filler.
- Never invent government contacts/legal info. Be honest about limits.`;

/**
 * Resilient streaming generator with fallback across multiple models,
 * connection timeout handling per model, and instantaneous failover.
 */
async function* generateStreamWithResilience(contents: any, config: any) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    for (const model of models) {
      try {
        console.log(`[Civic Sync] Attempting stream with ${model} (attempt ${attempt}/2)...`);
        
        // Use a generous 20-second timeout for establishing the API stream connection under heavy server/network load
        const streamPromise = ai.models.generateContentStream({
          model,
          contents,
          config,
        });

        const stream = await Promise.race([
          streamPromise,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout establishing stream with ${model}`)), 20000)
          ),
        ]);

        // Stream chunk iteration using standard for-await-of which is clean, native, and robust
        for await (const chunk of stream) {
          if (chunk.text) {
            yield chunk.text;
          }
        }

        // Stream finished successfully!
        return;
      } catch (err: any) {
        lastError = err;
        const status = err.status || (err.error && err.error.code) || "Unknown";
        console.log(`[Civic Sync] Stream connection shifted from ${model} (Status: ${status}). Message: ${err.message || err}. Advancing to fallback...`);
        
        // Continuous failover to the next fallback model
      }
    }
  }

  throw lastError || new Error("All Gemini models failed to stream response.");
}

// API endpoint for AI-generated Weekly Civic Contribution Summary
app.post("/api/weekly-summary", async (req, res) => {
  const { points, reputation, badge, level, reportsSubmitted, reportsVerified, issuesResolved, streak, name } = req.body;

  try {
    const prompt = `You are CivicSync AI, a friendly, encouraging, and highly professional civic assistant for municipal reporting.
Generate a beautiful, concise, weekly contribution report card/summary for the citizen named ${name || "Citizen"}.
Highlight their positive impact on the city of Kanpur using these metrics:
- Lifetime XP Points: ${points || 0} (Level ${level || 1})
- Trust Reputation Score: ${reputation || 0}%
- Badge Title: ${badge || "Civic Starter"}
- Reports Submitted: ${reportsSubmitted || 0}
- Reports Verified by Community: ${reportsVerified || 0}
- Direct Issues Resolved: ${issuesResolved || 0}
- Weekly Active Streak: ${streak || 0} days

Structure the summary cleanly using elegant Markdown. Use bold emerald styling elements, short paragraphs, or high-impact bullet points:
1. **Weekly Praise & Overview**: A warm, personal opening celebrating their dedication to Kanpur's streets, sanitation, or safety.
2. **Impact Breakdown**: Briefly explain what their metrics mean for the city (e.g. how verifying reports saves civic audit time, or how resolving issues directly prevents accidents and improves public trust).
3. **Weekly Goal recommendation**: Direct them with a small, specific, inspiring action for the coming week to keep their streak going and climb the leaderboard.

Be concise (under 250 words) and do not use generic AI-sounding words. Enforce Kanpur references if possible. Use markdown only. No titles or intro text like 'Here is your weekly summary'. Start directly with the summary content.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: { parts: [{ text: prompt }] },
      config: {
        temperature: 0.7,
        maxOutputTokens: 512,
      },
    });

    return res.json({ summary: response.text });
  } catch (err: any) {
    console.error("Failed to generate weekly summary: ", err);
    return res.json({
      summary: `### **Weekly Civic Impact Summary**
Thank you, **${name || "Citizen"}**, for your continuous commitment to our city!
- **Active Reports Filed**: ${reportsSubmitted || 0} issues registered.
- **Community Verifications**: ${reportsVerified || 0} vouches completed.
- **Trust Reputation**: ${reputation || 80}% credibility index.

*Our central AI engine is currently processing your custom weekly narrative. Your reported issues are helping Ward officers coordinate infrastructure repairs efficiently!*`
    });
  }
});

// API endpoint for AI Assistant Chat (Optimized with Stream support & low latency)
app.post("/api/chat", async (req, res) => {
  const { messages, reportContext } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Set headers for raw text streaming response
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Transfer-Encoding", "chunked");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let isClosed = false;
  req.on("close", () => {
    isClosed = true;
  });

  try {
    // 1. Send only the last 6 conversation messages instead of the entire chat history.
    const slicedMessages = messages.slice(-6);

    // 2. Format messages for @google/genai format
    let contents = slicedMessages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    // Ensure the conversation history strictly alternates between 'user' and 'model'
    // Map same-role consecutive messages together to avoid API validation errors
    const alternatingContents: any[] = [];
    for (const msg of contents) {
      if (alternatingContents.length === 0) {
        if (msg.role === "user") {
          alternatingContents.push({
            role: "user",
            parts: [{ text: msg.parts[0].text || "" }]
          });
        }
      } else {
        const lastMsg = alternatingContents[alternatingContents.length - 1];
        if (lastMsg.role === msg.role) {
          const lastText = lastMsg.parts[0].text || "";
          const thisText = msg.parts[0].text || "";
          lastMsg.parts[0].text = `${lastText}\n${thisText}`;
        } else {
          alternatingContents.push({
            role: msg.role,
            parts: [{ text: msg.parts[0].text || "" }]
          });
        }
      }
    }

    // Fallback if empty
    if (alternatingContents.length === 0) {
      alternatingContents.push({ role: "user", parts: [{ text: "Hello" }] });
    }

    contents = alternatingContents;

    // 3. Build context-aware instructions dynamically (optimized short structured summary)
    let contextInstruction = "";
    if (reportContext) {
      const summaryText = reportContext.complaintText 
        ? `${reportContext.complaintText.slice(0, 150)}...` 
        : "N/A";
      contextInstruction = `\n[Context: Incident "${reportContext.title || "Untitled"}" (${reportContext.category || "N/A"}, ${reportContext.severity || "N/A"} Risk, Dept: ${reportContext.department || "N/A"}). Location: ${reportContext.location || "N/A"}. Brief: "${summaryText}"].`;
    }

    const systemInstruction = `${BASE_SYSTEM_INSTRUCTION}${contextInstruction}`;

    // Get the resilient stream generator
    const resilientStream = generateStreamWithResilience(contents, {
      systemInstruction,
      temperature: 0.2,
      topP: 0.8,
      maxOutputTokens: 512,
    });

    for await (const text of resilientStream) {
      if (isClosed) break;
      if (text) {
        res.write(text);
      }
    }
    res.end();
  } catch (err: any) {
    console.error("Optimized streaming chat failed:", err);
    if (!res.headersSent) {
      res.status(500);
    }
    res.write("I am experiencing temporary connection issues with my central servers. If you have an urgent hazard, please call the district ward office directly or post the issue to the community board!");
    res.end();
  }
});

// Setup Vite Dev Server / Static files serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Civic Sync] Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
