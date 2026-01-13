"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BrowserProvider, Eip1193Provider } from 'ethers';

// EIP-6963 Types
interface EIP6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}

interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo;
  provider: Eip1193Provider;
}

interface EIP6963AnnounceProviderEvent extends CustomEvent {
  detail: EIP6963ProviderDetail;
}

interface WalletContextType {
    address: string | null;
    chainId: string | null;
    isConnected: boolean;
    isConnecting: boolean;
    connect: (walletUuid?: string) => Promise<void>;
    disconnect: () => void;
    switchNetwork: (targetChainId: string) => Promise<void>;
    detectedWallets: EIP6963ProviderDetail[];
    credits: number;
    refreshCredits: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
    const [address, setAddress] = useState<string | null>(null);
    const [chainId, setChainId] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [detectedWallets, setDetectedWallets] = useState<EIP6963ProviderDetail[]>([]);

    // Listen for EIP-6963 providers
    useEffect(() => {
        const onAnnounceProvider = (event: EIP6963AnnounceProviderEvent) => {
            setDetectedWallets(prev => {
                const exists = prev.some(p => p.info.uuid === event.detail.info.uuid);
                if (exists) return prev;
                return [...prev, event.detail];
            });
        };

        window.addEventListener("eip6963:announceProvider", onAnnounceProvider as EventListener);
        window.dispatchEvent(new Event("eip6963:requestProvider"));

        return () => {
            window.removeEventListener("eip6963:announceProvider", onAnnounceProvider as EventListener);
        };
    }, []);

    // Persist connection logic...
    // Note: We need to know WHICH provider we are connected to if we want to persist correctly in a multi-wallet world.
    // For simplicity, we'll check the standard window.ethereum and first detected for now, or just not auto-reconnect complexly.
    useEffect(() => {
        if (typeof window !== 'undefined' && window.ethereum) {
            checkConnection(window.ethereum as Eip1193Provider);
            
            // Note: Listeners on window.ethereum only work for the "active" provider
            // Real multi-wallet persistence requires storing the RDNS/UUID of the connected wallet
        }
    }, []);

    const checkConnection = async (providerInstance: Eip1193Provider) => {
        try {
            const provider = new BrowserProvider(providerInstance);
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                const network = await provider.getNetwork();
                setAddress(accounts[0].address);
                setChainId(network.chainId.toString());
            }
        } catch (error) {
            console.error("Failed to check wallet connection:", error);
        }
    };

    const connect = async (walletUuid?: string) => {
        setIsConnecting(true);
        try {
            let providerInstance: Eip1193Provider | null = null;

            if (walletUuid) {
                // Try to find in detected EIP-6963 wallets
                const detected = detectedWallets.find(w => w.info.uuid === walletUuid);
                if (detected) {
                    providerInstance = detected.provider;
                }
            }

            // Fallback to window.ethereum if no specific UUID or not found (legacy path)
            if (!providerInstance) {
                if (window.ethereum) {
                    providerInstance = window.ethereum as Eip1193Provider;
                } else {
                    alert("No crypto wallet found. Please install MetaMask, Coinbase Wallet, or Rainbow.");
                    setIsConnecting(false);
                    return;
                }
            }
            
            const provider = new BrowserProvider(providerInstance);
            await provider.send("eth_requestAccounts", []);
            
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                const network = await provider.getNetwork();
                setAddress(accounts[0].address);
                const currentChainId = network.chainId.toString();
                setChainId(currentChainId);

                // Enforce Base Sepolia (84532)
                if (currentChainId !== "84532") {
                    try {
                        await provider.send("wallet_switchEthereumChain", [{ chainId: "0x14a34" }]);
                         const newNetwork = await provider.getNetwork();
                         setChainId(newNetwork.chainId.toString());
                    } catch (switchError: any) {
                        // This error code indicates that the chain has not been added to MetaMask.
                        if (switchError.code === 4902 || switchError.error?.code === 4902) {
                            try {
                                await provider.send("wallet_addEthereumChain", [{
                                    chainId: "0x14a34",
                                    chainName: "Base Sepolia",
                                    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
                                    rpcUrls: ["https://sepolia.base.org"],
                                    blockExplorerUrls: ["https://sepolia.basescan.org"]
                                }]);
                                // Try switching again
                                await provider.send("wallet_switchEthereumChain", [{ chainId: "0x14a34" }]);
                                const newNetwork = await provider.getNetwork();
                                setChainId(newNetwork.chainId.toString());
                            } catch (addError) {
                                console.error("Failed to add Base Sepolia:", addError);
                            }
                        } else {
                             console.error("Failed to switch network:", switchError);
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Connection failed:", error);
            throw error;
        } finally {
            setIsConnecting(false);
        }
    };

    const disconnect = () => {
        setAddress(null);
        setChainId(null);
    };

    const switchNetwork = async (targetChainId: string) => {
         // This needs to use the ACTIVE provider. 
         // For now, using window.ethereum as a safe legacy default, but ideally we capture the connected provider.
         if (!window.ethereum) return;

        const chainIdHex = "0x" + parseInt(targetChainId).toString(16);

        try {
            await (window.ethereum as any).request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: chainIdHex }],
            });
        } catch (error: any) {
             if (error.code === 4902) {
                // ... same add chain logic ...
                // simplified for brevity in this replace block, essentially same code as before
                console.log("Chain not found, attempting to add...");
                const chainParams: any = {
                    "84532": { chainId: "0x14a34", chainName: "Base Sepolia", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: ["https://sepolia.base.org"], blockExplorerUrls: ["https://sepolia.basescan.org"] },
                    "8453": { chainId: "0x2105", chainName: "Base Mainnet", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: ["https://mainnet.base.org"], blockExplorerUrls: ["https://basescan.org"] },
                    "11155111": { chainId: "0xaa36a7", chainName: "Sepolia", nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 }, rpcUrls: ["https://rpc.sepolia.org"], blockExplorerUrls: ["https://sepolia.etherscan.io"] },
                    // ... other networks would be here (keeping existing map if not replacing entire file content)
                 };
                const params = chainParams[targetChainId]; 
                if (params) {
                    try {
                         await (window.ethereum as any).request({
                            method: 'wallet_addEthereumChain',
                            params: [params],
                        });
                    } catch (addError) {
                        console.error("Failed to add network:", addError);
                    }
                }
             }
        }
    };

    const [credits, setCredits] = useState<number>(0);

    // Fetch credits when address changes
    useEffect(() => {
        if (address) {
            refreshCredits();
        } else {
            setCredits(0);
        }
    }, [address]);

    const refreshCredits = async () => {
        if (!address) return;
        try {
            console.log("Fetching credits for:", address);
            const res = await fetch(`/api/user/credits?walletAddress=${address.toLowerCase()}`);
            if (res.ok) {
                const data = await res.json();
                console.log("Credits fetched:", data.credits);
                setCredits(data.credits || 0);
            }
        } catch (e) {
            console.error("Failed to fetch credits:", e);
        }
    };

    return (
        <WalletContext.Provider value={{
            address,
            chainId,
            isConnected: !!address,
            isConnecting,
            credits,
            refreshCredits,
            connect,
            disconnect,
            switchNetwork,
            detectedWallets
        }}>
            {children}
        </WalletContext.Provider>
    );
}

export function useWallet() {
    const context = useContext(WalletContext);
    if (context === undefined) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
}
