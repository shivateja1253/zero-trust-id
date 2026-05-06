// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CredentialVerifier {
    struct Credential {
        string did;
        string credentialType;
        address issuer;
        uint256 issuedAt;
        uint256 expiresAt;
        bool revoked;
        bytes32 credentialHash;
    }

    mapping(bytes32 => Credential) private credentials;
    mapping(string => bytes32[]) private didCredentials;
    mapping(address => bool) private authorizedIssuers;
    address public admin;

    event CredentialIssued(bytes32 credentialId, string did, address issuer, uint256 timestamp);
    event CredentialRevoked(bytes32 credentialId, address issuer, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender], "Not authorized issuer");
        _;
    }

    constructor() {
        admin = msg.sender;
        authorizedIssuers[msg.sender] = true;
    }

    function addIssuer(address issuer) external onlyAdmin {
        authorizedIssuers[issuer] = true;
    }

    function issueCredential(
        string memory did,
        string memory credentialType,
        uint256 expiresAt,
        bytes32 credentialHash
    ) external onlyIssuer returns (bytes32) {
        bytes32 credentialId = keccak256(
            abi.encodePacked(did, credentialType, msg.sender, block.timestamp)
        );

        credentials[credentialId] = Credential({
            did: did,
            credentialType: credentialType,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            expiresAt: expiresAt,
            revoked: false,
            credentialHash: credentialHash
        });

        didCredentials[did].push(credentialId);
        emit CredentialIssued(credentialId, did, msg.sender, block.timestamp);
        return credentialId;
    }

    function verifyCredential(bytes32 credentialId) external view returns (bool) {
        Credential memory cred = credentials[credentialId];
        if (cred.issuer == address(0)) return false;
        if (cred.revoked) return false;
        if (block.timestamp > cred.expiresAt) return false;
        return true;
    }

    function revokeCredential(bytes32 credentialId) external onlyIssuer {
        require(credentials[credentialId].issuer == msg.sender, "Not credential issuer");
        credentials[credentialId].revoked = true;
        emit CredentialRevoked(credentialId, msg.sender, block.timestamp);
    }

    function getCredential(bytes32 credentialId) external view returns (Credential memory) {
        return credentials[credentialId];
    }

    function getCredentialsByDID(string memory did) external view returns (bytes32[] memory) {
        return didCredentials[did];
    }
}

