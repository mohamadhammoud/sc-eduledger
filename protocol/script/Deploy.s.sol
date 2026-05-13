// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {EduLedgerNFT} from "../src/EduLedgerNFT.sol";

/// @title Deploy — broadcast EduLedgerNFT to the configured RPC.
/// @dev The deployer key is supplied by the CLI, never read inside the script.
///      Examples:
///        forge script script/Deploy.s.sol --rpc-url $CELO_SEPOLIA_RPC \
///          --broadcast --private-key 0x... -vvv
///
///        # or with a keystore (no plaintext keys at all):
///        forge script script/Deploy.s.sol --rpc-url $CELO_SEPOLIA_RPC \
///          --broadcast --account my-celo-account --sender 0x... -vvv
contract Deploy is Script {
    function run() external returns (EduLedgerNFT nft) {
        // msg.sender inside a broadcast block is whoever Forge is signing for.
        // It is set from --private-key, --account, --mnemonic, or --ledger.
        console.log("Deployer:", msg.sender);
        console.log("Deployer balance (wei):", msg.sender.balance);
        console.log("Chain id:", block.chainid);

        vm.startBroadcast();
        nft = new EduLedgerNFT();
        vm.stopBroadcast();

        console.log("EduLedgerNFT deployed at:", address(nft));
        console.log("Platform owner (contract.owner()):", nft.owner());
    }
}
