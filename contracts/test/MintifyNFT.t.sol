// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/MintifyNFT.sol";

contract MintifyNFTTest is Test {
    MintifyNFT public nft;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");

    string constant SAMPLE_URI = "data:application/json;base64,eyJuYW1lIjoiVGVzdCBORlQiLCJkZXNjcmlwdGlvbiI6IkEgdGVzdCBORlQiLCJpbWFnZSI6Imh0dHBzOi8vcGxhY2Vob2xkZXIuY29tLzMwMHgzMDAifQ==";

    function setUp() public {
        nft = new MintifyNFT();
    }

    function test_NameAndSymbol() public view {
        assertEq(nft.name(), "MintifyNFT");
        assertEq(nft.symbol(), "MNFT");
    }

    function test_MintIncrementsTokenId() public {
        vm.prank(alice);
        uint256 tokenId = nft.mint(SAMPLE_URI);
        assertEq(tokenId, 1);

        vm.prank(bob);
        uint256 tokenId2 = nft.mint(SAMPLE_URI);
        assertEq(tokenId2, 2);
    }

    function test_MintSetsOwner() public {
        vm.prank(alice);
        uint256 tokenId = nft.mint(SAMPLE_URI);
        assertEq(nft.ownerOf(tokenId), alice);
    }

    function test_MintSetsTokenURI() public {
        vm.prank(alice);
        uint256 tokenId = nft.mint(SAMPLE_URI);
        assertEq(nft.tokenURI(tokenId), SAMPLE_URI);
    }

    function test_TotalSupply() public {
        assertEq(nft.totalSupply(), 0);
        vm.prank(alice);
        nft.mint(SAMPLE_URI);
        assertEq(nft.totalSupply(), 1);
        vm.prank(bob);
        nft.mint(SAMPLE_URI);
        assertEq(nft.totalSupply(), 2);
    }

    function test_TokensOfOwner() public {
        vm.prank(alice);
        nft.mint(SAMPLE_URI);
        vm.prank(alice);
        nft.mint(SAMPLE_URI);
        vm.prank(bob);
        nft.mint(SAMPLE_URI);

        uint256[] memory aliceTokens = nft.tokensOfOwner(alice);
        assertEq(aliceTokens.length, 2);
        assertEq(aliceTokens[0], 1);
        assertEq(aliceTokens[1], 2);

        uint256[] memory bobTokens = nft.tokensOfOwner(bob);
        assertEq(bobTokens.length, 1);
        assertEq(bobTokens[0], 3);
    }

    function test_MintEmitsEvent() public {
        vm.prank(alice);
        vm.expectEmit(true, true, false, true);
        emit MintifyNFT.NFTMinted(1, alice, SAMPLE_URI);
        nft.mint(SAMPLE_URI);
    }

    function test_BalanceUpdatesAfterMint() public {
        assertEq(nft.balanceOf(alice), 0);
        vm.prank(alice);
        nft.mint(SAMPLE_URI);
        assertEq(nft.balanceOf(alice), 1);
    }

    function test_Transfer() public {
        vm.prank(alice);
        uint256 tokenId = nft.mint(SAMPLE_URI);

        vm.prank(alice);
        nft.transferFrom(alice, bob, tokenId);
        assertEq(nft.ownerOf(tokenId), bob);
    }
}
