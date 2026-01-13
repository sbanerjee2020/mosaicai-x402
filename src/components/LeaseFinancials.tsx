import React from 'react';
import { LeaseData, LeaseMetrics, CashFlowItem } from "@/types/property";
import { motion } from "framer-motion";

// Simple Chart Component (using CSS grid/bars for zero-dep approach)
const BarChart = ({ data }: { data: CashFlowItem[] }) => {
    // Filter to Base Rent for cleaner visualization or just Net
    // Let's aggregate by year for cleaner view
    // Aggregation
    const yearlyData: Record<number, { year: number, amount: number }> = {};
    
    data.forEach(d => {
        if (d.period === 0) return; 
        const year = Math.ceil(d.period / 12);
        if (!yearlyData[year]) yearlyData[year] = { year, amount: 0 };
        yearlyData[year].amount += d.amount;
    });

    const chartData = Object.values(yearlyData);
    
    const maxVal = Math.max(...chartData.map(d => d.amount));
    
    // If no data or all zeros
    if (chartData.length === 0 || maxVal === 0) {
        return (
            <div className="h-64 flex items-center justify-center border border-zinc-800 border-dashed rounded bg-zinc-900/30">
                <p className="text-zinc-500 text-sm">No cash flow data available</p>
            </div>
        );
    }
    
    // Prevent divide by zero if maxVal is 0 or -Infinity
    const safeMax = maxVal > 0 ? maxVal : 1;

    return (
        <div className="h-64 flex items-end gap-2 mt-8">
            {chartData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center group relative">
                    <div 
                        className="w-full bg-indigo-500/50 rounded-t-sm hover:bg-indigo-400 transition-all relative"
                        style={{ height: `${Math.max(0, (d.amount / safeMax) * 100)}%` }}
                    >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            ${(d.amount / 1000).toFixed(1)}k
                        </div>
                    </div>
                    <span className="text-xs text-zinc-500 mt-2">Yr {d.year}</span>
                </div>
            ))}
        </div>
    );
};

export default function LeaseFinancialsView({ data }: { data: LeaseData }) {
    if (!data.metrics || !data.cashFlows) {
        return <div className="p-8 text-center text-zinc-500">Financial analysis not available</div>;
    }

    const m = data.metrics;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <KPICard title="Total Obligation" value={formatCurrency(m.totalObligation)} subtitle="Nominal Rent" delay={0} />
                <KPICard title="Present Value (PV)" value={formatCurrency(m.pv)} subtitle="@ 8% Discount" delay={0.1} />
                <KPICard title="Net Effective Rent" value={`${formatCurrency(m.ner)} / sqft`} subtitle="Annualized" delay={0.2} />
                <KPICard title="Avg Monthly" value={formatCurrency(m.averageMonthlyRent)} subtitle="Straight Line" delay={0.3} />
            </div>

            {/* Charts Section */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-2">Cash Flow Projection</h3>
                <p className="text-sm text-zinc-500 mb-4">Annualized cash outflows including base rent, escalations, and concessions.</p>
                <div className="mt-4">
                   <BarChart data={data.cashFlows} />
                </div>
            </div>

            {/* Rent Schedule Table */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-800 bg-zinc-900">
                    <h3 className="text-lg font-bold text-white">Rent Schedule Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-zinc-400">
                        <thead className="bg-zinc-800/50 text-zinc-500 uppercase font-medium text-xs">
                            <tr>
                                <th className="px-6 py-3">Period</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {data.cashFlows.slice(0, 12).map((cf, i) => ( // Show first year detail only for brevity
                                <tr key={i} className="hover:bg-zinc-800/30 transition-colors">
                                    <td className="px-6 py-3 text-white">Month {cf.period}</td>
                                    <td className="px-6 py-3 capitalize">
                                        <span className={`px-2 py-1 rounded text-xs ${getTypeColor(cf.type)}`}>
                                            {cf.type.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 font-mono">{cf.amount === 0 ? "Free Rent" : formatCurrency(cf.amount)}</td>
                                    <td className="px-6 py-3">{new Date(cf.date).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            <tr>
                                <td colSpan={4} className="px-6 py-3 text-center text-xs text-zinc-600 italic">
                                    ... {data.cashFlows.length - 12} more periods hidden
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

const KPICard = ({ title, value, subtitle, delay }: any) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors"
    >
        <p className="text-zinc-500 text-xs uppercase tracking-wider font-bold mb-2">{title}</p>
        <p className="text-2xl font-bold text-white mb-1">{value}</p>
        <p className="text-zinc-600 text-xs">{subtitle}</p>
    </motion.div>
);

const getTypeColor = (type: string) => {
    switch(type) {
        case 'base_rent': return "bg-blue-500/10 text-blue-400";
        case 'free_rent': return "bg-green-500/10 text-green-400";
        case 'ti_allowance': return "bg-purple-500/10 text-purple-400";
        case 'sublease_income': return "bg-orange-500/10 text-orange-400";
        default: return "bg-zinc-700/30 text-zinc-400";
    }
};

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
};
