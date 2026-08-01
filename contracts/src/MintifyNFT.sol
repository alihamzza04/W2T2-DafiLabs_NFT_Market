// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MintifyNFT
 * @dev ERC-721 contract that allows anyone to mint NFTs with custom metadata URIs.
 *      Token IDs are auto-incremented starting from 1.
 */
contract MintifyNFT is ERC721URIStorage, Ownable {
    // Simple auto-incrementing token ID counter (starts at 0, mints begin at 1)
    uint256 private _tokenIdCounter;

    // Emitted when a new NFT is minted
    event NFTMinted(uint256 indexed tokenId, address indexed owner, string tokenURI);

    constructor() ERC721("MintifyNFT", "MNFT") Ownable(msg.sender) {}

    /**
     * @dev Mints a new NFT to the caller with the provided metadata URI.
     * @param tokenURI_ The metadata URI (IPFS, HTTP, or data URI) for this token.
     * @return tokenId The ID of the newly minted token.
     */
    function mint(string memory tokenURI_) public returns (uint256) {
        uint256 tokenId = ++_tokenIdCounter;

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI_);

        emit NFTMinted(tokenId, msg.sender, tokenURI_);
        return tokenId;
    }

    /**
     * @dev Returns the total number of tokens minted so far.
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }

    /**
     * @dev Returns all token IDs owned by a given address.
     *      NOTE: This is O(n) and intended for local/frontend use only.
     */
    function tokensOfOwner(address owner) public view returns (uint256[] memory) {
        uint256 total = _tokenIdCounter;
        uint256 balance = balanceOf(owner);
        uint256[] memory result = new uint256[](balance);
        uint256 index = 0;

        for (uint256 i = 1; i <= total; i++) {
            if (_ownerOf(i) == owner) {
                result[index] = i;
                index++;
            }
        }
        return result;
    }
}
