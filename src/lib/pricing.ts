export type AgentType = 'property' | 'lease' | 'podcast';

export function calculatePrice(fileSize: number, agentType: AgentType = 'property'): string {
    // Professional Tier Base Rates
    const baseRates: Record<AgentType, number> = {
        'lease': 10,
        'podcast': 20,
        'property': 30 // Marketing Suite
    };

    const basePrice = baseRates[agentType] || 10;

    // Scaling Logic: 5MB Base Limit.
    // For every 1MB beyond 5MB, add 2 credits.
    const limitBytes = 5 * 1024 * 1024;
    let finalCredits = basePrice;

    if (fileSize > limitBytes) {
        const extraBytes = fileSize - limitBytes;
        const extraMB = Math.ceil(extraBytes / (1024 * 1024));
        finalCredits += (extraMB * 2);
    }

    return finalCredits.toString();
}
