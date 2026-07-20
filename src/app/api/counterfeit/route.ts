// ═══════════════════════════════════════════════════════════════
// POST /api/counterfeit
// Vision analysis for Indian currency notes using OpenRouter (Free Vision Models)
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";

const CURRENCY_ANALYSIS_PROMPT = `You are an expert forensic analyst specialising in Indian currency note authentication for the Reserve Bank of India (RBI). Analyze this image and determine if this appears to be a genuine or counterfeit Indian currency note.

Examine the following security features carefully:

**DENOMINATION & SERIAL:**
- Identify the exact denomination (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000 or other) from the image.
- Extract the exact serial number visible on the note. Do not make this up. If it is blurry, say "blurry".

**SECURITY FEATURES TO CHECK:**
1. Security Thread — Should be embedded (not printed), show "भारत" and "RBI" alternately
2. Watermark — Gandhi portrait + electrotype denomination watermark should be clear
3. See-through Register — Denomination numeral should align perfectly front/back
4. Color-Shifting Ink — Number in bottom-right should shift green→blue/blue→green on tilt
5. Intaglio Printing — RBI seal, Guarantee clause, Governor's signature should feel raised
6. Microprinting — "भारत" and "RBI" in tiny letters should be visible on security thread
7. Fluorescence — Ink should not glow under UV (visible notes are suspicious)
8. Bleed Lines — Color bands on edges
9. Identification Mark — Intaglio mark for visually impaired
10. Year of Printing — Must be visible on reverse
11. Paper Quality — Genuine notes use cotton-based paper with special feel
12. Governor's Signature — Must be authentic RBI Governor's signature
13. RBI Seal — Precise positioning and clarity

**RESPONSE FORMAT — Return ONLY a valid JSON object, nothing else:**
{
  "denomination": "₹100", 
  "serialNumber": "extracted serial or null",
  "isGenuine": false,
  "confidence": 87,
  "verdict": "SUSPECTED COUNTERFEIT" or "LIKELY GENUINE" or "INCONCLUSIVE",
  "overallRiskScore": 87,
  "securityChecks": [
    { "feature": "Security Thread", "status": "FAIL", "detail": "Thread appears printed on paper surface rather than embedded through it" },
    { "feature": "Watermark", "status": "FAIL", "detail": "Gandhi watermark shows insufficient opacity gradient — appears printed" },
    { "feature": "Color-Shift Ink", "status": "PASS", "detail": "Optically variable ink shows normal color shift" },
    { "feature": "Intaglio Printing", "status": "UNKNOWN", "detail": "Cannot determine tactile feel from image alone" },
    { "feature": "Microprinting", "status": "FAIL", "detail": "Microprint letters appear blurred, consistent with photocopied note" },
    { "feature": "Serial Number", "status": "PASS", "detail": "Serial number format matches RBI conventions for this series" }
  ],
  "counterfeitIndicators": [
    "List specific suspicious features you detected"
  ],
  "legitimacyIndicators": [
    "List features that appear genuine"
  ],
  "recommendation": "Specific action for the officer to take",
  "alertLevel": "HIGH" or "MEDIUM" or "LOW",
  "analysisNotes": "Additional forensic observations about this specific note"
}

Be absolutely precise about what you observe in THIS exact image. Read the actual serial number and denomination from the pixels. If the image is not of Indian currency, set denomination to null and verdict to "NOT CURRENCY". Output ONLY JSON.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY not configured. Add it to .env to enable OpenRouter analysis." },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image too large. Max 10MB." }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    // OpenRouter API call
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "SentinelAI"
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-nano-12b-v2-vl:free", // OpenRouter free vision model
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: CURRENCY_ANALYSIS_PROMPT
              },
              {
                type: "image_url",
                image_url: {
                  url: dataUri
                }
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter error:", response.status, errorText);
      if (response.status === 429) {
        return NextResponse.json({ error: "OpenRouter Rate Limit Exceeded. Please try again in a few moments." }, { status: 429 });
      }
      return NextResponse.json({ error: `OpenRouter API error (${response.status})` }, { status: 500 });
    }

    const result = await response.json();
    const rawText = result.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    let analysis: Record<string, unknown>;
    try {
      const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/) ||
                        rawText.match(/(\{[\s\S]*\})/);
      const jsonStr = jsonMatch ? jsonMatch[1] : rawText;
      analysis = JSON.parse(jsonStr.trim());
    } catch {
      return NextResponse.json({
        error: "Analysis parse error",
        rawResponse: rawText,
        fallback: true,
      }, { status: 200 });
    }

    return NextResponse.json({ success: true, analysis });

  } catch (err: any) {
    console.error("Counterfeit analysis error:", err);
    return NextResponse.json({ error: err.message || "Analysis failed" }, { status: 500 });
  }
}
