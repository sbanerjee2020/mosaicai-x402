declare module 'duckduckgo-images-api' {
    export function image_search(options: { query: string, moderate?: boolean, iterations?: number, retries?: number }): Promise<any[]>;
}
