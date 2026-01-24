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
            // Check if parseOfficeAsync exists (modern version)
            if (typeof officeParser.parseOfficeAsync === 'function') {
                officeParser.parseOfficeAsync(buffer)
                    .then(resolve)
                    .catch(reject);
            } else {
                // Fallback to callback style
                officeParser.parseOffice(buffer, (arg1: any, arg2: any) => {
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
        const mimeType = file.type || getMimeTypeFromExt(file.name);

        console.log(`[Extractor] Processing ${file.name} (${mimeType})`);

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
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.5-flash" }); // Use 1.5 Flash for huge context
    console.log(`[PropertyExtractor] Extracting from ${files.length} files...`);
    const prompt = `
    You are an expert real estate analyst. 
    Analyze the provided property document(s) (PDFs, Images, Excel, Word, Text) and extract the following structured data.
    
    1. Basic Details: Address, Price (numeric), Currency, Bedrooms, Bathrooms, Sqft.
    2. Description: A compelling marketing summary.
    3. Features: A list of key amenities and features.
    4. Investment Highlights: Extract specific "Investment Highlights" or "Key Selling Points".
    5. Property Facts: Extract key-value pairs of technical data (e.g., "Zoning", "Year Built", "Parking").
    6. Agent: Name and Contact info.

    Return ONLY raw JSON matching this schema:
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
      "features": string[],
      "investmentHighlights": string[],
      "propertyFacts": { "Key": "Value" }
    }
    `;

    try {
        const parts = await prepareGeminiParts(files);
        const result = await model.generateContent([prompt, ...parts]);
        const response = await result.response;
        let text = response.text();

        // Clean JSON markdown
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data: Partial<PropertyData> = JSON.parse(text);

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
                features: data.features || [],
                investmentHighlights: data.investmentHighlights || [],
                propertyFacts: data.propertyFacts || {},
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
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.5-flash" });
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
        // Reuse new unified processing - removed pre-filtering!
        const parts = await prepareGeminiParts(files);

        const result = await model.generateContent([prompt, ...parts]);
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
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.5-flash" });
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
        const result = await model.generateContent([prompt, ...parts]);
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
