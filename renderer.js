const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
const stockSymbols = ["TSLA", "SHOP", "NVDA", "VTV", "GLOF", "VLUE", "DYNF", "QUAL", "USMV"]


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


    const stockRow = document.createElement("div")
    stockRow.classList.add("stock-row")


    const symbolPrice = document.createElement("span")
    symbolPrice.textContent = `${stock.symbol}: $${formatPrice(stock.current)}`
    stockRow.appendChild(symbolPrice)

 
    const high = document.createElement("span")
    high.textContent = `H: $${formatPrice(stock.high)}`
    stockRow.appendChild(high)


    const low = document.createElement("span")
    low.textContent = `L: $${formatPrice(stock.low)}`
    stockRow.appendChild(low)

    const change = document.createElement("span")
    change.textContent = `${stock.change} (${stock.percent}%)`

    if (stock.change > 0) {
      change.style.color = "#4caf50"; // green
    } else if (stock.change < 0) {
      change.style.color = "#f44336"; // red
    } else {
      change.style.color = "#ffffff"; // neutral
    }

    stockRow.appendChild(change)

    stockContainer.appendChild(stockRow)
  }
}


updateStocks()


setInterval(updateStocks, 60000)
