const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
const stockSymbols = ["TSLA", "SHOP", "NVDA", "VTV", "GLOF", "VLUE", "DYNF", "QUAL", "USMV", "SIZE"]
const { showChart } = require("./chart.js")



function formatPrice(num) {
  return num.toFixed(2)
}


async function getStock(symbol) {
  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
    )
    const data = await response.json()

    if (data.c === undefined) {
      console.error("API response error:", data)
      return null
    }

    return {
      symbol: symbol,
      current: data.c,
      high: data.h,
      low: data.l,
      open: data.o,
      prevClose: data.pc,
      change: (data.c - data.o).toFixed(2),
      percent: (((data.c - data.o) / data.o) * 100).toFixed(2),
    };
  } catch (err) {
    console.error(err)
    return null
  }
}


async function updateStocks() {
  const stockContainer = document.getElementById("stock")
  stockContainer.innerHTML = ""

  for (const symbol of stockSymbols) {
    const stock = await getStock(symbol)
    if (!stock) continue


    const stockButton = document.createElement("button")
    stockButton.classList.add("stock-btn")
    stockButton.onclick = () => showChart(stock.symbol)

    const leftContainer = document.createElement("div")
    leftContainer.classList.add("stock-left")


    const symbolPrice = document.createElement("span")
    symbolPrice.textContent = `${stock.symbol}: $${formatPrice(stock.current)}`
    leftContainer.appendChild(symbolPrice)

 
    const high = document.createElement("span")
    high.textContent = `H: $${formatPrice(stock.high)}`
    leftContainer.appendChild(high)


    const low = document.createElement("span")
    low.textContent = `L: $${formatPrice(stock.low)}`
    leftContainer.appendChild(low)

    stockButton.appendChild(leftContainer)

    const rightContainer = document.createElement("div")
    rightContainer.classList.add("stock-right")

    const change = document.createElement("span")
    change.textContent = `${stock.change} (${stock.percent}%)`
    change.classList.add("stat")

    if (stock.change > 0) {
      change.style.color = "#4caf50"; // green
    } else if (stock.change < 0) {
      change.style.color = "#f44336"; // red
    } else {
      change.style.color = "#ffffff"; // neutral
    }

    rightContainer.appendChild(change)
    stockButton.appendChild(rightContainer)

    stockContainer.appendChild(stockButton)
  }
}


updateStocks()


setInterval(updateStocks, 60000)
