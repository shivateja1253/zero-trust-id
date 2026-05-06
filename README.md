Three layers:

**Smart Contracts (Solidity)**
- `DIDRegistry.sol` — handles identity registration, resolution, and revocation. Every DID maps to an owner address and a public key. Nobody can modify your DID except you.
- `CredentialVerifier.sol` — handles credential issuance and verification. Credentials are tied to DIDs, signed by authorized issuers, and have expiry timestamps enforced on-chain.

**Backend (Python + FastAPI)**
Connects to the blockchain via Web3.py. Handles identity creation, credential issuance, and verification requests. All state lives on-chain — the backend is stateless.

**Frontend (React)**
Dashboard with four panels — Register identity, Resolve DID document, Issue credentials, and an on-chain audit log that pulls events directly from the blockchain.

---

## Tech Stack

- Solidity 0.8.28
- Hardhat 3 (private Ethereum node)
- Python 3 + FastAPI + Web3.py
- React + Vite
- W3C DID standard

---

## Running it locally

**1. Clone the repo**
```bash
git clone https://github.com/YOUR_USERNAME/zero-trust-id
cd zero-trust-id
```

**2. Install dependencies**
```bash
npm install
pip install web3 fastapi uvicorn python-dotenv cryptography --break-system-packages
```

**3. Start the local blockchain**
```bash
npx hardhat node
```

**4. Deploy the contracts (new terminal)**
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**5. Start the backend (new terminal)**
```bash
uvicorn backend.main:app --reload --port 8000
```

**6. Start the frontend (new terminal)**
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/identity/register` | Register a new DID on-chain |
| GET | `/identity/resolve/:did` | Resolve a DID document |
| POST | `/credential/issue` | Issue a verifiable credential |
| GET | `/credential/verify/:id` | Verify a credential |
| GET | `/audit/logs` | Pull all on-chain identity events |

---

## How the Zero Trust model works

Normal systems: user logs in once, gets a session token, trust is assumed for the rest of the session.

This system: every request resolves the DID from the blockchain, checks the credential is valid and not expired, verifies the cryptographic signature, then grants or denies. No session. No implicit trust. Every single request is verified from scratch against immutable on-chain state.

If a credential is revoked, access is denied instantly — no cache to poison, no database to tamper with.

---

## Project Structure
