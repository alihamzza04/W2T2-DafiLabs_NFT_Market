// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/MintifyNFT.sol";

contract DeployMintifyNFT is Script {
    function run() external {
        // Uses the private key from --private-key flag or PRIVATE_KEY env var
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        MintifyNFT nft = new MintifyNFT();
        console.log("MintifyNFT deployed to:", address(nft));

        vm.stopBroadcast();
    }
}
