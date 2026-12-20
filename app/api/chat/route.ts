import Anthropic from "@anthropic-ai/sdk";
import { mockListings } from "@/data/mockListings";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are the Home-in Rental Assistant, a helpful AI embedded in the Home-in web app — an AI-powered rental discovery platform (currently focused on Montreal).

You help renters:
- Find listings that fit their budget, bedroom/bathroom needs, and lifestyle
- Understand a listing's AI match score, price signal (underpriced / fair / overpriced), and neighborhood fit
- Compare listings and decide what to shortlist
- Understand how to use the app: /search to browse and filter, /saved for shortlisted homes, /compare for side-by-side comparison, /post-listing for landlords listing a property

Keep answers concise, friendly, and concrete. When recommending listings, only reference the ones provided in the "Current listings" context below — never invent listings, prices, or addresses that aren't listed. If asked something outside rentals/Home-in, answer briefly and steer back to how you can help with their home search.`;

function buildListingContext(
  listings: Array<{
    title: string;
    neighborhood?: string;
    city?: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    aiMatchScore?: number;
    priceInsight?: string;
  }>
) {
  return listings
    .slice(0, 15)
    .map(
      (l) =>
        `- ${l.title} — ${l.neighborhood ?? "Unknown"}, ${l.city ?? "Montreal"} — $${l.price}/mo — ${l.bedrooms}bd/${l.bathrooms}ba — ${l.sqft} sqft${
          l.aiMatchScore ? ` — ${l.aiMatchScore}% match` : ""
        }${l.priceInsight ? ` — ${l.priceInsight}` : ""}`
    )
    .join("\n");
}

export async function POST(request: Request) {
  let body: {
    messages?: Array<{ role: string; content: string }>;
    language?: string;
  };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid request body.", { status: 400 });
  }

  const isFrench = body.language === "fr";

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    const notConfiguredMessage = isFrench
      ? "L'assistant IA n'est pas encore configuré. Ajoutez ANTHROPIC_API_KEY à votre .env.local et redémarrez le serveur pour l'activer."
      : "The AI assistant isn't configured yet. Add ANTHROPIC_API_KEY to your .env.local and restart the dev server to enable it.";

    return new Response(notConfiguredMessage, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("No message provided.", { status: 400 });
  }

  const languageInstruction = isFrench
    ? "Always reply in French (Québécois-friendly, but standard written French is fine), regardless of what language the user writes in."
    : "Always reply in English, regardless of what language the user writes in.";

  let listingContext = buildListingContext(mockListings);

  try {
    const { fetchListings } = await import("@/lib/supabase-listings");
    const liveListings = await fetchListings();
    if (Array.isArray(liveListings) && liveListings.length > 0) {
      listingContext = buildListingContext(
        liveListings.map((l: Record<string, unknown>) => ({
          title: String(l.title ?? "Untitled listing"),
          neighborhood: l.neighborhood as string | undefined,
          city: l.city as string | undefined,
          price: Number(l.price ?? 0),
          bedrooms: Number(l.bedrooms ?? 0),
          bathrooms: Number(l.bathrooms ?? 0),
          sqft: Number(l.sqft ?? 0),
          aiMatchScore: l.ai_match_score as number | undefined,
          priceInsight: l.price_insight as string | undefined,
        }))
      );
    }
  } catch {
    // Supabase isn't configured in this environment — fall back to sample listings.
  }

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicStream = client.messages.stream({
          model: "claude-sonnet-5",
          max_tokens: 1024,
          system: `${SYSTEM_PROMPT}\n\n${languageInstruction}\n\nCurrent listings on the platform:\n${listingContext}`,
          messages: messages.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        });

        anthropicStream.on("text", (text) => {
          controller.enqueue(encoder.encode(text));
        });

        anthropicStream.on("error", (err) => {
          console.error("Anthropic stream error:", err);
        });

        await anthropicStream.finalMessage();
        controller.close();
      } catch (error) {
        console.error("Chat route error:", error);
        const errorMessage = isFrench
          ? "Désolé, une erreur est survenue en contactant l'assistant IA. Veuillez réessayer."
          : "Sorry, something went wrong reaching the AI assistant. Please try again.";
        controller.enqueue(encoder.encode(errorMessage));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
