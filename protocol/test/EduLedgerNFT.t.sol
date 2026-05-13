// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {EduLedgerNFT} from "../src/EduLedgerNFT.sol";
import {IEduLedgerNFT} from "../src/IEduLedgerNFT.sol";

contract EduLedgerNFTTest is Test {
    EduLedgerNFT internal nft;

    address internal platformOwner = makeAddr("platformOwner");
    address internal alice = makeAddr("alice"); // creator
    address internal bob = makeAddr("bob"); // buyer
    address internal carol = makeAddr("carol"); // secondary buyer

    string internal constant URI_1 = "ipfs://material-1";
    uint256 internal constant PRICE = 1 ether;

    event MaterialMinted(uint256 indexed tokenId, address indexed creator, uint256 price, string tokenURI);
    event ListingUpdated(uint256 indexed tokenId, address indexed seller, uint256 newPrice, bool active);
    event MaterialPurchased(
        uint256 indexed tokenId, address indexed buyer, address indexed seller, uint256 price, bool primary
    );

    function setUp() public {
        vm.prank(platformOwner);
        nft = new EduLedgerNFT();

        vm.deal(alice, 10 ether);
        vm.deal(bob, 10 ether);
        vm.deal(carol, 10 ether);
    }

    // ------------------------------------------------------------------
    // Constructor & ownership
    // ------------------------------------------------------------------

    function test_Constructor_SetsOwnerImmutable() public view {
        assertEq(nft.owner(), platformOwner);
    }

    function test_Constructor_SetsNameAndSymbol() public view {
        assertEq(nft.name(), "EduLedger Material");
        assertEq(nft.symbol(), "EDU");
    }

    // ------------------------------------------------------------------
    // Minting
    // ------------------------------------------------------------------

    function test_Mint_AssignsIncrementingIdsStartingAtOne() public {
        vm.prank(alice);
        uint256 id1 = nft.mintMaterial(URI_1, PRICE);
        assertEq(id1, 1);

        vm.prank(alice);
        uint256 id2 = nft.mintMaterial("ipfs://material-2", PRICE);
        assertEq(id2, 2);
    }

    function test_Mint_StoresOriginalCreatorPermanently() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        assertEq(nft.creators(id), alice);

        // After resale the creators mapping must still point at alice.
        _purchase(bob, id, PRICE);
        vm.prank(bob);
        nft.updateListing(id, PRICE);
        _purchase(carol, id, PRICE);
        assertEq(nft.creators(id), alice);
    }

    function test_Mint_CreatesActiveListingWithGivenPrice() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        (uint256 price, bool active, bool soldOnce) = nft.listings(id);
        assertEq(price, PRICE);
        assertTrue(active);
        assertFalse(soldOnce);
    }

    function test_Mint_StoresTokenURI() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        assertEq(nft.tokenURI(id), URI_1);
    }

    function test_Mint_EmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit MaterialMinted(1, alice, PRICE, URI_1);
        vm.prank(alice);
        nft.mintMaterial(URI_1, PRICE);
    }

    function test_Mint_OwnerIsMinter() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        assertEq(nft.ownerOf(id), alice);
    }

    function test_Mint_RevertsOnZeroPrice() public {
        vm.prank(alice);
        vm.expectRevert(IEduLedgerNFT.PriceMustBeGreaterThanZero.selector);
        nft.mintMaterial(URI_1, 0);
    }

    // ------------------------------------------------------------------
    // updateListing
    // ------------------------------------------------------------------

    function test_UpdateListing_OnlyTokenOwnerCanUpdate() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.CallerIsNotTokenOwner.selector, id, bob, alice)
        );
        nft.updateListing(id, 2 ether);
    }

    function test_UpdateListing_ChangesPrice() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(alice);
        nft.updateListing(id, 2 ether);

        (uint256 price, bool active,) = nft.listings(id);
        assertEq(price, 2 ether);
        assertTrue(active);
    }

    function test_UpdateListing_RevertsOnZeroPrice() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(alice);
        vm.expectRevert(IEduLedgerNFT.PriceMustBeGreaterThanZero.selector);
        nft.updateListing(id, 0);
    }

    function test_UpdateListing_RevertsOnUnmintedToken() public {
        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.TokenDoesNotExist.selector, uint256(999))
        );
        nft.updateListing(999, PRICE);
    }

    function test_UpdateListing_ReactivatesInactiveListing() public {
        // Mint + purchase deactivates the listing.
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);

        (, bool activeAfterBuy,) = nft.listings(id);
        assertFalse(activeAfterBuy);

        // New owner (bob) relists at a new price → must be active again.
        vm.prank(bob);
        nft.updateListing(id, 3 ether);

        (uint256 newPrice, bool activeAfterRelist, bool soldOnce) = nft.listings(id);
        assertEq(newPrice, 3 ether);
        assertTrue(activeAfterRelist);
        assertTrue(soldOnce, "soldOnce must persist across relistings");
    }

    function test_UpdateListing_EmitsEvent() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.expectEmit(true, true, false, true);
        emit ListingUpdated(id, alice, 2 ether, true);
        vm.prank(alice);
        nft.updateListing(id, 2 ether);
    }

    // ------------------------------------------------------------------
    // purchaseMaterial — happy path
    // ------------------------------------------------------------------

    function test_Purchase_TransfersOwnershipToBuyer() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);
        assertEq(nft.ownerOf(id), bob);
    }

    function test_Purchase_DeactivatesListing() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);

        (, bool active, bool soldOnce) = nft.listings(id);
        assertFalse(active);
        assertTrue(soldOnce);
    }

    function test_Purchase_CannotBuyTwiceWithoutRelist() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);

        vm.deal(carol, PRICE);
        vm.prank(carol);
        vm.expectRevert(abi.encodeWithSelector(IEduLedgerNFT.ListingIsNotActive.selector, id));
        nft.purchaseMaterial{value: PRICE}(id);
    }

    function test_Purchase_EmitsEvent() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.expectEmit(true, true, true, true);
        emit MaterialPurchased(id, bob, alice, PRICE, true);
        vm.prank(bob);
        nft.purchaseMaterial{value: PRICE}(id);
    }

    // ------------------------------------------------------------------
    // purchaseMaterial — revert cases
    // ------------------------------------------------------------------

    function test_Purchase_RevertsOnUnderpayment() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.IncorrectPaymentAmount.selector, PRICE, PRICE - 1)
        );
        nft.purchaseMaterial{value: PRICE - 1}(id);
    }

    function test_Purchase_RevertsOnOverpayment() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.IncorrectPaymentAmount.selector, PRICE, PRICE + 1)
        );
        nft.purchaseMaterial{value: PRICE + 1}(id);
    }

    function test_Purchase_RevertsOnSelfPurchase() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);

        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.BuyerCannotBeSeller.selector, id, alice)
        );
        nft.purchaseMaterial{value: PRICE}(id);
    }

    function test_Purchase_RevertsOnUnmintedToken() public {
        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.ListingIsNotActive.selector, uint256(42))
        );
        nft.purchaseMaterial{value: PRICE}(42);
    }

    function test_Purchase_RevertsOnInactiveListing() public {
        // Mint then purchase to deactivate.
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);

        // Now another attempt without relisting must revert.
        vm.deal(carol, PRICE);
        vm.prank(carol);
        vm.expectRevert(abi.encodeWithSelector(IEduLedgerNFT.ListingIsNotActive.selector, id));
        nft.purchaseMaterial{value: PRICE}(id);
    }

    // ------------------------------------------------------------------
    // Edge cases
    // ------------------------------------------------------------------

    function test_EdgeCase_TokenIdZeroIsNeverUsed() public {
        // First mint returns 1, not 0.
        vm.prank(alice);
        uint256 firstId = nft.mintMaterial(URI_1, PRICE);
        assertEq(firstId, 1);

        // listings[0] is the zero struct → inactive → can't be purchased.
        (uint256 price, bool active,) = nft.listings(0);
        assertEq(price, 0);
        assertFalse(active);

        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(IEduLedgerNFT.ListingIsNotActive.selector, uint256(0))
        );
        nft.purchaseMaterial{value: 0}(0);
    }

    function test_EdgeCase_RelistAfterPurchaseRestoresActive() public {
        vm.prank(alice);
        uint256 id = nft.mintMaterial(URI_1, PRICE);
        _purchase(bob, id, PRICE);

        // Bob relists at a new price.
        vm.prank(bob);
        nft.updateListing(id, 2 ether);

        // Carol can now buy it.
        vm.deal(carol, 2 ether);
        vm.prank(carol);
        nft.purchaseMaterial{value: 2 ether}(id);

        assertEq(nft.ownerOf(id), carol);
    }

    function test_Purchase_RevertsIfPayoutRecipientRejectsEth() public {
        // Platform owner is a contract that rejects all incoming ETH.
        RejectingReceiver rejectingOwner = new RejectingReceiver();
        vm.prank(address(rejectingOwner));
        EduLedgerNFT hostile = new EduLedgerNFT();

        vm.deal(alice, 1 ether);
        vm.prank(alice);
        uint256 id = hostile.mintMaterial(URI_1, 1 ether);

        vm.deal(bob, 1 ether);
        vm.prank(bob);
        vm.expectRevert(
            abi.encodeWithSelector(
                IEduLedgerNFT.PayoutTransferFailed.selector,
                address(rejectingOwner),
                1 ether / 10 // platform fee paid last → that's the call that reverts
            )
        );
        hostile.purchaseMaterial{value: 1 ether}(id);
    }

    function test_SupportsInterface_ERC721() public view {
        // ERC721 interface id
        assertTrue(nft.supportsInterface(0x80ac58cd));
        // ERC165
        assertTrue(nft.supportsInterface(0x01ffc9a7));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    function _purchase(address buyer, uint256 tokenId, uint256 price) internal {
        vm.deal(buyer, buyer.balance + price);
        vm.prank(buyer);
        nft.purchaseMaterial{value: price}(tokenId);
    }
}

/// @dev Helper: a contract that rejects every incoming ETH transfer.
contract RejectingReceiver {
    receive() external payable {
        revert("nope");
    }
}
