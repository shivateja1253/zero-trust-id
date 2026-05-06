import { network } from "hardhat";
import fs from "fs";

const { ethers } = await network.create("localhost");

const [deployer] = await ethers.getSigners();
console.log(`Deploying with account: ${deployer.address}`);

const didRegistry = await ethers.deployContract("DIDRegistry");
await didRegistry.waitForDeployment();
console.log(`DIDRegistry deployed to: ${await didRegistry.getAddress()}`);

const credentialVerifier = await ethers.deployContract("CredentialVerifier");
await credentialVerifier.waitForDeployment();
console.log(`CredentialVerifier deployed to: ${await credentialVerifier.getAddress()}`);

const addresses = {
  DIDRegistry: await didRegistry.getAddress(),
  CredentialVerifier: await credentialVerifier.getAddress(),
};

fs.writeFileSync("./scripts/contract-addresses.json", JSON.stringify(addresses, null, 2));
console.log("Addresses saved to scripts/contract-addresses.json");
