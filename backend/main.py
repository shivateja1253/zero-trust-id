from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from web3 import Web3
import json, os, time, hashlib
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes, serialization

app = FastAPI(title="Zero Trust Identity API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect to local blockchain
w3 = Web3(Web3.HTTPProvider("http://127.0.0.1:8545"))

# Load contract addresses
with open("scripts/contract-addresses.json") as f:
    addresses = json.load(f)

# Load ABIs
with open("artifacts/contracts/DIDRegistry.sol/DIDRegistry.json") as f:
    did_abi = json.load(f)["abi"]

with open("artifacts/contracts/CredentialVerifier.sol/CredentialVerifier.json") as f:
    cred_abi = json.load(f)["abi"]

did_contract = w3.eth.contract(address=addresses["DIDRegistry"], abi=did_abi)
cred_contract = w3.eth.contract(address=addresses["CredentialVerifier"], abi=cred_abi)

# Use first test account as admin
admin = w3.eth.accounts[0]

class RegisterDIDRequest(BaseModel):
    did: str
    public_key: str
    service_endpoint: str
    account: str

class IssueCredentialRequest(BaseModel):
    did: str
    credential_type: str
    expires_in_days: int

class VerifyRequest(BaseModel):
    credential_id: str

@app.get("/")
def root():
    return {"status": "Zero Trust Identity API running", "chain_id": w3.eth.chain_id}

@app.post("/identity/register")
def register_did(req: RegisterDIDRequest):
    try:
        tx = did_contract.functions.registerDID(
            req.did, req.public_key, req.service_endpoint
        ).transact({"from": req.account})
        receipt = w3.eth.wait_for_transaction_receipt(tx)
        return {
            "success": True,
            "did": req.did,
            "tx_hash": receipt.transactionHash.hex(),
            "block": receipt.blockNumber
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/identity/resolve/{did}")
def resolve_did(did: str):
    try:
        doc = did_contract.functions.resolveDID(did).call()
        return {
            "did": did,
            "owner": doc[0],
            "public_key": doc[1],
            "service_endpoint": doc[2],
            "active": doc[3],
            "created": doc[4],
            "updated": doc[5]
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail="DID not found")

@app.post("/credential/issue")
def issue_credential(req: IssueCredentialRequest):
    try:
        expires_at = int(time.time()) + (req.expires_in_days * 86400)
        credential_hash = w3.keccak(text=f"{req.did}{req.credential_type}{time.time()}")
        tx = cred_contract.functions.issueCredential(
            req.did, req.credential_type, expires_at, credential_hash
        ).transact({"from": admin})
        receipt = w3.eth.wait_for_transaction_receipt(tx)
        return {
            "success": True,
            "did": req.did,
            "credential_type": req.credential_type,
            "expires_at": expires_at,
            "tx_hash": receipt.transactionHash.hex()
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/credential/verify/{credential_id}")
def verify_credential(credential_id: str):
    try:
        cred_id_bytes = bytes.fromhex(credential_id.replace("0x", ""))
        is_valid = cred_contract.functions.verifyCredential(cred_id_bytes).call()
        return {"credential_id": credential_id, "valid": is_valid}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/audit/logs")
def get_audit_logs():
    try:
        did_events = did_contract.events.DIDRegistered.get_logs(from_block=0)
        cred_events = cred_contract.events.CredentialIssued.get_logs(from_block=0)
        logs = []
        for e in did_events:
            logs.append({
                "type": "DID_REGISTERED",
                "did": e.args.did,
                "owner": e.args.owner,
                "timestamp": e.args.timestamp,
                "block": e.blockNumber
            })
        for e in cred_events:
            logs.append({
                "type": "CREDENTIAL_ISSUED",
                "did": e.args.did,
                "issuer": e.args.issuer,
                "timestamp": e.args.timestamp,
                "block": e.blockNumber
            })
        return {"logs": sorted(logs, key=lambda x: x["timestamp"], reverse=True)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
