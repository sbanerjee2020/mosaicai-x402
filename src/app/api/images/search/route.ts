import { NextResponse } from "next/server";
// @ts-ignore
import { image_search } from "duckduckgo-images-api";

export async function POST(req: Request) {
    try {
        const { query } = await req.json();
        if (!query) return NextResponse.json({ error: "Query required" }, { status: 400 });

        // DuckDuckGo Image Search
        // The library usually returns: [{ title, image, thumbnail, url, ... }]
        const results = await image_search({ query, moderate: true });

        // Extract full image URLs
        const images = results.slice(0, 12).map((r: any) => r.image);

        return NextResponse.json({ images });
    } catch (error) {
        console.error("Image Search Error:", error);
        return NextResponse.json({ error: "Failed to fetch images" }, { status: 500 });
    }
}
