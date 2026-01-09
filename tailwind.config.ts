import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "selector", // Enable selector-based dark mode (v4 "class" renamed)
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                mosaic: {
                    blue: "hsl(220, 85%, 57%)",   // #3b82f6 Brand Primary
                    green: "hsl(142, 70%, 50%)",  // #22c55e Brand Accent
                    dark: "#09090b",              // Background (Legacy)
                },
            },
        },
    },
    plugins: [],
};
export default config;
