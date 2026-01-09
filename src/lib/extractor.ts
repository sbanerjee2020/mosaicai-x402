import { GoogleGenerativeAI } from "@google/generative-ai";
import { DARRecord, PropertyData } from "@/types/property";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");


export async function extractDataFromDocument(files: File[], agentType: 'property' | 'lease' = 'property'): Promise<DARRecord> {
    if (agentType === 'lease') {
        return extractLeaseData(files);
    }
    return extractPropertyData(files);
}

async function extractPropertyData(files: File[]): Promise<DARRecord> {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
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
                const buffer = Buffer.from(await file.arrayBuffer());
                return {
                    inlineData: {
                        data: buffer.toString("base64"),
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

async function extractLeaseData(files: File[]): Promise<DARRecord> {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
    You are an expert legal lease analyst.
    Analyze the provided commercial/residential lease document(s) (PDFs or Images) and extract the following structured data.

    1. Tenant & Landlord Names.
    2. Lease Dates: Start, End.
    3. Financials: Monthly Rent, Security Deposit.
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
                const buffer = Buffer.from(await file.arrayBuffer());
                const mimeType = file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "application/pdf");

                console.log(`[LeaseExtractor] Sending to Gemini: ${file.name}, Type: ${mimeType}, Size: ${buffer.length} bytes`);

                if (buffer.length === 0) {
                    throw new Error(`File ${file.name} is empty.`);
                }

                return {
                    inlineData: {
                        data: buffer.toString("base64"),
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
                clauses: data.clauses || []
            },
            rawText: text,
            createdAt: new Date().toISOString(),
        };
    } catch (error: any) {
        console.error("Gemini Lease Extraction Error:", error);
        throw new Error(error.message || "Failed to extract lease data");
    }
}
