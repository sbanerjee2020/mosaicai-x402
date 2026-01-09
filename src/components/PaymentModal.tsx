"use client";

import React, { useState, useEffect } from "react";
import { ethers, BrowserProvider, Contract } from "ethers";
import WorkflowVisualizer from "./WorkflowVisualizer";

interface PaymentModalProps {
  onSuccess: (token: string) => void;
  onCancel: () => void;
  price: string;
}

// Environment Variables
const CRE_TOKEN = process.env.NEXT_PUBLIC_CRE_TOKEN_ADDRESS;
const MERCHANT_WALLET = process.env.NEXT_PUBLIC_CRE_MERCHANT_ADDRESS || process.env.NEXT_PUBLIC_RECEIVER_WALLET;

// ERC-20 ABI
const ERC20_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function balanceOf(address owner) view returns (uint256)"
];

const CHAINS: Record<string, string> = {
    "1": "Ethereum Mainnet",
    "11155111": "Sepolia",
    "5": "Goerli",
    "8453": "Base",
    "84532": "Base Sepolia",
    "137": "Polygon",
    "80001": "Mumbai",
};

// Target Network: Base Sepolia
const TARGET_CHAIN_ID = "84532";
const TARGET_CHAIN_HEX = "0x14a34";
const TARGET_CHAIN_NAME = "Base Sepolia";
const TARGET_RPC_URL = "https://sepolia.base.org";

export default function PaymentModal({
  onSuccess,
  onCancel,
  price,
}: PaymentModalProps) {
  const [status, setStatus] = useState<"connect" | "negotiating" | "paying" | "verified" | "delivering">("connect");
  const [wallet, setWallet] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>("0.00");
  const [tokenBalance, setTokenBalance] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tokenSymbol, setTokenSymbol] = useState("CRE");
  const [chainId, setChainId] = useState<string | null>(null);
  
  const [paymentMethod, setPaymentMethod] = useState<"ETH" | "TOKEN">("ETH");

  useEffect(() => {
    checkConnection();
    if (typeof window.ethereum !== 'undefined') {
        window.ethereum.on('chainChanged', () => window.location.reload());
        window.ethereum.on('accountsChanged', () => window.location.reload());
    }
  }, []);

  const checkConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
            const address = accounts[0].address;
            setWallet(address);
            setStatus("negotiating");
            fetchData(provider, address);
        }
    }
  };

  const fetchData = async (provider: BrowserProvider, address: string) => {
      const network = await provider.getNetwork();
      setChainId(network.chainId.toString());

      const ethBal = await provider.getBalance(address);
      setBalance(parseFloat(ethers.formatEther(ethBal)).toFixed(5));

      if (CRE_TOKEN) {
        try {
            const contract = new Contract(CRE_TOKEN, ERC20_ABI, provider);
            const symbol = await contract.symbol();
            setTokenSymbol(symbol);
            const bal = await contract.balanceOf(address);
            setTokenBalance(ethers.formatUnits(bal, 18));
        } catch (e) {
             // ignore
        }
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
        setError("MetaMask not found. Please install it.");
        return;
    }
    try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        const address = accounts[0];
        setWallet(address);
        setStatus("negotiating");
        setError(null);
        fetchData(provider, address);
    } catch (err: any) {
        setError(err.message || "Failed to connect");
    }
  };

  const switchNetwork = async () => {
      if (typeof window.ethereum === 'undefined') return;
      try {
          await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: TARGET_CHAIN_HEX }],
          });
      } catch (switchError: any) {
          // This error code indicates that the chain has not been added to MetaMask.
          if (switchError.code === 4902) {
              try {
                  await window.ethereum.request({
                      method: 'wallet_addEthereumChain',
                      params: [
                          {
                              chainId: TARGET_CHAIN_HEX,
                              chainName: TARGET_CHAIN_NAME,
                              rpcUrls: [TARGET_RPC_URL],
                              nativeCurrency: {
                                  name: "ETH",
                                  symbol: "ETH",
                                  decimals: 18
                              },
                              blockExplorerUrls: ["https://sepolia-explorer.base.org"]
                          },
                      ],
                  });
              } catch (addError) {
                   setError("Failed to add network to MetaMask");
              }
          } else {
              setError("Failed to switch network");
          }
      }
  };

  const handlePay = async () => {
    if (!wallet || !MERCHANT_WALLET) {
        setError("Configuration Error: Missing Wallet/Merchant");
        return;
    }
    
    // Check Chain
    if (chainId !== TARGET_CHAIN_ID) {
        setError(`Wrong Network! Please switch to ${TARGET_CHAIN_NAME}.`);
        return;
    }

    setStatus("paying");
    setError(null);

    try {
        if (!window.ethereum) throw new Error("No Wallet Found");
        const provider = new BrowserProvider(window.ethereum as any);
        const signer = await provider.getSigner();
        let tx;

        if (paymentMethod === "TOKEN" && CRE_TOKEN) {
            const contract = new Contract(CRE_TOKEN, ERC20_ABI, signer);
            const amount = ethers.parseUnits(price, 18); 
            tx = await contract.transfer(MERCHANT_WALLET, amount);
        } else {
            const ethAmount = (parseFloat(price) * 0.0003).toFixed(6);
            tx = await signer.sendTransaction({
                to: MERCHANT_WALLET,
                value: ethers.parseEther(ethAmount)
            });
        }

        console.log("Tx Sent:", tx.hash);
        
        setTimeout(async () => {
            setStatus("verified");
            fetchData(provider, wallet);

            setTimeout(() => {
                setStatus("delivering");
                fetchData(provider, wallet);
                setTimeout(() => {
                     onSuccess(tx.hash);
                }, 2500);
            }, 1500);
        }, 3000);

    } catch (err: any) {
        console.error(err);
        if (err.code === "INSUFFICIENT_FUNDS" || err.message?.includes("insufficient funds")) {
             setError(`Insufficient Funds! You have ${balance} ETH on ${CHAINS[chainId || ""] || `Chain ${chainId}`}. Please switch to the network holding your funds.`);
        } else {
             setError(err.message?.slice(0, 80) || "Payment failed");
        }
        setStatus("negotiating");
    }
  };

  const visualStatus = status === "connect" ? "negotiating" : (status as any);
  const ethCost = (parseFloat(price) * 0.0003).toFixed(5);
  const chainName = chainId ? (CHAINS[chainId] || `Chain ID: ${chainId}`) : "";
  const isWrongNetwork = !!(chainId && chainId !== TARGET_CHAIN_ID);

  return (
    <div className="fixed inset-0 bg-zinc-950/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl max-w-lg w-full shadow-2xl shadow-blue-500/10">
        
        <div className="flex justify-between items-start mb-6">
            <div>
                <h2 className="text-2xl font-bold text-white">
                Agentic Payment Required
                </h2>
                <div className="flex flex-col gap-1 mt-2">
                     <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-300 font-mono inline-block w-fit border border-zinc-700">
                            ETH: <span className={parseFloat(balance) === 0 ? "text-red-500 font-bold" : "text-white font-bold"}>{balance}</span>
                        </span>
                        {chainName && (
                             <span className={`text-[10px] px-2 py-1 rounded border font-mono ${isWrongNetwork ? "bg-red-50 border-red-200 text-red-600" : "bg-slate-50 border-slate-200 text-slate-500"}`}>
                                {chainName}
                            </span>
                        )}
                     </div>
                   
                    {tokenBalance && (
                        <span className="text-xs px-2 py-1 rounded bg-blue-900/20 text-blue-400 font-mono inline-block w-fit border border-blue-900/30">
                           {tokenSymbol}: <span className="text-white font-bold">{parseFloat(tokenBalance).toFixed(2)}</span>
                        </span>
                    )}
                </div>
            </div>
            <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <WorkflowVisualizer status={visualStatus} />

        <div className="bg-zinc-800/50 p-4 rounded-lg mb-6 border border-zinc-700 flex justify-between items-center">
            <div>
                <span className="text-zinc-500 block text-xs uppercase tracking-wide">Analysis Fee</span>
                <span className="text-xs text-zinc-400">Based on data volume</span>
            </div>
            <div className="text-right">
                 {paymentMethod === "ETH" ? (
                    <>
                         <span className="text-3xl font-mono text-white block">Ξ {ethCost}</span>
                         <span className="text-xs text-mosaic-blue font-bold">ETH</span>
                    </>
                ) : (
                    <>
                        <span className="text-3xl font-mono text-white block">{price}</span>
                        <span className="text-xs text-mosaic-blue font-bold">{tokenSymbol}</span>
                    </>
                )}
            </div>
        </div>
        
         <div className="flex gap-2 mb-4 bg-zinc-800 p-1 rounded-lg border border-zinc-700">
            <button 
                onClick={() => setPaymentMethod("ETH")}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${paymentMethod === "ETH" ? "bg-zinc-700 text-white shadow-sm border border-zinc-600" : "text-zinc-400 hover:text-zinc-200"}`}
            >
                Pay with ETH
            </button>
            {CRE_TOKEN && (
                <button 
                    onClick={() => setPaymentMethod("TOKEN")}
                    className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${paymentMethod === "TOKEN" ? "bg-zinc-700 text-blue-400 shadow-sm border border-zinc-600" : "text-zinc-400 hover:text-zinc-200"}`}
                >
                    Pay with {tokenSymbol}
                </button>
            )}
        </div>

        {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm break-all">
                {error}
            </div>
        )}
        
        {isWrongNetwork && wallet && (
             <button
                onClick={switchNetwork}
                className="w-full mb-3 px-4 py-3 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 hover:bg-orange-100 transition-colors font-medium flex justify-center items-center"
            >
                ⚠️ Switch to Base Sepolia
            </button>
        )}

        <div className="flex flex-col gap-3">
            {status === "connect" ? (
                 <button
                 onClick={connectWallet}
                 className="w-full px-4 py-4 rounded-xl bg-orange-600 text-white hover:bg-orange-500 transition-colors font-medium flex justify-center items-center shadow-lg shadow-orange-600/20"
               >
                 <span className="mr-2">🦊</span> Connect MetaMask
               </button>
            ) : (
                <button
                    onClick={handlePay}
                    disabled={status !== "negotiating" || isWrongNetwork}
                    className="w-full px-4 py-4 rounded-xl bg-mosaic-blue text-white hover:bg-blue-500 transition-colors font-medium flex justify-center items-center shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {status === "negotiating" && (
                         paymentMethod === "ETH" ? `Pay ${ethCost} ETH` : `Pay ${price} ${tokenSymbol}`
                    )}
                    {status === "paying" && "Broadcasting Transaction..."}
                    {status === "verified" && "Verifying on Chain..."}
                    {status === "delivering" && "Complete"}
                </button>
            )}
            
            {wallet && status === "negotiating" && (
                <div className="text-center text-xs text-slate-500 font-mono mt-2">
                    Wallet: {wallet.slice(0,6)}...{wallet.slice(-4)}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
