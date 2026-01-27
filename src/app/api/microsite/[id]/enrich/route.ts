import { NextRequest, NextResponse } from "next/server";
import { getRecord, updateRecord } from "@/lib/db";
import { SiteAsset } from "@/types/property";

const FALLBACK_IMAGES = [
    { url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80", title: "Modern Office Facade" },
    { url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=80", title: "Corporate Lobby" },
    { url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=2000&q=80", title: "Office Workspace" },
    { url: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=2000&q=80", title: "Modern Building" },
    { url: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=2000&q=80", title: "Glass Architecture" }
];

// Custom DuckDuckGo Image Search implementation
// Replaces broken 'duckduckgo-images-api'
async function searchImages(query: string) {
    try {
        console.log(`[DDG] Fetching token for: ${query}`);
        // 1. Get VQD Token
        const headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        };

        const res = await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images`, { headers });
        const html = await res.text();

        // Regex to find vqd token in the HTML
        const vqdMatch = html.match(/vqd=['"]?([\d-]+)['"]?/);
        const vqd = vqdMatch ? vqdMatch[1] : null;

        if (!vqd) {
            console.warn("[DDG] Failed to extract vqd token. Fallback to placeholders.");
            return [];
        }

        console.log(`[DDG] Got token: ${vqd}. Fetching images...`);

        // 2. Fetch Images
        const apiRes = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${vqd}&f=,,,&p=1`, { headers });

        if (!apiRes.ok) throw new Error(`DDG API Status: ${apiRes.status}`);

        const json = await apiRes.json();

        if (json.results && Array.isArray(json.results)) {
            return json.results.map((r: any) => ({
                image: r.image,
                title: r.title
            }));
        }
        return [];

    } catch (e) {
        console.error("Custom DDG Search failed:", e);
        return [];
    }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const walletAddress = req.headers.get("x-wallet-address");

    if (!walletAddress) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const record = await getRecord(id);
        if (!record) {
            return NextResponse.json({ error: "Record not found" }, { status: 404 });
        }

        const data = record.data;
        const query = `${data.addressSingle || data.address || "Moderne Property"} real estate exterior`;

        console.log(`[ENRICH] Searching images for: ${query}`);

        // 1. Fetch Images (Custom Implementation)
        let newAssets: SiteAsset[] = [];
        try {
            let results = await searchImages(query);

            // FALLBACK: Use Manual Images if search is blocked/empty
            if (!results || results.length === 0) {
                console.log("[ENRICH] Search returned 0 results. Using fallback images.");
                results = FALLBACK_IMAGES.map(img => ({ image: img.url, title: img.title }));
            }

            if (results && results.length > 0) {
                newAssets = results.slice(0, 6).map((img: any, i: number) => ({
                    order: (data.assets?.length || 0) + i + 1,
                    url: img.image,
                    caption: `Web: ${img.title || "Image"}`
                }));
            }
        } catch (searchError) {
            console.error("Image search failed:", searchError);
            // Even on error, try fallback
            const fallback = FALLBACK_IMAGES.map((img, i) => ({
                order: (data.assets?.length || 0) + i + 1,
                url: img.url,
                caption: `Web: ${img.title}`
            }));
            newAssets = fallback;
        }

        // 2. Mock Stats (In a real app, this would query a demographics API)
        const stats = {
            walkScore: Math.floor(Math.random() * (98 - 70) + 70), // Mocked high score
            transitScore: Math.floor(Math.random() * (95 - 60) + 60),
            medianIncome: "$85,000",
            populationGrowth: "+2.4%"
        };

        // 3. Update Record
        const updatedData = {
            ...data,
            assets: [...(data.assets || []), ...newAssets],
            images: [...(data.images || []), ...newAssets.map(a => a.url)],
            neighborhoodStats: stats,
            enrichedAt: new Date().toISOString()
        };

        // AUTO-SET HERO IMAGE IF MISSING
        if (!updatedData.imageUrl && newAssets.length > 0) {
            console.log(`[ENRICH] Auto-setting Hero Image to: ${newAssets[0].url}`);
            updatedData.imageUrl = newAssets[0].url;
        }

        // Ensure Video Section exists if missing
        if (!updatedData.videoSection) {
            // Search for a video? For now, add a placeholder if none exists so user sees the section
            // Actually, better to let user add it. 
            // We won't force-add video section unless we find one.
        }

        await updateRecord(id, walletAddress, { data: updatedData });

        return NextResponse.json({
            success: true,
            addedImages: newAssets.length,
            stats
        });

    } catch (error: any) {
        console.error("Enrichment failed:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
