import React, { useState } from 'react';
import { LeaseData, LeaseFinancials } from "@/types/property";
import { analyzeLease } from "@/lib/financials";

interface ScenarioBuilderProps {
    originalData: LeaseData;
    onUpdate: (newData: LeaseData) => void;
}

export default function ScenarioBuilder({ originalData, onUpdate }: ScenarioBuilderProps) {
    const [freeMonths, setFreeMonths] = useState(0);
    const [extraAllowance, setExtraAllowance] = useState(0);
    const [discountRate, setDiscountRate] = useState(8);

    const handleSimulate = () => {
        // Clone Data
        let newData = JSON.parse(JSON.stringify(originalData));
        
        // Ensure financials structure exists (hydrate if generic record)
        if (!newData.financials) {
            newData = analyzeLease(newData);
        }
        
        // Double check after hydration
        if (!newData.financials) return;

        // Apply Modifications
        // 1. Add free rent to start
        const textFreeMonths = [];
        for(let i=1; i<=freeMonths; i++) textFreeMonths.push(i);
        newData.financials.freeRentMonths = [...(newData.financials.freeRentMonths || []), ...textFreeMonths];

        // 2. TI
        newData.financials.improvementAllowance = (newData.financials.improvementAllowance || 0) + extraAllowance;

        // 3. Rate
        newData.financials.discountRate = discountRate / 100;

        // Re-Analyze
        const analyzed = analyzeLease(newData);
        onUpdate(analyzed);
    };

    return (
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <span className="text-xl">🧪</span> What-If Scenario Builder
            </h3>

            <div className="space-y-6">
                {/* Free Rent Slider */}
                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-sm text-zinc-400">Additional Free Rent (Months)</label>
                        <span className="text-sm font-bold text-green-400">{freeMonths} Months</span>
                    </div>
                    <input 
                        type="range" min="0" max="12" step="1" 
                        value={freeMonths}
                        onChange={(e) => setFreeMonths(parseInt(e.target.value))}
                        className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                </div>

                {/* TI Allowance Input */}
                <div>
                    <label className="text-sm text-zinc-400 block mb-2">Additional Tenant Improvement ($)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                        <input 
                            type="number"
                            value={extraAllowance}
                            onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setExtraAllowance(isNaN(val) ? 0 : val);
                            }}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2 pl-8 pr-4 text-white focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                {/* Discount Rate */}
                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-sm text-zinc-400">Discount Rate (PV)</label>
                        <span className="text-sm font-bold text-blue-400">{discountRate}%</span>
                    </div>
                    <input 
                        type="range" min="1" max="15" step="0.5" 
                        value={discountRate}
                        onChange={(e) => setDiscountRate(parseFloat(e.target.value))}
                        className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>

                <button 
                    onClick={handleSimulate}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
                >
                    Run Simulation
                </button>
                
                <p className="text-xs text-zinc-600 text-center mt-2">
                    Simulations do not overwrite original lease data.
                </p>
            </div>
        </div>
    );
}
