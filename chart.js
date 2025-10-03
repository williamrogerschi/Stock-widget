const Chart = require('chart.js/auto')
const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
let activeChart = null
let activeTicker = null
let priceHistory = {}


async function getStockPrice(ticker) {
    try {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`)
        const data = await res.json()
        if (data.c === undefined) {
            console.error("API response error:", data)
            return null
        }
        return { current: data.c, time: new Date() }
    } catch (err) {
        console.error(err)
        return null
    }
}

async function showChart(ticker) {
    const chartContainer = document.getElementById('chart-container')
    const ctx = document.getElementById('stock-chart').getContext('2d')

    // Toggle off if clicking same ticker
    if (activeTicker === ticker) {
        chartContainer.style.display = 'none'
        if (activeChart) activeChart.destroy()
        activeTicker = null
        return
    }

    const pricePoint = await getStockPrice(ticker)
    if (!pricePoint) return

    // Initialize history array if doesn't exist
    if (!priceHistory[ticker]) priceHistory[ticker] = []
    priceHistory[ticker].push(pricePoint)

    // Limit history to last 20 points
    if (priceHistory[ticker].length > 20) priceHistory[ticker].shift()

    const labels = priceHistory[ticker].map(p => p.time.toLocaleTimeString())
    const prices = priceHistory[ticker].map(p => p.current)

    if (activeChart) activeChart.destroy()

    activeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: ticker,
                data: prices,
                borderColor: '#4caf50',
                backgroundColor: 'rgba(76, 175, 80, 0.2)',
                tension: 0.2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { display: true },
                y: { display: true }
            }
        }
    })

    chartContainer.style.display = 'block'
    activeTicker = ticker
}

module.exports = { showChart }