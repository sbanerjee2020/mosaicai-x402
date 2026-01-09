export interface PropertyData {
    address: string | null;
    price: number | null;
    currency: string | null;
    description: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    sqft: number | null;
    imageUrl: string | null; // Primary Hero Image
    images: string[]; // List of all associated images (uploaded)
    agentName: string | null;
    agentContact: string | null;
    features: string[];
    investmentHighlights: string[]; // New Schema
    propertyFacts: Record<string, string>; // New Schema (Key-Value)
}

export interface LeaseClause {
    title: string;
    value: string;
    description: string;
}

export interface LeaseData {
    tenantName: string | null;
    landlordName: string | null;
    leaseStartDate: string | null;
    leaseEndDate: string | null;
    monthlyRent: string | null;
    securityDeposit: string | null;
    clauses: LeaseClause[];
}

export type AgentType = 'property' | 'lease';

export interface DARRecord {
    id: string;
    agentType: AgentType; // Default 'property'
    data: PropertyData; // For Property Agent
    leaseData?: LeaseData; // For Lease Agent
    rawText: string;
    createdAt: string;
    payment?: {
        txHash: string;
        amount: string;
        token: string;
        timestamp: string;
    };
}
