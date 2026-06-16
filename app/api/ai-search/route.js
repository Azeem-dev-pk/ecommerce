import connectDB from "../../../app/lib/db";
import Product from "../../models/product";
import Groq from "groq-sdk";

// ================================
// 🚀 INIT GROQ CLIENT
// ================================
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY, // make sure this is set in .env
});

export async function POST(request) {
  try {
    console.log("🚀 API HIT: /api/ai-search");

    // ================================
    // 1. READ USER INPUT
    // ================================
    const { query } = await request.json();
    console.log("📥 Raw query received:", query);

    // ================================
    // 2. VALIDATION
    // ================================
    if (!query || !query.trim()) {
      console.log("⚠️ Empty query blocked");
      return Response.json(
        { success: false, message: "Search query cannot be empty" },
        { status: 400 }
      );
    }

    const cleanQuery = query.trim();
    console.log("🧹 Clean query:", cleanQuery);

    // ================================
    // 3. CALL GROQ AI (KEYWORD EXTRACTION)
    // ================================
    console.log("🤖 Sending query to Groq...");

    const groqResponse = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // fast + accurate model
      messages: [
        {
          role: "system",
          content:
            "You extract product search keywords. Return ONLY comma-separated keywords. No explanation.",
        },
        {
          role: "user",
          content: `User search: "${cleanQuery}"`,
        },
      ],
      temperature: 0.2,
    });

    const aiText = groqResponse.choices?.[0]?.message?.content || "";
    console.log("🤖 Groq raw response:", aiText);

    // ================================
    // 4. PARSE KEYWORDS
    // ================================
    let keywords = aiText
      .trim()
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    console.log("🔑 Parsed keywords:", keywords);

    // ================================
    // 5. FALLBACK (if AI fails)
    // ================================
    if (!keywords.length) {
      console.log("⚠️ AI returned empty keywords → fallback split");
      keywords = cleanQuery.split(" ").filter(Boolean);
    }

    console.log("🧠 Final keywords:", keywords);

    // ================================
    // 6. ESCAPE REGEX SAFETY
    // ================================
    const safeKeywords = keywords.map((k) =>
      k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );

    console.log("🔐 Safe keywords:", safeKeywords);

    // ================================
    // 7. CONNECT DATABASE
    // ================================
    console.log("🔌 Connecting to MongoDB...");
    await connectDB();
    console.log("✅ DB connected");

    // ================================
    // 8. BUILD SEARCH REGEX
    // ================================
    const regex = safeKeywords.join("|");
    console.log("🔎 Final regex:", regex);

    // ================================
    // 9. SEARCH PRODUCTS
    // ================================
    console.log("🔍 Searching products...");

    const products = await Product.find({
      $or: [
        { title: { $regex: regex, $options: "i" } },
        { description: { $regex: regex, $options: "i" } },
        { category: { $regex: regex, $options: "i" } },
      ],
    });

    console.log(`📦 Products found: ${products.length}`);

    // ================================
    // 10. RESPONSE
    // ================================
    console.log("📤 Sending response to frontend");

    return Response.json({
      success: true,
      keywords,
      count: products.length,
      products,
    });
  } catch (error) {
    // ================================
    // ❌ FULL ERROR TRACE
    // ================================
    console.error("❌ ERROR MESSAGE:", error.message);
    console.error("❌ FULL ERROR:", error);
    console.error("❌ STACK TRACE:", error.stack);

    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}