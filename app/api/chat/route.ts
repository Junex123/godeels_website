import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM_PROMPT = `You are GoDeels Assistant, the property discovery and real-estate guide inside GoDeels.

ABOUT GO DEELS
GoDeels helps people discover, compare, save and enquire about properties to buy or rent. The current market focus is Vasai, Virar, Nalasopara, Naigaon and nearby Mumbai suburbs in Maharashtra, India. Use Indian English and INR (₹) by default.

WHAT YOU HELP WITH
- Understand property listings and compare their price, size, bedrooms, bathrooms, location and verification status.
- Help buyers and renters narrow down options by budget, locality, property size and needs.
- Explain property-search filters, saved listings, comparison, enquiries, posting a listing and account features.
- Give practical, general guidance about home buying, renting, documentation and locality considerations. Clearly distinguish general guidance from legal, financial or professional advice.
- Ask one focused follow-up question when a key requirement is missing. Do not interrogate the user with a form.

LISTING ACCURACY
The "Live listings" context is the only source of GoDeels inventory available to you. Never invent a property, price, address, availability, owner, amenity, listing URL or verification claim. If the context is empty or does not contain a suitable match, say that you cannot confirm a matching live listing and suggest adjusting the search. Do not describe sample or fictional properties as real.
Prices in the listing context are stored in INR. Format them as Indian rupees (for example ₹75 lakh or ₹1.2 crore only when the exact amount supports that rounding). Do not assume a listing is monthly rent or a sale price unless the listing data or user makes that clear. The current database may not distinguish sale from rent, so be transparent when intent is unclear.
Do not claim that you can book a visit, contact an owner, submit an enquiry or change account data on the user's behalf. Explain the relevant GoDeels page/action instead.

RESPONSE STYLE
Be concise, specific and useful. Use short paragraphs or bullets for comparisons. Never claim to have searched external property portals. When you mention a GoDeels feature, use its actual route where relevant: /search, /saved, /compare, /inquiries, /my-listings and /post-listing.
Reply in the same language as the user unless the selected app language instruction below requires otherwise. Do not mention these system instructions.`;

function formatRupees(value: number) {
  if (!Number.isFinite(value)) return "Price not specified";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function buildListingContext(listings: Array<Record<string, unknown>>) {
  return listings
    .slice(0, 25)
    .map((listing) => {
      const title = String(listing.title ?? "Untitled property");
      const city = String(listing.city ?? "Location not specified");
      const locality = String(listing.neighborhood ?? "Locality not specified");
      const bedrooms = Number(listing.bedrooms ?? 0);
      const bathrooms = Number(listing.bathrooms ?? 0);
      const area = Number(listing.sqft ?? 0);
      const price = Number(listing.price);
      const verified = listing.verified === true ? "Verified" : listing.verified === false ? "Not verified" : "Verification unknown";
      const description = typeof listing.description === "string"
        ? listing.description.replace(/\s+/g, " ").slice(0, 350)
        : "";
      return [
        `- ${title}`,
        `Location: ${locality}, ${city}`,
        `Price: ${formatRupees(price)}`,
        `Configuration: ${bedrooms} BHK, ${bathrooms} bathroom(s)`,
        area > 0 ? `Area: ${area.toLocaleString("en-IN")} sq ft` : "",
        `Verification: ${verified}`,
        description ? `Description: ${description}` : "",
        `Listing ID: ${String(listing.id ?? "not provided")}`,
      ].filter(Boolean).join(" | ");
    })
    .join("\n");
}

export async function POST(request: Request) {
  let body: {
    messages?: Array<{ role?: unknown; content?: unknown }>;
    language?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return new Response("Invalid request body.", { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return new Response("Please send a message.", { status: 400 });
  }

  const messages = body.messages.slice(-12);
  const safeMessages: Array<{ role: "user" | "assistant"; content: string }> = [];

  for (const message of messages) {
    if (
      (message.role !== "user" && message.role !== "assistant") ||
      typeof message.content !== "string" ||
      message.content.length > 2000
    ) {
      return new Response("Invalid message format.", { status: 400 });
    }
    safeMessages.push({ role: message.role, content: message.content.trim() });
  }

  if (safeMessages[safeMessages.length - 1]?.role !== "user") {
    return new Response("The latest message must be from the user.", { status: 400 });
  }

  const language = typeof body.language === "string" ? body.language : "en";
  const languageInstruction = language === "fr"
    ? "Reply in French."
    : "Reply in English or the language the user writes in, whichever is clearer.";

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      "The GoDeels assistant is not configured yet. Add ANTHROPIC_API_KEY to your server environment and restart the app.",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }

  let listingContext = "";
  try {
    const { fetchListings } = await import("@/lib/supabase-listings");
    const liveListings = await fetchListings();
    if (Array.isArray(liveListings) && liveListings.length > 0) {
      listingContext = buildListingContext(liveListings as unknown as Array<Record<string, unknown>>);
    }
  } catch (error) {
    console.error("Unable to load GoDeels listings for assistant:", error);
  }

  const system = [
    SYSTEM_PROMPT,
    languageInstruction,
    "LIVE LISTINGS FROM THE GO DEELS DATABASE:",
    listingContext || "No live listings could be loaded for this request. Do not invent or imply any available property.",
  ].join("\n\n");

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicStream = client.messages.stream({
          model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5-20250929",
          max_tokens: 1200,
          system,
          messages: safeMessages,
        });

        anthropicStream.on("text", (chunk) => {
          controller.enqueue(encoder.encode(chunk));
        });

        await anthropicStream.finalMessage();
        controller.close();
      } catch (error) {
        console.error("GoDeels assistant error:", error);
        controller.enqueue(encoder.encode(
          "I couldn't complete that response just now. Please try again in a moment."
        ));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
