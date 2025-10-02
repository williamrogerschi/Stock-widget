
const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
const stockSymbols = ["TSLA", "SHOP", "SPY"]


async function getStock(symbol) {
  try {
    const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`);
    const data = await response.json();

    if (data.c === undefined) {
      console.error("API response error:", data);
      return null;
    }

    return {
      symbol: symbol,
      current: data.c,
      high: data.h,
      low: data.l,
      open: data.o,
      prevClose: data.pc,
      change: (data.c - data.pc).toFixed(2),
      percent: (((data.c - data.pc)/data.pc)*100).toFixed(2)
    };
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Update DOM
async function updateStocks() {
  const stockContainer = document.getElementById("stock");
  stockContainer.innerHTML = ""; // clear old data

  for (const symbol of stockSymbols) {
    const stock = await getStock(symbol);
    if (stock) {
      const span = document.createElement("span");
      span.textContent = `${stock.symbol}: $${stock.current} H:${stock.high} L:${stock.low} ${stock.percent}%`;
      stockContainer.appendChild(span);
    }
  }
}


updateStocks();

setInterval(updateStocks, 10000);