import { CashFlowItem, LeaseData, LeaseFinancials, LeaseMetrics, RentStep } from "@/types/property";

// CONSTANTS
const DEFAULT_DISCOUNT_RATE = 0.08; // 8%

// --- CORE CALCULATORS ---

/**
 * Calculates Present Value (PV) of a series of cash flows.
 * PV = Sum( CashFlow / (1 + r)^n )
 */
export function calculatePV(cashFlows: CashFlowItem[], discountRate: number = DEFAULT_DISCOUNT_RATE): number {
    let pv = 0;
    // Monthly rate approx
    const r = discountRate / 12;

    cashFlows.forEach(cf => {
        // We assume end-of-period payments
        // If Period 1, we discount back 1 month.
        const discountFactor = Math.pow(1 + r, cf.period);
        pv += cf.amount / discountFactor;
    });

    return pv;
}

/**
 * Calculates Net Effective Rent (NER).
 * NER = (PV - PV_Concessions) / (Area * Term_Years) ... simplified often.
 * Standard formula: Amortize PV over term at discount rate.
 * PMT = PV * [r(1+r)^n] / [(1+r)^n - 1]
 * NER/sqft = (PMT * 12) / Area
 */
export function calculateNER(pv: number, months: number, area: number, discountRate: number = DEFAULT_DISCOUNT_RATE): number {
    if (months <= 0 || area <= 0) return 0;

    const r = discountRate / 12;
    // Payment for a loan of size PV
    const pmt = (pv * r) / (1 - Math.pow(1 + r, -months));

    // Annualized per sqft
    return (pmt * 12) / area;
}

/**
 * Generates monthly cash flow series from lease inputs.
 */
export function generateCashFlows(
    financials: LeaseFinancials,
    startDateStr: string,
    months: number
): CashFlowItem[] {
    const flows: CashFlowItem[] = [];
    const startDate = new Date(startDateStr);

    for (let i = 1; i <= months; i++) {
        const currentDate = new Date(startDate);
        currentDate.setMonth(startDate.getMonth() + (i - 1));

        // 1. Base Rent
        let rent = getAmountForPeriod(financials.rentSchedule, i);

        // 2. Free Rent Override
        if (financials.freeRentMonths.includes(i)) {
            flows.push({
                period: i,
                date: currentDate.toISOString(),
                amount: 0,
                type: 'free_rent'
            });
        } else {
            flows.push({
                period: i,
                date: currentDate.toISOString(),
                amount: rent,
                type: 'base_rent'
            });
        }

        // 3. Sublease Income (Negative Cost -> Positive Cash Flow for tenant perspective? 
        // Wait, usually we model "Cost to Occupier". So Rent = Positive Cost. Income = Negative Cost.)
        // Let's model "Net Obligation" where +ve is YOU PAY, -ve is YOU RECEIVE.
        const income = getAmountForPeriod(financials.subleaseIncome, i);
        if (income > 0) {
            flows.push({
                period: i,
                date: currentDate.toISOString(),
                amount: -income,
                type: 'sublease_income'
            });
        }
    }

    // 4. TI Allowance (Day 1 Cash In -> Negative Cost)
    if (financials.improvementAllowance > 0) {
        flows.push({
            period: 0, // Upfront
            date: startDate.toISOString(),
            amount: -financials.improvementAllowance,
            type: 'ti_allowance'
        });
    }

    return flows;
}

function getAmountForPeriod(schedule: RentStep[], month: number): number {
    const step = schedule.find(s => month >= s.startMonth && month <= s.endMonth);
    return step ? step.amount : 0;
}

// --- MASTER ANALYZER ---

export function analyzeLease(data: LeaseData): LeaseData {
    // If no financials, try to infer basic ones from raw data
    // For now, let's assume we build a default set if missing
    let financials = data.financials;

    // Data Hydration: Ensure financials object is robust
    const rawRent = String(data.monthlyRent || "0");
    const monthlyRent = parseFloat(rawRent.replace(/[^0-9.]/g, ""));

    // Calculate Lease Months safely
    let months = 60;
    if (data.leaseStartDate && data.leaseEndDate) {
        const start = new Date(data.leaseStartDate);
        const end = new Date(data.leaseEndDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
        }
    }
    if (months <= 0) months = 60;

    if (!financials) {
        financials = {
            rentSchedule: [],
            subleaseIncome: [],
            freeRentMonths: [],
            improvementAllowance: 0,
            discountRate: DEFAULT_DISCOUNT_RATE,
            area: 1000
        };
    }

    // Checking for partial data (even if financials existed)
    if (!financials.rentSchedule) financials.rentSchedule = [];
    if (!financials.subleaseIncome) financials.subleaseIncome = [];
    if (!financials.freeRentMonths) financials.freeRentMonths = [];

    // Fallback: Populate rent schedule if empty
    if (financials.rentSchedule.length === 0) {
        console.log(`[analyzeLease] Populating default rent schedule with: ${monthlyRent}`);
        financials.rentSchedule = [{ startMonth: 1, endMonth: months, amount: monthlyRent, description: "Base Rent" }];
    }

    // Recalculate everything
    let leaseMonths = 60;
    let startDateObj = new Date();

    if (data.leaseStartDate && !isNaN(new Date(data.leaseStartDate).getTime())) {
        startDateObj = new Date(data.leaseStartDate);

        if (data.leaseEndDate && !isNaN(new Date(data.leaseEndDate).getTime())) {
            const end = new Date(data.leaseEndDate);
            leaseMonths = (end.getFullYear() - startDateObj.getFullYear()) * 12 + (end.getMonth() - startDateObj.getMonth());
            if (leaseMonths <= 0) leaseMonths = 60; // Fallback for bad dates
        }
    } else {
        // Construct default start date if missing
        const y = new Date().getFullYear();
        data.leaseStartDate = `${y}-01-01`;
        data.leaseEndDate = `${y + 5}-12-31`;
        startDateObj = new Date(data.leaseStartDate);
    }

    const cashFlows = generateCashFlows(financials, data.leaseStartDate || new Date().toISOString(), leaseMonths);

    // Sum flows for PV ( Net Obligation )
    // Consolidate per period for PV calc
    const netFlows = new Map<number, number>();
    cashFlows.forEach(cf => {
        const val = netFlows.get(cf.period) || 0;
        netFlows.set(cf.period, val + cf.amount);
    });

    const consolidatedFlows: CashFlowItem[] = Array.from(netFlows.entries()).map(([p, amt]) => ({
        period: p,
        amount: amt,
        date: "",
        type: 'base_rent' as const
    })).sort((a, b) => a.period - b.period);

    const pv = calculatePV(consolidatedFlows, financials.discountRate);
    const totalObligation = consolidatedFlows.reduce((sum, f) => sum + f.amount, 0);
    const ner = calculateNER(pv, leaseMonths, financials.area, financials.discountRate);

    return {
        ...data,
        financials,
        cashFlows,
        metrics: {
            pv: isNaN(pv) ? 0 : pv,
            ner: isNaN(ner) ? 0 : ner,
            totalObligation: isNaN(totalObligation) ? 0 : totalObligation,
            averageMonthlyRent: leaseMonths > 0 ? totalObligation / leaseMonths : 0
        }
    };
}
