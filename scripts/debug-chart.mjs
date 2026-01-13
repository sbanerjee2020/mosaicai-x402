
// Mock types
const DEFAULT_DISCOUNT_RATE = 0.08;

function generateCashFlows(financials, startDateStr, months) {
    const flows = [];
    const startDate = new Date(startDateStr);

    for (let i = 1; i <= months; i++) {
        // Simple logic for test
        let rent = 5000; // Mock base rent
        flows.push({
            period: i,
            date: new Date().toISOString(),
            amount: rent,
            type: 'base_rent'
        });
    }
    return flows;
}

// Chart Logic reproduction
function getChartData(data) {
    const yearlyData = [];
    data.forEach(d => {
        if (d.period === 0) return;
        const year = Math.ceil(d.period / 12);
        if (!yearlyData[year]) yearlyData[year] = { year, amount: 0 };
        yearlyData[year].amount += d.amount;
    });
    return Object.values(yearlyData);
}

// Test
const flows = generateCashFlows({}, new Date().toISOString(), 60);
console.log("Generated Flows Count:", flows.length);

const chartData = getChartData(flows);
console.log("Chart Data:", JSON.stringify(chartData, null, 2));

const maxVal = Math.max(...chartData.map(d => d.amount));
console.log("Max Val:", maxVal);
