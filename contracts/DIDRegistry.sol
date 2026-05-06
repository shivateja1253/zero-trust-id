// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DIDRegistry {
    struct DIDDocument {
        address owner;
        string publicKey;
        string serviceEndpoint;
        bool active;
        uint256 created;
        uint256 updated;
    }

    mapping(string => DIDDocument) private didDocuments;
    mapping(address => string) private addressToDID;

    event DIDRegistered(string did, address owner, uint256 timestamp);
    event DIDRevoked(string did, address owner, uint256 timestamp);
    event DIDUpdated(string did, address owner, uint256 timestamp);

    modifier onlyDIDOwner(string memory did) {
        require(didDocuments[did].owner == msg.sender, "Not DID owner");
        _;
    }

    modifier didExists(string memory did) {
        require(didDocuments[did].owner != address(0), "DID does not exist");
        _;
    }

    function registerDID(
        string memory did,
        string memory publicKey,
        string memory serviceEndpoint
    ) external {
        require(didDocuments[did].owner == address(0), "DID already exists");
        require(bytes(addressToDID[msg.sender]).length == 0, "Address already has DID");

        didDocuments[did] = DIDDocument({
            owner: msg.sender,
            publicKey: publicKey,
            serviceEndpoint: serviceEndpoint,
            active: true,
            created: block.timestamp,
            updated: block.timestamp
        });

        addressToDID[msg.sender] = did;
        emit DIDRegistered(did, msg.sender, block.timestamp);
    }

    function resolveDID(string memory did)
        external
        view
        didExists(did)
        returns (DIDDocument memory)
    {
        return didDocuments[did];
    }

    function revokeDID(string memory did)
        external
        onlyDIDOwner(did)
        didExists(did)
    {
        didDocuments[did].active = false;
        didDocuments[did].updated = block.timestamp;
        emit DIDRevoked(did, msg.sender, block.timestamp);
    }

    function updateDID(
        string memory did,
        string memory newPublicKey,
        string memory newServiceEndpoint
    ) external onlyDIDOwner(did) didExists(did) {
        didDocuments[did].publicKey = newPublicKey;
        didDocuments[did].serviceEndpoint = newServiceEndpoint;
        didDocuments[did].updated = block.timestamp;
        emit DIDUpdated(did, msg.sender, block.timestamp);
    }

    function getDIDByAddress(address owner) external view returns (string memory) {
        return addressToDID[owner];
    }

    function isDIDActive(string memory did) external view returns (bool) {
        return didDocuments[did].active;
    }
}
