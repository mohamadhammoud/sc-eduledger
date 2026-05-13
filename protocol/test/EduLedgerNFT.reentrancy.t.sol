// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {EduLedgerNFT} from "../src/EduLedgerNFT.sol";
import {ReentrantSeller} from "./mocks/ReentrantSeller.sol";

contract EduLedgerNFTReentrancyTest is Test {
    EduLedgerNFT internal nft;
    ReentrantSeller internal attacker;

    address internal platformOwner = makeAddr("platformOwner");
    address internal buyer = makeAddr("buyer");

    function setUp() public {
        vm.prank(platformOwner);
        nft = new EduLedgerNFT();

        attacker = new ReentrantSeller(nft);
        vm.deal(buyer, 10 ether);
    }

    /// @notice The attacker is the seller. When the marketplace pays them via .call,
    ///         their receive() re-enters purchaseMaterial → must revert via the guard.
    function test_Purchase_RevertsOnReentrantSeller() public {
        // Attacker mints and is therefore the creator/seller on primary sale.
        uint256 id = attacker.mint("ipfs://attack", 1 ether);
        attacker.arm();

        // The outer purchase must revert because the inner re-entry trips the guard,
        // and that revert propagates through the .call success check (PayoutFailed)
        // — or directly with Reentrant if the inner call is reached uncaught.
        // We accept either: the key invariant is the outer call reverts.
        vm.prank(buyer);
        vm.expectRevert();
        nft.purchaseMaterial{value: 1 ether}(id);

        // Listing must remain intact: the attack reverted, so state was rolled back.
        (, bool active, bool soldOnce) = nft.listings(id);
        assertTrue(active, "listing rolled back to active");
        assertFalse(soldOnce, "soldOnce never flipped because tx reverted");
        assertEq(nft.ownerOf(id), address(attacker), "NFT still owned by attacker");
    }

    /// @notice Sanity: without arming, the same flow succeeds.
    ///         Confirms the revert above is due to reentry, not some setup issue.
    function test_Purchase_SucceedsWithoutReentry() public {
        uint256 id = attacker.mint("ipfs://benign", 1 ether);
        // attacker NOT armed → receive() does nothing.

        vm.prank(buyer);
        nft.purchaseMaterial{value: 1 ether}(id);

        assertEq(nft.ownerOf(id), buyer);
        (, bool active, bool soldOnce) = nft.listings(id);
        assertFalse(active);
        assertTrue(soldOnce);
    }
}
