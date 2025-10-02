
const API_KEY = "cmk9m6hr01qi6gquq3h0cmk9m6hr01qi6gquq3hg"
const SYMBOL = "SPY"


async function getStock(symbol) {
  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
    );
    const data = await res.json();

    if (data.c) {
      const price = data.c.toFixed(2);
      const high = data.h.toFixed(2);
      const low = data.l.toFixed(2);
      const netChange = (data.c - data.pc).toFixed(2);
      const percentChange = ((data.c - data.pc) / data.pc * 100).toFixed(2);

      document.getElementById("stock").innerHTML = `
        <div>${symbol}: $${price}</div>
        <div>H: $${high} | L: $${low}</div>
        <div>(${percentChange}%)</div>
      `;
    } else {
      document.getElementById("stock").innerText = "No data";
      console.error("API response error:", data);
    }
  } catch (err) {
    document.getElementById("stock").innerText = "Error loading stock";
    console.error(err);
  }
}

getStock(SYMBOL)

setInterval(() => {
    console.log("Refreshing stock...")
    getStock(SYMBOL)},
     60000)