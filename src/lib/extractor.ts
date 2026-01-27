import { GoogleGenerativeAI } from "@google/generative-ai";
import { DARRecord, PropertyData, AgentType } from "@/types/property";
// @ts-ignore
import officeParser from 'officeparser';

const getGenAI = () => {
    const key = process.env.GEMINI_API_KEY || "AI_KEY_PLACEHOLDER";
    return new GoogleGenerativeAI(key);
};

export interface FileData {
    name: string;
    type: string;
    buffer: Buffer;
}

function getMimeTypeFromExt(name: string): string {
    const n = name.toLowerCase();
    if (n.endsWith(".pdf")) return "application/pdf";
    if (n.match(/\.(jpg|jpeg|png|webp|heic)$/)) return "image/png";
    if (n.match(/\.(doc|docx)$/)) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (n.match(/\.(xls|xlsx)$/)) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    if (n.match(/\.(ppt|pptx)$/)) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    if (n.endsWith(".csv")) return "text/csv";
    if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html";
    if (n.endsWith(".txt")) return "text/plain";
    return "application/octet-stream";
}

// Wrapper for callback-style officeParser or to ensure simple async usage
function parseOfficeWrapper(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        try {
            const parser: any = officeParser;
            // Check if parseOfficeAsync exists (modern version)
            if (typeof parser.parseOfficeAsync === 'function') {
                parser.parseOfficeAsync(buffer)
                    .then(resolve)
                    .catch(reject);
            } else {
                // Fallback to callback style
                parser.parseOffice(buffer, (arg1: any, arg2: any) => {
                    // Robust check for (data, err) vs (err, data) signatures
                    const possibleErr = (arg1 instanceof Error) ? arg1 : (arg2 instanceof Error ? arg2 : null);
                    const possibleData = (typeof arg1 === 'string') ? arg1 : (typeof arg2 === 'string' ? arg2 : "");

                    if (possibleErr) reject(possibleErr);
                    else resolve(possibleData);
                });
            }
        } catch (e) {
            reject(e);
        }
    });
}

async function prepareGeminiParts(files: FileData[]) {
    return Promise.all(files.map(async (file) => {
        if (!file.buffer || file.buffer.length === 0) {
            console.warn(`[Extractor] Skipping empty file: ${file.name}`);
            return {
                text: `[Skipped Empty File: ${file.name}]`
            };
        }

        const mimeType = file.type || getMimeTypeFromExt(file.name);

        console.log(`[Extractor] Processing ${file.name} (${mimeType}) - Size: ${file.buffer.length} bytes`);

        if (mimeType.startsWith("image/") || mimeType === "application/pdf") {
            return {
                inlineData: {
                    data: file.buffer.toString("base64"),
                    mimeType: mimeType.startsWith("image/") ? "image/jpeg" : "application/pdf"
                }
            };
        } else {
            // Text extraction for Office/Text files
            let text = "";
            try {
                if (mimeType.startsWith('text/') || mimeType === 'text/csv' || mimeType === 'text/html' || mimeType === 'text/plain') {
                    text = file.buffer.toString('utf-8');
                } else {
                    // Office Parser for DOC, XLS, PPT
                    try {
                        text = await parseOfficeWrapper(file.buffer);
                    } catch (err) {
                        console.error("[Extractor] Office Parser failed, falling back to raw text:", err);
                        // Fallback: try reading as text (e.g. for CSV masked as xls)
                        text = file.buffer.toString('utf-8');
                    }
                }
            } catch (e) {
                console.error("[Extractor] Text extraction failed:", e);
                text = "Error extracting text content from file.";
            }

            // Ensure text is a string
            if (typeof text !== 'string') {
                console.warn("[Extractor] Extracted content was not a string:", typeof text);
                text = String(text || "");
            }

            // Limit text size/clean up
            const cleanText = text.replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F\x7F-\x9F]/g, " "); // Remove control chars

            return {
                text: `filename: ${file.name}\n---\n${cleanText.substring(0, 100000)}`
            };
        }
    }));
}

// Helper to handle bad PDFs (400 Bad Request)
async function safeGenerateContent(model: any, prompt: string, parts: any[]) {
    try {
        const result = await model.generateContent([prompt, ...parts]);
        return result;
    } catch (error: any) {
        // Check for specific "The document has no pages" or generic 400
        const isBadRequest = error.message?.includes("400") || error.status === 400 || error.message?.includes("no pages");

        if (isBadRequest) {
            console.warn("[Gemini] 400/Bad Request detected (corrupted/empty PDF). Retrying by excluding PDF binaries...", error.message);

            // Filter out PDF inlineData, keep images and text
            const safeParts = parts.map(p => {
                if (p.inlineData && p.inlineData.mimeType === 'application/pdf') {
                    return { text: "\n[System Note: A PDF document was skipped due to file corruption or encryption. Please rely on the Excel/Word/Text/Image data provided.]\n" };
                }
                return p;
            });

            // Retry with safe parts
            return await model.generateContent([prompt, ...safeParts]);
        }
        throw error;
    }
}

export async function extractDataFromDocument(files: FileData[], agentType: AgentType = 'property'): Promise<DARRecord> {
    if (agentType === 'lease') {
        return extractLeaseData(files);
    }
    if (agentType === 'podcast') {
        return extractPodcastData(files);
    }
    return extractPropertyData(files);
}

async function extractPropertyData(files: FileData[]): Promise<DARRecord> {
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.0-flash-exp" }); // Latest Flash model
    console.log(`[PropertyExtractor] Extracting from ${files.length} files...`);

    // Explicitly ask for dynamic modules
    const prompt = `
    You are an expert real estate analyst building a "Microsite" for a property.
    Analyze the provided property document(s) (PDFs, Images, Excel, Word, Text) and extract structured data for specific website sections.
    
    1. **Basic Details**: Address, Price, Currency, Sqft, etc.
    2. **Hero Section**: A catchy Title and Subtitle.
    3. **Sponsor Overview**: Information about the developer or investment team (if found).
    4. **Financial Highlights**: Key investment metrics (IRR, Equity Multiple, Cash-on-Cash, NOI) if available.
    5. **Location Advantage**: Why is this location good? (Points of interest, accessibility).
    6. **Asset Overview**: Detailed description and general highlights.

    Return ONLY raw JSON matching this precise schema:
    {
      "address": string | null,
      "price": number | null,
      "currency": string (e.g. "USD"),
      "description": string | null,
      "bedrooms": number | null,
      "bathrooms": number | null,
      "sqft": number | null,
      "agentName": string | null,
      "agentContact": string | null,
      "herosection": { "title": string, "subtitle": string },
      "sponsoroverview": { "title": "Sponsor Overview", "description": string, "team": [{ "name": string, "role": string, "bio": string }] },
      "financialhighlights": { "metrics": [{ "label": string, "value": string, "subtext": string }], "summary": string },
      "locationadvantage": { "title": "Location Overview", "description": string, "points": string[] },
      "assetoverview": { "description": string, "highlights": string[] },
      "propertyFacts": { "Key": "Value" }
    }
    `;

    try {
        const parts = await prepareGeminiParts(files);
        // Use Safe Generator
        const result = await safeGenerateContent(model, prompt, parts);
        const response = await result.response;
        let text = response.text();

        // Clean JSON markdown
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data: any = JSON.parse(text);

        // Default Config for Dynamic Site
        const defaultConfig = [
            { section: "HeroSection", priority: 1, visible: true, title: "Home" },
            { section: "AssetOverview", priority: 2, visible: true, title: "Overview" },
            { section: "PropertyGallery", priority: 3, visible: true, title: "Gallery" },
            { section: "FinancialHighlights", priority: 4, visible: true, title: "Financials" },
            { section: "LocationAdvantage", priority: 5, visible: true, title: "Location" },
            { section: "SponsorOverview", priority: 6, visible: true, title: "Team" },
            { section: "DocumentsSection", priority: 7, visible: true, title: "Documents" }, // Placeholder for docs
            { section: "Contact", priority: 10, visible: true, title: "Contact" }
        ];

        return {
            id: crypto.randomUUID(),
            agentType: 'property',
            data: {
                address: data.address || null,
                price: data.price || null,
                currency: data.currency || "USD",
                description: data.description || null,
                bedrooms: data.bedrooms || null,
                bathrooms: data.bathrooms || null,
                sqft: data.sqft || null,
                imageUrl: null,
                images: [],
                agentName: data.agentName || null,
                agentContact: data.agentContact || null,

                // Dynamic Modules
                config: defaultConfig,
                features: data.assetoverview?.highlights || [], // Map highlights to legacy features
                investmentHighlights: [],
                propertyFacts: data.propertyFacts || {},

                herosection: data.herosection,
                sponsoroverview: data.sponsoroverview,
                financialhighlights: data.financialhighlights,
                locationadvantage: data.locationadvantage,
                assetoverview: data.assetoverview
            },
            rawText: text,
            createdAt: new Date().toISOString(),
        };
    } catch (error) {
        console.error("Gemini Property Extraction Error:", error);
        throw new Error("Failed to extract property data");
    }
}

async function extractLeaseData(files: FileData[]): Promise<DARRecord> {
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.0-flash-exp" }); // Latest Flash model
    console.log(`[LeaseExtractor] Extracting from ${files.length} files...`);
    const prompt = `
    You are an expert legal lease analyst.
    Analyze the provided commercial/residential lease document(s) (PDFs, Images, Word, Text) and extract the following structured data.

    1. Tenant & Landlord Names.
    2. Lease Dates: Start, End.
    3. Financials: Monthly Rent, Security Deposit, and **Lease Area (Square Footage)**.
    4. Clauses: Extract ALL important clauses with their Title, specific Value/Limit (if any), and a brief Description. focus on:
       - Termination, Renewal, Rent Escalations, Use, Insurance, Subleasing.

    Return ONLY raw JSON matching this schema:
    {
      "tenantName": string | null,
      "landlordName": string | null,
      "leaseStartDate": string | null,
      "leaseEndDate": string | null,
      "monthlyRent": string | null,
      "securityDeposit": string | null,
      "areaSqft": number | null,
      "clauses": [
          { "title": string, "value": string, "description": string }
      ]
    }
    `;

    try {
        const parts = await prepareGeminiParts(files);

        const result = await safeGenerateContent(model, prompt, parts);
        const response = await result.response;
        let text = response.text();

        // Clean JSON markdown
        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
            text = text.substring(jsonStart, jsonEnd + 1);
        } else {
            text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        }

        const data: any = JSON.parse(text);

        return {
            id: crypto.randomUUID(),
            agentType: 'lease',
            data: {
                address: "Lease Document",
                price: null, currency: "USD", description: "Lease Analysis",
                bedrooms: null, bathrooms: null, sqft: null,
                imageUrl: null, images: [], agentName: null, agentContact: null,
                features: [], investmentHighlights: [], propertyFacts: {}
            },
            leaseData: {
                tenantName: data.tenantName || null,
                landlordName: data.landlordName || null,
                leaseStartDate: data.leaseStartDate || null,
                leaseEndDate: data.leaseEndDate || null,
                monthlyRent: data.monthlyRent || null,
                securityDeposit: data.securityDeposit || null,
                clauses: data.clauses || [],
                financials: {
                    rentSchedule: [],
                    subleaseIncome: [],
                    freeRentMonths: [],
                    improvementAllowance: 0,
                    discountRate: 0.08,
                    area: data.areaSqft || 0
                }
            },
            rawText: text,
            createdAt: new Date().toISOString(),
        };
    } catch (error: any) {
        console.error("Gemini Lease Extraction Error:", error);
        throw new Error(error.message || "Failed to extract lease data");
    }
}

async function extractPodcastData(files: FileData[]): Promise<DARRecord> {
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.0-flash-exp" }); // Latest Flash model
    console.log(`[PodcastExtractor] Extracting from ${files.length} files...`);
    const prompt = `
    You are an expert real estate podcast producer and scriptwriter.
    Create a highly engaging 2-person podcast script based on the provided real estate document(s) (PDF, Docs, Excel, etc).
    
    Cast:
    - Alex: The charismatic host.
    - Jamie: The seasoned data-driven expert.
    
    Structure: Hook, Deep Dive (Financials, Facts), Takeaway.
    Tone: Professional, conversational, and energetic.

    Return ONLY raw JSON matching this schema:
    {
      "title": "A catchy title for the episode",
      "summary": "A brief overview of the discussion",
      "script": [
          { "speaker": "Alex" | "Jamie", "text": "The dialogue line content" }
      ]
    }
    `;

    try {
        const parts = await prepareGeminiParts(files);
        const result = await safeGenerateContent(model, prompt, parts);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data: any = JSON.parse(text);

        return {
            id: crypto.randomUUID(),
            agentType: 'podcast',
            data: {
                address: data.title || "Podcast Analysis",
                price: null, currency: "USD", description: data.summary || "Real Estate Podcast",
                bedrooms: null, bathrooms: null, sqft: null,
                imageUrl: null, images: [], agentName: null, agentContact: null,
                features: [], investmentHighlights: [], propertyFacts: {}
            },
            podcastData: {
                title: data.title || "Real Estate Deep Dive",
                summary: data.summary || "",
                script: data.script || []
            },
            rawText: text,
            createdAt: new Date().toISOString(),
        };
    } catch (error: any) {
        console.error("Gemini Podcast Extraction Error:", error);
        throw new Error(error.message || "Failed to generate podcast script");
    }
}
