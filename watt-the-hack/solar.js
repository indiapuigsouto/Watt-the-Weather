function calculateSavings() {
const bill = parseFloat(document.getElementById("bill").value);
const sunHours = parseFloat(document.getElementById("sunHours").value);
const rate = parseFloat(document.getElementById("rate").value);

if (isNaN(bill) || isNaN(sunHours) || isNaN(rate)) {
alert("Please fill in all fields.");
return;
}

const monthlyUsage = bill / rate;
const dailyUsage = monthlyUsage / 30;
const systemSizeKW = dailyUsage / sunHours;

// Savings estimates
const annualSavings = bill * 12;
const lifetimeSavings = annualSavings * 20;


const carbonOffset = (annualSavings / rate) * 0.92; 

document.getElementById("systemSize").innerText = `Recommended System Size: £${systemSizeKW.toFixed(2)} kW`;
document.getElementById("annualSavings").innerText = `Estimated Annual Savings: £${annualSavings.toFixed(0)}`;
document.getElementById("lifetimeSavings").innerText = `20-Year Lifetime Savings: £${lifetimeSavings.toFixed(0)}`;
document.getElementById("carbonOffset").innerText = `Carbon Offset: $${carbonOffset.toFixed(0)} lbs CO₂ per year`;

document.getElementById("results").style.display = "block";
}