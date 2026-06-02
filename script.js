// GANTIKAN DENGAN API KEY ANDA SENDIRI
const API_KEY = "d8f6qdpr01qub7kg4n10d8f6qdpr01qub7kg4n1g";
let portfolio =
JSON.parse(localStorage.getItem("portfolio")) || [];

function savePortfolio() {
    localStorage.setItem(
        "portfolio",
        JSON.stringify(portfolio)
    );
}

function addStock() {

    const ticker =
        document.getElementById("ticker")
            .value
            .trim()
            .toUpperCase();

    const qty =
        parseFloat(
            document.getElementById("quantity").value
        );

    const avgCost =
        parseFloat(
            document.getElementById("avgCost").value
        );

    if (!ticker || isNaN(qty) || isNaN(avgCost)) {
        alert("Please fill all fields correctly.");
        return;
    }

    portfolio.push({
        ticker,
        qty,
        avgCost
    });

    savePortfolio();

    document.getElementById("ticker").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("avgCost").value = "";

    renderPortfolio();

    loadTradingView(ticker);
}

function deleteStock(index) {

    if (index < 0 || index >= portfolio.length) {
        return;
    }

    portfolio.splice(index, 1);

    savePortfolio();

    renderPortfolio();

    if (portfolio.length > 0) {
        loadTradingView(portfolio[0].ticker);
    } else {
        const chart = document.getElementById("tvchart");
        if (chart) {
            chart.innerHTML = "";
        }
    }
}

async function getPrice(symbol) {

    try {

        const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        return Number(data.c) || 0;

    } catch (err) {

        console.error(
            `Failed to get price for ${symbol}`,
            err
        );

        return 0;
    }
}

async function renderPortfolio() {

    const table =
        document.getElementById("portfolioTable");

    if (!table) {
        return;
    }

    table.innerHTML = "";

    let totalValue = 0;
    let totalPL = 0;

    for (let i = 0; i < portfolio.length; i++) {

        const stock = portfolio[i];

        const currentPrice =
            await getPrice(stock.ticker);

        const marketValue =
            stock.qty * currentPrice;

        const profit =
            (currentPrice - stock.avgCost) *
            stock.qty;

        totalValue += marketValue;
        totalPL += profit;

        table.innerHTML += `
        <tr>
            <td>${stock.ticker}</td>
            <td>${stock.qty}</td>
            <td>$${stock.avgCost.toFixed(2)}</td>
            <td>$${currentPrice.toFixed(2)}</td>
            <td>${profit.toFixed(2)}</td>
            <td>
                <button onclick="deleteStock(${i})">
                    Delete
                </button>
            </td>
        </tr>
        `;
    }

    const portfolioValue =
        document.getElementById("portfolioValue");

    const portfolioPL =
        document.getElementById("portfolioPL");

    if (portfolioValue) {
        portfolioValue.innerText =
            "$" + totalValue.toFixed(2);
    }

    if (portfolioPL) {
        portfolioPL.innerText =
            "$" + totalPL.toFixed(2);
    }
}

function loadTradingView(symbol){

    document.getElementById("tvchart").innerHTML = `

    <iframe
        src="https://s.tradingview.com/widgetembed/?symbol=NASDAQ:${symbol}&interval=D&theme=dark"
        width="100%"
        height="600"
        frameborder="0">
    </iframe>

    `;
}

renderPortfolio();

if (portfolio.length > 0) {
    loadTradingView(
        portfolio[0].ticker
    );
}

// Refresh harga setiap 30 saat
setInterval(
    renderPortfolio,
    30000
);