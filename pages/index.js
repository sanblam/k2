import { useState } from "react";

export default function Home() {
  const [paid, setPaid] = useState("");
  const [received, setReceived] = useState("");
  const [fromCurrency, setFromCurrency] = useState("GBP");
  const [toCurrency, setToCurrency] = useState("USD");
  const [results, setResults] = useState(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const currencies = [
    "GBP", "USD", "EUR", "JPY", "CHF", "CNY", "NZD", "SGD",
    "INR", "AUD", "CAD", "HKD", "MYR", "NOK", "ZAR", "SEK",
    "AED", "CZK", "DKK", "HRK", "HUF", "KES", "MXN", "PLN",
    "RON", "SAR", "TRY"
  ];

  const calculateMarkup = async () => {
    if (!paid || !received || !fromCurrency || !toCurrency) return;
    setLoading(true);
    try {
      const res = await fetch(`https://api.exchangerate.host/latest?base=${fromCurrency}&symbols=${toCurrency}`);
      const data = await res.json();
      const interbankRate = data.rates[toCurrency];
      const userRate = parseFloat(received) / parseFloat(paid);
      const markup = ((interbankRate - userRate) / interbankRate) * 100;
      const hiddenCost = parseFloat(paid) * (interbankRate - userRate);
      setResults({ interbankRate, userRate, markup, hiddenCost });
    } catch (error) {
      console.error("Error:", error);
    }
    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
      <div style={{ border: '1px solid #ccc', borderRadius: 10, padding: 20 }}>
        <h1>FX Markup Calculator</h1>

        <label>I Paid</label><br />
        <input type="number" value={paid} onChange={(e) => setPaid(e.target.value)} style={{ width: '100%', padding: 8 }} />
        <select value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 8 }}>
          {currencies.map(cur => <option key={cur} value={cur}>{cur}</option>)}
        </select>

        <label style={{ marginTop: 15, display: 'block' }}>I Received</label>
        <input type="number" value={received} onChange={(e) => setReceived(e.target.value)} style={{ width: '100%', padding: 8 }} />
        <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 8 }}>
          {currencies.map(cur => <option key={cur} value={cur}>{cur}</option>)}
        </select>

        <label style={{ marginTop: 15, display: 'block' }}>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: 8 }} />

        <button onClick={calculateMarkup} disabled={loading} style={{ marginTop: 15, backgroundColor: '#0070f3', color: '#fff', padding: '10px 20px', border: 'none', borderRadius: 5 }}>
          {loading ? "Calculating..." : "Calculate FX Markup"}
        </button>

        {results && (
          <div style={{ marginTop: 20 }}>
            <p><strong>Interbank Rate:</strong> {results.interbankRate.toFixed(4)}</p>
            <p><strong>Your Rate:</strong> {results.userRate.toFixed(4)}</p>
            <p><strong>Markup:</strong> {results.markup.toFixed(2)}%</p>
            <p><strong>Hidden Cost:</strong> {results.hiddenCost.toFixed(2)} {fromCurrency}</p>
          </div>
        )}
      </div>
    </main>
  );
}