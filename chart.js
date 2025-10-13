const Chart = require('chart.js/auto')
const { ipcRenderer } = require('electron')
const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"

let activeChart = null
let activeTicker = null
let priceHistory = {}
let chartInterval = null

async function getStockPrice(ticker) {
  try {
    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`)
    const data = await res.json()
    if (data.c === undefined) return null
    return { current: data.c, time: new Date() }
  } catch (err) {
    console.error(err)
    return null
  }
}

async function showChart(ticker) {
  const chartContainer = document.getElementById('chart-container')
  const stockContainer = document.getElementById('stock-container')
  const ctx = document.getElementById('stock-chart').getContext('2d')
  const chartHeight = 200
  const padding = 10

  // If clicking the same ticker, hide chart
  if (activeTicker === ticker) {
    chartContainer.classList.remove('visible')
    if (activeChart) activeChart.destroy()
    activeChart = null
    activeTicker = null
    if (chartInterval) clearInterval(chartInterval)

    // Wait for transition before resizing back down
    setTimeout(() => {
      const newHeight = stockContainer.offsetHeight + padding
      ipcRenderer.send('resize-window', newHeight)
    }, 300)
    return
  }

  // If switching to a new ticker, destroy old chart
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

  // Show chart and mark ticker as active
  chartContainer.classList.add('visible')
  activeTicker = ticker

  // Wait for CSS transition to finish, then resize window
  setTimeout(() => {
    const totalHeight = stockContainer.offsetHeight + chartHeight + padding
    ipcRenderer.send('resize-window', totalHeight)
  }, 300)

  // Keep chart updating every few seconds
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
