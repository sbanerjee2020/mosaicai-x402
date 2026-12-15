"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useRouter } from 'next/navigation';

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

export interface UserProfile {
    id?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    credits: number;
    walletAddress?: string;
    onboardingCompleted: boolean;
    hasPassword?: boolean;
}

interface WalletContextType {
    // Wallet State
    address: string | null;
    chainId: string | null;
    isConnected: boolean;
    isConnecting: boolean;
    connect: (walletUuid?: string) => Promise<void>;
    disconnect: () => void;
    switchNetwork: (targetChainId: string) => Promise<void>;
    detectedWallets: EIP6963ProviderDetail[];
    
    // Auth & User State
    user: UserProfile | null;
    isAuthenticated: boolean;
    isLoadingAuth: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<UserProfile>) => Promise<void>;

    // Credits
    credits: number;
    balance: string;
    refreshCredits: (overrideValue?: number) => Promise<void>;
    refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    // Wallet State
    const [address, setAddress] = useState<string | null>(null);
    const [chainId, setChainId] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [detectedWallets, setDetectedWallets] = useState<EIP6963ProviderDetail[]>([]);
    
    // Auth State
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // Balance State
    const [credits, setCredits] = useState<number>(0);
    const [balance, setBalance] = useState<string>("0.00");

    // --- EIP-6963 Listeners ---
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
        return () => window.removeEventListener("eip6963:announceProvider", onAnnounceProvider as EventListener);
    }, []);

    // --- Wallet Persistence & Listeners ---
    useEffect(() => {
        if (typeof window !== 'undefined' && window.ethereum) {
            checkConnection(window.ethereum as Eip1193Provider);
            
            const onChainChanged = (chainIdHex: string) => {
                const chainIdDec = parseInt(chainIdHex, 16).toString();
                setChainId(chainIdDec);
            };
            const onAccountsChanged = (accounts: string[]) => {
                if (accounts.length > 0) {
                    setAddress(accounts[0]);
                } else {
                    setAddress(null);
                    setChainId(null);
                }
            };
            (window.ethereum as any).on('chainChanged', onChainChanged);
            (window.ethereum as any).on('accountsChanged', onAccountsChanged);
            return () => {
                if (window.ethereum) {
                    (window.ethereum as any).removeListener('chainChanged', onChainChanged);
                    (window.ethereum as any).removeListener('accountsChanged', onAccountsChanged);
                }
            };
        }
    }, []);

    const checkConnection = async (providerInstance: Eip1193Provider) => {
        if (typeof window !== 'undefined' && localStorage.getItem("isDisconnected") === "true") return;
        try {
            const provider = new BrowserProvider(providerInstance);
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                const network = await provider.getNetwork();
                setAddress(accounts[0].address);
                setChainId(network.chainId.toString());
            }
        } catch (error) { console.error("Failed to check wallet connection:", error); }
    };

    const connect = async (walletUuid?: string) => {
        if (isConnecting) return;
        localStorage.removeItem("isDisconnected");
        setIsConnecting(true);
        try {
            let providerInstance: Eip1193Provider | null = null;
            if (walletUuid) {
                const detected = detectedWallets.find(w => w.info.uuid === walletUuid);
                if (detected) providerInstance = detected.provider;
            }
            if (!providerInstance && window.ethereum) providerInstance = window.ethereum as Eip1193Provider;
            
            if (!providerInstance) {
                alert("No crypto wallet found.");
                setIsConnecting(false);
                return;
            }
            
            const provider = new BrowserProvider(providerInstance);
            await provider.send("eth_requestAccounts", []);
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                const network = await provider.getNetwork();
                setAddress(accounts[0].address);
                setChainId(network.chainId.toString());
                
                // --- Perform Backend Login for Session ---
                try {
                    // Prove wallet ownership: sign a single-use server challenge (EIP-191 personal_sign)
                    const nonceRes = await fetch('/api/auth/wallet-nonce', {
                        method: 'POST',
                        body: JSON.stringify({ walletAddress: accounts[0].address }),
                        headers: { 'Content-Type': 'application/json' }
                    });
                    if (!nonceRes.ok) throw new Error("Failed to get wallet login challenge");
                    const { nonce, message } = await nonceRes.json();
                    const signature = await accounts[0].signMessage(message);

                    const res = await fetch('/api/auth/wallet-login', {
                        method: 'POST',
                        body: JSON.stringify({ walletAddress: accounts[0].address, nonce, signature }),
                        headers: { 'Content-Type': 'application/json' }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        setUser({
                            ...data.user,
                            credits: data.user.credits
                        });
                        setCredits(data.user.credits);
                        // Force refresh to ensure consistent state
                        // refreshCredits(data.user.credits); 
                    } else {
                        console.error("Backend wallet login failed");
                    }
                } catch (err) {
                    console.error("Error logging in with wallet:", err);
                }
            }
        } catch (error) { console.error("Connection failed:", error); } 
        finally { setIsConnecting(false); }
    };

    const disconnect = () => {
        setAddress(null);
        setChainId(null);
        localStorage.setItem("isDisconnected", "true");
        // Also logout user if they were purely wallet based? 
        // Or keep session? Let's keep session if exists, but clear wallet state.
    };

    const switchNetwork = async (targetChainId: string) => {
        if (!window.ethereum) return;
        const chainIdHex = "0x" + parseInt(targetChainId).toString(16);
        try {
            await (window.ethereum as any).request({ method: 'wallet_switchEthereumChain', params: [{ chainId: chainIdHex }]});
        } catch (error: any) {
             // simplified add chain logic
             console.log("Switch network error", error);
        }
    };

    // --- Credits & Balance ---
    const refreshCredits = React.useCallback(async (overrideValue?: number) => {
        if (typeof overrideValue === 'number') {
            setCredits(overrideValue);
            return;
        }

        // Fetch from API using session OR wallet
        // If we have a user in state, use that? 
        // Actually, the API handles the "Identifier".
        // Let's pass walletAddress if available as query param fallback?
        // But if logged in, cookie handles it.
        
        const walletQuery = address ? `?walletAddress=${address.toLowerCase()}` : '';
        try {
            const res = await fetch(`/api/user/credits${walletQuery}`);
            if (res.ok) {
                const data = await res.json();
                setCredits(data.credits || 0);
            }
        } catch (e) { console.error("Failed to fetch credits:", e); }
    }, [address]);

    const refreshBalance = React.useCallback(async () => {
        if (!address || !window.ethereum) return;
        try {
            const { ethers, BrowserProvider } = await import('ethers');
            const provider = new BrowserProvider(window.ethereum as any);
            const ethBal = await provider.getBalance(address);
            setBalance(parseFloat(ethers.formatEther(ethBal)).toFixed(4));
        } catch (e) { console.error("Failed to fetch balance:", e); }
    }, [address]);

    // --- Auth Logic ---
    
    // Check for existing session at mount
    useEffect(() => {
        const checkSession = async () => {
             try {
                const res = await fetch('/api/auth/me');
                if (res.ok) {
                    const data = await res.json();
                    if (data.authenticated && data.user) {
                        setUser({
                            ...data.user,
                            credits: data.user.credits // Ensure credits are synced
                        });
                        setCredits(data.user.credits || 0);
                    }
                }
             } catch (error) {
                 console.error("Session check failed", error);
             } finally {
                 setIsLoadingAuth(false);
             }
        };
        checkSession();
    }, []);

    const login = async (email: string, password: string) => {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        setUser({
            ...data.user,
            credits: data.user.credits
        });
        setCredits(data.user.credits || 0);
    };

    const logout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (error) {
            console.error("Logout failed", error);
        }
        setUser(null);
        setCredits(0);
        // disconnect(); // Optional: Disconnect wallet too?
        // Usually, we want to clear the session. Wallet state is separate but related.
        // If user logs out, we should probably clear wallet address from context too to reset UI.
        setAddress(null);
        localStorage.setItem("isDisconnected", "true");
        router.push('/');
    };

    const updateProfile = async (data: Partial<UserProfile>) => {
        // Linking a wallet that is not yet on this account needs a signature proving ownership
        let walletProof: { walletNonce?: string; walletSignature?: string } = {};
        if (address && address.toLowerCase() !== (user as any)?.walletAddress?.toLowerCase() && window.ethereum) {
            const nonceRes = await fetch('/api/auth/wallet-nonce', {
                method: 'POST',
                body: JSON.stringify({ walletAddress: address }),
                headers: { 'Content-Type': 'application/json' }
            });
            if (!nonceRes.ok) throw new Error('Failed to get wallet challenge');
            const { nonce, message } = await nonceRes.json();
            const signer = await new BrowserProvider(window.ethereum as Eip1193Provider).getSigner(address);
            walletProof = { walletNonce: nonce, walletSignature: await signer.signMessage(message) };
        }

        const res = await fetch('/api/auth/update-profile', {
             method: 'POST',
             body: JSON.stringify({ ...data, walletAddress: address, ...walletProof }),
        });
        const respData = await res.json();
        if (!res.ok) throw new Error(respData.error);
        
        // Optimistic update
        setUser({
            ...respData.user,
            credits: respData.user.credits
        });

        // Force a backend session refresh to ensure cookies/state are perfectly synced
        // This handles cases where cookies were rotated during merge
        const authRes = await fetch('/api/auth/me');
        if (authRes.ok) {
            const authData = await authRes.json();
            if (authData.authenticated && authData.user) {
                setUser({
                    ...authData.user,
                    credits: authData.user.credits
                });
            }
        }
    };
    
    // Sync: If wallet connects, we should fetch/create user profile?
    useEffect(() => {
        if (address) {
            refreshCredits();
            refreshBalance();
            
            // If user is authenticated via Email (has ID/Email) but wallet doesn't match
            if (user && user.email && (!user.walletAddress || user.walletAddress.toLowerCase() !== address.toLowerCase())) {
                 console.log("Linking wallet to user account...");
                 // Trigger link/merge
                 updateProfile({ walletAddress: address })
                    .then(() => console.log("Wallet linked successfully"))
                    .catch(err => console.error("Failed to link wallet", err));
            } else if (!user) {
                // If NOT authenticated, try to fetch user by Wallet Address (implicit login)
                // We need an endpoint or use checkSession? 
                // checkSession uses cookie. 
                // If strictly wallet user, maybe we don't 'login' fully without signing a message?
                // For now, let's just refresh credits.
            }

        } else {
            // If explicit disconnect, maybe clear user IF user was wallet-only?
            // If email user, keep logged in?
            if (user && !user.email) {
                 // Wallet only user...
                 // setUser(null); 
            }
            if (!user) {
                setCredits(0);
                setBalance("0.00");
            }
        }
    }, [address, chainId, refreshCredits, refreshBalance, user]); // Removed user from dep array to avoid loops, handled carefully?

    return (
        <WalletContext.Provider value={{
            address,
            chainId,
            isConnected: !!address,
            isConnecting,
            credits,
            balance,
            refreshCredits,
            refreshBalance,
            connect,
            disconnect,
            switchNetwork,
            detectedWallets,
            user,
            isAuthenticated: !!user,
            isLoadingAuth,
            login,
            logout,
            updateProfile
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
