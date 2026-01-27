export interface SiteConfigItem {
    section: string; // e.g., 'HeroSection', 'FinancialHighlights'
    priority: number; // Order
    visible: boolean;
    title?: string;
    subtitle?: string;
}

export interface SiteAsset {
    order: number;
    url: string;
    caption?: string;
}

export interface SponsorOverview {
    title: string;
    description: string;
    team: { name: string; role: string; bio: string; image?: string }[];
}

export interface FinancialHighlights {
    metrics: { label: string; value: string; subtext?: string }[];
    summary: string;
}

// ... existing interfaces ...

export interface LocationAdvantage {
    title: string;
    description: string;
    points: string[];
    mapUrl?: string;
}

export interface NeighborhoodStats {
    walkScore?: number;
    transitScore?: number;
    medianIncome?: string;
    populationGrowth?: string;
}

export interface VideoSection {
    title: string;
    description?: string;
    videoUrl: string; // YouTube/Vimeo/MP4
    thumbnailUrl?: string;
}

export interface PropertyData {
    address: string | null;
    addressSingle?: string;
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
    originalFiles?: string[]; // Files uploaded for this task

    // Dynamic Microsite Fields
    config?: SiteConfigItem[];
    assets?: SiteAsset[];
    theme?: 'modern' | 'classic' | 'minimal';
    primaryColor?: string;
    herosection?: { title: string; subtitle: string; bgImage?: string };
    sponsoroverview?: SponsorOverview;
    financialhighlights?: FinancialHighlights;
    locationadvantage?: LocationAdvantage;
    assetoverview?: { description: string; highlights: string[] };
    videoSection?: VideoSection;
    neighborhoodStats?: NeighborhoodStats;
    enrichedAt?: string;

    aiSummary?: string;
}

export interface LeaseClause {
    title: string;
    value: string;
    description: string;
    isFinancial?: boolean; // Tag for auto-extraction
}

export interface CashFlowItem {
    period: number; // Month index (1-based)
    date: string; // ISO Date
    amount: number;
    type: 'base_rent' | 'nnn' | 'sublease_income' | 'free_rent' | 'ti_allowance';
}

export interface RentStep {
    startMonth: number;
    endMonth: number;
    amount: number; // Monthly amount
    description: string;
}

export interface LeaseFinancials {
    rentSchedule: RentStep[];
    subleaseIncome: RentStep[]; // Income from subleases
    freeRentMonths: number[]; // Indices of free rent months
    improvementAllowance: number; // Tenant Improvement Allowance (Cash IN)
    discountRate: number; // For PV calc (default 8%)
    area: number; // sqft
}

export interface LeaseMetrics {
    pv: number; // Present Value
    ner: number; // Net Effective Rent per sqft/yr
    totalObligation: number; // Total nominal rent
    averageMonthlyRent: number;
}

export interface LeaseData {
    tenantName: string | null;
    landlordName: string | null;
    address?: string; // Property address
    leaseStartDate: string | null;
    leaseEndDate: string | null;
    monthlyRent: string | null; // Initial/Current Rent
    securityDeposit: string | null;
    clauses: LeaseClause[];

    // Advanced Analytics Data
    financials?: LeaseFinancials;
    metrics?: LeaseMetrics;

    cashFlows?: CashFlowItem[];
    originalFiles?: string[];
}

export interface PodcastScriptSegment {
    speaker: 'Alex' | 'Jamie';
    text: string;
}

export interface PodcastData {
    title: string;
    summary: string;
    script: PodcastScriptSegment[];

    audioUrl?: string;
    originalFiles?: string[];
}

export type AgentType = 'property' | 'lease' | 'podcast';

export interface DARRecord {
    id: string;
    agentType: AgentType; // Default 'property'
    status?: 'draft' | 'pending' | 'pending_payment' | 'processing' | 'complete' | 'failed';
    projectId?: string; // Linked Project ID
    data: PropertyData; // For Property Agent
    leaseData?: LeaseData; // For Lease Agent
    podcastData?: PodcastData; // For Podcast Agent
    ownerAddress?: string; // Wallet address of the user who owns this record
    userId?: string; // User ID of the owner
    rawText: string;
    createdAt: string;
    payment?: {
        txHash: string;
        amount: string;
        token: string;
        timestamp: string;
    };
    quotedPrice?: string; // Service Cost (to fix 0 amount bug)
}
