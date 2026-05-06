import { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function App() {
  const [activeTab, setActiveTab] = useState("register");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const [did, setDid] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [serviceEndpoint, setServiceEndpoint] = useState("");
  const [account, setAccount] = useState("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266");
  const [resolveDid, setResolveDid] = useState("");
  const [credDid, setCredDid] = useState("");
  const [credType, setCredType] = useState("");
  const [expiryDays, setExpiryDays] = useState(30);
  const [logs, setLogs] = useState([]);

  const handleRegister = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.post(`${API}/identity/register`, {
        did, public_key: publicKey, service_endpoint: serviceEndpoint, account
      });
      setResult(res.data);
    } catch (e) { setError(e.response?.data?.detail || e.message); }
    setLoading(false);
  };

  const handleResolve = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.get(`${API}/identity/resolve/${resolveDid}`);
      setResult(res.data);
    } catch (e) { setError(e.response?.data?.detail || e.message); }
    setLoading(false);
  };

  const handleIssue = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await axios.post(`${API}/credential/issue`, {
        did: credDid, credential_type: credType, expires_in_days: expiryDays
      });
      setResult(res.data);
    } catch (e) { setError(e.response?.data?.detail || e.message); }
    setLoading(false);
  };

  const handleLogs = async () => {
    setLoading(true); setError(null);
    try {
      const res = await axios.get(`${API}/audit/logs`);
      setLogs(res.data.logs);
    } catch (e) { setError(e.response?.data?.detail || e.message); }
    setLoading(false);
  };

  const inputStyle = {
    width: "100%", padding: "10px 12px", background: "#f8fafc",
    border: "1px solid #cbd5e1", borderRadius: 6, color: "#1e293b",
    fontSize: 13, boxSizing: "border-box", outline: "none"
  };

  const btnPrimary = {
    padding: "12px", background: "#1d4ed8", border: "none",
    borderRadius: 6, color: "#fff", cursor: "pointer",
    fontSize: 13, letterSpacing: 1, marginTop: 8, width: "100%"
  };

  const tabs = ["register", "resolve", "issue", "audit"];

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#1e293b", fontFamily: "Inter, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "#1e40af", padding: "18px 40px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
        <h1 style={{ margin: 0, fontSize: 18, color: "#fff", letterSpacing: 2, fontWeight: 700 }}>ZERO TRUST IDENTITY SYSTEM</h1>
        <div style={{ marginLeft: "auto", fontSize: 12, color: "#93c5fd", background: "#1e3a8a", padding: "4px 12px", borderRadius: 20 }}>
          Chain: localhost:8545
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: "40px auto", padding: "0 20px" }}>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Network", value: "Localhost", color: "#22c55e" },
            { label: "Status", value: "Active", color: "#22c55e" },
            { label: "Protocol", value: "W3C DID", color: "#3b82f6" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "16px 20px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1, marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 0 }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setResult(null); setError(null); if (tab === "audit") handleLogs(); }}
              style={{
                padding: "10px 22px", cursor: "pointer", fontSize: 12, letterSpacing: 1,
                textTransform: "uppercase", fontWeight: 600, border: "1px solid #e2e8f0",
                borderBottom: activeTab === tab ? "none" : "1px solid #e2e8f0",
                background: activeTab === tab ? "#fff" : "#f1f5f9",
                color: activeTab === tab ? "#1d4ed8" : "#64748b",
                borderRadius: "8px 8px 0 0",
                zIndex: activeTab === tab ? 1 : 0, position: "relative"
              }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0 8px 8px 8px", padding: 30, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>

          {/* REGISTER */}
          {activeTab === "register" && (
            <div>
              <h2 style={{ color: "#1e293b", fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>Register Decentralized Identity</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "DID", val: did, set: setDid, placeholder: "did:ethr:0x..." },
                  { label: "Public Key", val: publicKey, set: setPublicKey, placeholder: "0x04..." },
                  { label: "Service Endpoint", val: serviceEndpoint, set: setServiceEndpoint, placeholder: "https://..." },
                  { label: "Account", val: account, set: setAccount, placeholder: "0x..." },
                ].map(({ label, val, set, placeholder }) => (
                  <div key={label}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600 }}>{label}</div>
                    <input value={val} onChange={e => set(e.target.value)} placeholder={placeholder} style={inputStyle} />
                  </div>
                ))}
                <button onClick={handleRegister} disabled={loading} style={btnPrimary}>
                  {loading ? "Registering..." : "Register Identity"}
                </button>
              </div>
            </div>
          )}

          {/* RESOLVE */}
          {activeTab === "resolve" && (
            <div>
              <h2 style={{ color: "#1e293b", fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>Resolve DID Document</h2>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600 }}>DID</div>
              <div style={{ display: "flex", gap: 10 }}>
                <input value={resolveDid} onChange={e => setResolveDid(e.target.value)} placeholder="did:ethr:0x..." style={{ ...inputStyle, flex: 1 }} />
                <button onClick={handleResolve} disabled={loading}
                  style={{ padding: "10px 20px", background: "#1d4ed8", border: "none", borderRadius: 6, color: "#fff", cursor: "pointer", fontSize: 13, whiteSpace: "nowrap" }}>
                  {loading ? "..." : "Resolve"}
                </button>
              </div>
            </div>
          )}

          {/* ISSUE */}
          {activeTab === "issue" && (
            <div>
              <h2 style={{ color: "#1e293b", fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>Issue Verifiable Credential</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "DID", val: credDid, set: setCredDid, placeholder: "did:ethr:0x..." },
                  { label: "Credential Type", val: credType, set: setCredType, placeholder: "AccessCredential" },
                ].map(({ label, val, set, placeholder }) => (
                  <div key={label}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600 }}>{label}</div>
                    <input value={val} onChange={e => set(e.target.value)} placeholder={placeholder} style={inputStyle} />
                  </div>
                ))}
                <div>
                  <div style={{ fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600 }}>Expires In (Days)</div>
                  <input type="number" value={expiryDays} onChange={e => setExpiryDays(e.target.value)} style={inputStyle} />
                </div>
                <button onClick={handleIssue} disabled={loading} style={btnPrimary}>
                  {loading ? "Issuing..." : "Issue Credential"}
                </button>
              </div>
            </div>
          )}

          {/* AUDIT */}
          {activeTab === "audit" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ color: "#1e293b", fontSize: 15, fontWeight: 700, margin: 0 }}>On-Chain Audit Log</h2>
                <button onClick={handleLogs} style={{ padding: "8px 16px", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 6, color: "#64748b", cursor: "pointer", fontSize: 12 }}>
                  Refresh
                </button>
              </div>
              {logs.length === 0 ? (
                <div style={{ color: "#94a3b8", fontSize: 13, textAlign: "center", padding: 40 }}>No events found</div>
              ) : (
                logs.map((log, i) => (
                  <div key={i} style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: 16, marginBottom: 10, borderLeft: `4px solid ${log.type === "DID_REGISTERED" ? "#22c55e" : "#f59e0b"}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ color: log.type === "DID_REGISTERED" ? "#16a34a" : "#d97706", fontSize: 12, fontWeight: 700 }}>{log.type}</span>
                      <span style={{ color: "#94a3b8", fontSize: 11 }}>Block {log.block}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "#475569" }}>DID: {log.did}</div>
                    <div style={{ fontSize: 12, color: "#475569" }}>{log.owner ? `Owner: ${log.owner}` : `Issuer: ${log.issuer}`}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{new Date(log.timestamp * 1000).toLocaleString()}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Result */}
          {result && (
            <div style={{ marginTop: 24, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#16a34a", fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>SUCCESS</div>
              <pre style={{ margin: 0, fontSize: 12, color: "#166534", overflow: "auto" }}>{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ marginTop: 24, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#dc2626", fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>ERROR</div>
              <pre style={{ margin: 0, fontSize: 12, color: "#991b1b" }}>{error}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
