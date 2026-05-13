// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {EduLedgerNFT} from "../src/EduLedgerNFT.sol";

contract EduLedgerNFTRoyaltiesTest is Test {
    EduLedgerNFT internal nft;

    address internal platformOwner = makeAddr("platformOwner");
    address internal creator = makeAddr("creator");
    address internal firstBuyer = makeAddr("firstBuyer");
    address internal secondBuyer = makeAddr("secondBuyer");

    function setUp() public {
        vm.prank(platformOwner);
        nft = new EduLedgerNFT();

        vm.deal(creator, 0);
        vm.deal(firstBuyer, 10 ether);
        vm.deal(secondBuyer, 10 ether);
    }

    // ------------------------------------------------------------------
    // Primary sale: 10% → owner, 90% → creator
    // ------------------------------------------------------------------

    function test_PrimarySale_SplitsExactly10_90() public {
        uint256 price = 1 ether;

        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", price);

        uint256 ownerBefore = platformOwner.balance;
        uint256 creatorBefore = creator.balance;
        uint256 buyerBefore = firstBuyer.balance;

        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: price}(id);

        assertEq(platformOwner.balance - ownerBefore, price / 10, "owner gets 10%");
        assertEq(creator.balance - creatorBefore, (price * 9) / 10, "creator gets 90%");
        assertEq(buyerBefore - firstBuyer.balance, price, "buyer paid exact price");
    }

    function test_PrimarySale_SoldOnceFlagFlipsAfterFirstPurchase() public {
        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", 1 ether);

        (,, bool soldOnceBefore) = nft.listings(id);
        assertFalse(soldOnceBefore);

        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: 1 ether}(id);

        (,, bool soldOnceAfter) = nft.listings(id);
        assertTrue(soldOnceAfter);
    }

    // ------------------------------------------------------------------
    // Secondary sale: 10% → owner, 5% → creator (royalty), 85% → seller
    // ------------------------------------------------------------------

    function test_SecondarySale_SplitsExactly10_5_85() public {
        uint256 primaryPrice = 1 ether;
        uint256 resalePrice = 2 ether;

        // Primary sale: creator → firstBuyer
        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", primaryPrice);
        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: primaryPrice}(id);

        // firstBuyer relists at a new price.
        vm.prank(firstBuyer);
        nft.updateListing(id, resalePrice);

        uint256 ownerBefore = platformOwner.balance;
        uint256 creatorBefore = creator.balance;
        uint256 sellerBefore = firstBuyer.balance;

        // Secondary sale: firstBuyer → secondBuyer
        vm.prank(secondBuyer);
        nft.purchaseMaterial{value: resalePrice}(id);

        uint256 expectedPlatform = resalePrice / 10; // 10%
        uint256 expectedRoyalty = resalePrice / 20; // 5%
        uint256 expectedSeller = resalePrice - expectedPlatform - expectedRoyalty; // 85%

        assertEq(platformOwner.balance - ownerBefore, expectedPlatform, "owner gets 10%");
        assertEq(creator.balance - creatorBefore, expectedRoyalty, "creator royalty 5%");
        assertEq(firstBuyer.balance - sellerBefore, expectedSeller, "seller gets 85%");
    }

    function test_SecondarySale_OriginalCreatorStillReceivesRoyalty() public {
        // Even after multiple resales, the *original* creator must keep getting royalties.
        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", 1 ether);
        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: 1 ether}(id);

        // First resale
        vm.prank(firstBuyer);
        nft.updateListing(id, 1 ether);
        vm.prank(secondBuyer);
        nft.purchaseMaterial{value: 1 ether}(id);

        // Second resale: secondBuyer → firstBuyer again
        vm.prank(secondBuyer);
        nft.updateListing(id, 1 ether);

        uint256 creatorBefore = creator.balance;
        vm.deal(firstBuyer, 1 ether);
        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: 1 ether}(id);

        // Royalty is 5% of price, paid on every secondary sale.
        assertEq(creator.balance - creatorBefore, 1 ether / 20, "royalty paid on third sale too");
    }

    // ------------------------------------------------------------------
    // Integer math edge cases
    // ------------------------------------------------------------------

    function test_SplitsConserveValue_PrimaryFuzz(uint128 priceRaw) public {
        // Skip absurd low values that would round platform fee to zero.
        // Spec uses integer math so any rounding stays with the creator (price - fee).
        uint256 price = bound(uint256(priceRaw), 1, 1_000_000 ether);

        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", price);

        uint256 ownerBefore = platformOwner.balance;
        uint256 creatorBefore = creator.balance;

        vm.deal(firstBuyer, price);
        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: price}(id);

        uint256 paidToOwner = platformOwner.balance - ownerBefore;
        uint256 paidToCreator = creator.balance - creatorBefore;

        assertEq(paidToOwner + paidToCreator, price, "no wei left behind on primary sale");
        assertEq(paidToOwner, price / 10);
    }

    function test_SplitsConserveValue_SecondaryFuzz(uint128 priceRaw) public {
        uint256 price = bound(uint256(priceRaw), 20, 1_000_000 ether); // ≥20 so 5% royalty is ≥1 wei

        vm.prank(creator);
        uint256 id = nft.mintMaterial("ipfs://x", price);

        vm.deal(firstBuyer, price);
        vm.prank(firstBuyer);
        nft.purchaseMaterial{value: price}(id);

        vm.prank(firstBuyer);
        nft.updateListing(id, price);

        uint256 ownerBefore = platformOwner.balance;
        uint256 creatorBefore = creator.balance;
        uint256 sellerBefore = firstBuyer.balance;

        vm.deal(secondBuyer, price);
        vm.prank(secondBuyer);
        nft.purchaseMaterial{value: price}(id);

        uint256 toOwner = platformOwner.balance - ownerBefore;
        uint256 toCreator = creator.balance - creatorBefore;
        uint256 toSeller = firstBuyer.balance - sellerBefore;

        assertEq(toOwner + toCreator + toSeller, price, "no wei left behind on secondary sale");
        assertEq(toOwner, price / 10);
        assertEq(toCreator, price / 20);
    }
}
