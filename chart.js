const Chart = require('chart.js/auto')
const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
const { ipcRenderer } = require('electron')

let activeChart = null
let activeTicker = null
let priceHistory = {}
let chartInterval = null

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
    const stockContainer = document.getElementById('stock-container')
    const chartContainer = document.getElementById('chart-container')
    const ctx = document.getElementById('stock-chart').getContext('2d')

    const chartHeight = 200
    const padding = 10
    ipcRenderer.send('resize-window', stockContainer.scrollHeight + chartContainer.scrollHeight + padding)

 
    if (activeTicker === ticker) {
        chartContainer.classList.remove('visible')
        if (activeChart) activeChart.destroy()
        activeChart = null
        activeTicker = null
        if (chartInterval) clearInterval(chartInterval)

        ipcRenderer.send('resize-window', stockContainer.scrollHeight + padding)
        return
    }

    if (activeChart) activeChart.destroy()
    if (chartInterval) clearInterval(chartInterval)
    priceHistory[ticker] = []


    const firstPoint = await getStockPrice(ticker)
    if (!firstPoint) return
    priceHistory[ticker].push(firstPoint)

    activeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [firstPoint.time.toLocaleTimeString()],
            datasets: [{
                label: ticker,
                data: [firstPoint.current],
                borderColor: '#4caf4f83',
                backgroundColor: 'rgba(76, 175, 80, 0.2)',
                tension: 0.2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: true }, y: { display: true } }
        }
    })

    chartContainer.classList.add('visible')
    activeTicker = ticker

    const newHeight = document.getElementById('app-container').scrollHeight + chartHeight + padding
    ipcRenderer.send('resize-window', newHeight)

    chartInterval = setInterval(async () => {
        const pricePoint = await getStockPrice(ticker)
        if (!pricePoint) return

        priceHistory[ticker].push(pricePoint)
        if (priceHistory[ticker].length > 30) priceHistory[ticker].shift()

        activeChart.data.labels = priceHistory[ticker].map(p => p.time.toLocaleTimeString())
        activeChart.data.datasets[0].data = priceHistory[ticker].map(p => p.current)
        activeChart.update()
    }, 5000)
}

module.exports = { showChart }
