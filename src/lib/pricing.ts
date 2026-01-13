export function calculatePrice(fileSize: number): string {
    // Target Price Logic
    // User wants ~0.0001 ETH.
    // 1 USD approx 0.0003 ETH.
    // So Price USD should be around $0.33 to get 0.0001 ETH.
    const minPrice = 0.33;
    const maxPrice = 0.66; // 0.0002 ETH max
    const minSize = 1024 * 1024; // 1MB
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (fileSize <= minSize) return minPrice.toFixed(2);
    if (fileSize >= maxSize) return maxPrice.toFixed(2);

    // Linear Interpolation
    const ratio = (fileSize - minSize) / (maxSize - minSize);
    const priceUSD = minPrice + ratio * (maxPrice - minPrice);

    // Scale to credits (1 USD = 100 Credits)
    const credits = Math.ceil(priceUSD * 100);
    return credits.toString();
}
