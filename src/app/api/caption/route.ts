import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { imageDescription, mood, includeEmoji, hashtagStyle, captionCount } = await req.json();

    if (!imageDescription) {
      return NextResponse.json({ error: "Please describe your photo." }, { status: 400 });
    }

    const captionCountNum = Math.min(Math.max(parseInt(captionCount) || 3, 1), 5);
    const emojiStr = includeEmoji ? "Include 2-4 relevant emojis naturally mixed into the caption." : "Do not use emojis.";

    const moodInstruction =
      mood === "fun"
        ? "Write in a fun, light-hearted, energetic tone. Think good vibes, humor, and excitement."
        : mood === "inspirational"
        ? "Write in an inspirational, uplifting tone. Share a meaningful message or lesson tied to the photo."
        : mood === "professional"
        ? "Write in a professional but authentic tone. Blend polish with genuine personality."
        : mood === "romantic"
        ? "Write in a warm, romantic, intimate tone. Think soft, heartfelt, and emotionally resonant."
        : mood === "mysterious"
        ? "Write in a mysterious, intriguing tone. Keep it short, cryptic, and leave them wanting more."
        : "Write in a relatable, conversational tone. Make the reader feel like they're hearing from a friend.";

    const hashtagStyleInstruction =
      hashtagStyle === "minimal"
        ? "Include exactly 3-5 targeted, niche hashtags at the end."
        : hashtagStyle === "trending"
        ? "Include 8-12 hashtags — mix of trending and niche. Mix popular tags with hidden gems."
        : "Include 5-8 relevant hashtags — balanced between popular and specific.";

    const prompt = `You are an expert Instagram content strategist. Generate ${captionCountNum} distinct, high-engagement Instagram captions for this photo:

**Photo Description:** ${imageDescription}
**Tone:** ${moodInstruction}
**Emoji Style:** ${emojiStr}
**Hashtag Strategy:** ${hashtagStyleInstruction}

Guidelines for each caption:
- Vary the angle/approach for each caption (don't repeat the same angle)
- First line must be a SCROLL-STOPPER — the hook that makes someone stop scrolling
- Keep captions between 100-300 characters for maximum engagement
- For storytelling captions: max 400 characters
- Call-to-action: at least 2 captions should end with a question or prompt for comments
- Use line breaks (\n\n) to separate the hook from the body — this is how top creators format
- Emphasize key words with *asterisks* for subtle italics (Instagram supports this)
- Make each caption unique and memorable

Format your response as a JSON array of caption strings. Return ONLY the JSON array, no labels or explanations.
Example format: ["Caption 1 text...", "Caption 2 text...", "Caption 3 text..."]`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You are a world-class Instagram caption writer. You understand what makes captions go viral — scroll-stopping hooks, authentic voice, strategic line breaks, and perfectly-placed emojis. You've studied what top creators do.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.9,
      max_tokens: 1200,
    });

    const raw = completion.choices[0]?.message?.content;

    if (!raw) {
      return NextResponse.json({ error: "Failed to generate captions." }, { status: 500 });
    }

    // Parse JSON array from response
    let captions: string[] = [];
    try {
      // Strip markdown code fences if present
      const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      captions = JSON.parse(cleaned);
    } catch {
      // Fallback: split by double newlines or numbered items
      captions = raw
        .split(/\n\n|\n(?=\d+\.)/)
        .map((s) => s.replace(/^\d+\.\s*/m, "").trim())
        .filter(Boolean);
    }

    if (!Array.isArray(captions) || captions.length === 0) {
      return NextResponse.json({ error: "Failed to parse captions." }, { status: 500 });
    }

    return NextResponse.json({ captions });
  } catch (error: unknown) {
    console.error("Caption generation error:", error);
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
