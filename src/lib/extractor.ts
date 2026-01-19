import { GoogleGenerativeAI } from "@google/generative-ai";
import { DARRecord, PropertyData, AgentType } from "@/types/property";

const getGenAI = () => {
    const key = process.env.GEMINI_API_KEY || "AI_KEY_PLACEHOLDER";
    return new GoogleGenerativeAI(key);
};

export interface FileData {
    name: string;
    type: string;
    buffer: Buffer;
}

function generateObjectId() {
    return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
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
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.5-flash" });
    console.log(`[PropertyExtractor] Extracting from ${files.length} files...`);
    const prompt = `
    You are an expert real estate analyst. 
    Analyze the provided property document(s) (PDFs, Images) and extract the following structured data.
    
    1. Basic Details: Address, Price (numeric), Currency, Bedrooms, Bathrooms, Sqft.
    2. Description: A compelling marketing summary.
    3. Features: A list of key amenities and features.
    4. Investment Highlights: Extract specific "Investment Highlights" or "Key Selling Points" as a list of bullet points. These are crucial for investors (e.g., "Triple Net Lease", "High Traffic Count").
    5. Property Facts: Extract key-value pairs of technical data (e.g., "Zoning": "Commercial", "Year Built": "2024", "Parking": "50 Spaces", "Lot Size": "2.5 Acres").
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
        const parts = await Promise.all(
            files.map(async (file) => {
                return {
                    inlineData: {
                        data: file.buffer.toString("base64"),
                        mimeType: file.type || "application/pdf"
                    }
                };
            })
        );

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
    Analyze the provided commercial/residential lease document(s) (PDFs or Images) and extract the following structured data.

    1. Tenant & Landlord Names.
    2. Lease Dates: Start, End.
    3. Financials: Monthly Rent, Security Deposit, and **Lease Area (Square Footage)**.
    4. Clauses: Extract ALL important clauses with their Title, specific Value/Limit (if any), and a brief Description/Excerpt. Focus on:
       - Termination Options
       - Renewal Options
       - Rent Escalations
       - Use Permitted/Prohibited
       - Insurance Requirements
       - Subleasing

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
        const supportedMimeTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

        const filteredFiles = files.filter(f => {
            const type = f.type || (f.name.endsWith(".pdf") ? "application/pdf" : "");
            return supportedMimeTypes.includes(type);
        });

        if (filteredFiles.length === 0) {
            console.error("[LeaseExtractor] No supported files found (PDF/Images only). Files received:", files.map(f => `${f.name} (${f.type})`));
            throw new Error("No supported documents found. Please upload PDF or Image files.");
        }

        const parts = await Promise.all(
            filteredFiles.map(async (file) => {
                const mimeType = file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "application/pdf");

                console.log(`[LeaseExtractor] Sending to Gemini: ${file.name}, Type: ${mimeType}, Size: ${file.buffer.length} bytes`);

                if (file.buffer.length === 0) {
                    throw new Error(`File ${file.name} is empty.`);
                }

                return {
                    inlineData: {
                        data: file.buffer.toString("base64"),
                        mimeType
                    }
                };
            })
        );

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
            }, // Empty property data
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
    Create a highly engaging 2-person podcast script based on the provided real estate document(s).
    
    Cast:
    - Alex: The charismatic host who asks insightful questions and guides the conversation.
    - Jamie: The seasoned real estate market expert who provides deep analysis and data-driven insights.
    
    Structure:
    1. Hook: Start with a catchy intro about why this specific property or document is interesting.
    2. Deep Dive: Discuss the key details, financials, and implications.
    3. Takeaway: End with a "why it matters" summary.
    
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
        const parts = await Promise.all(
            files.map(async (file) => {
                const mimeType = file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
                return {
                    inlineData: {
                        data: file.buffer.toString("base64"),
                        mimeType
                    }
                };
            })
        );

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
