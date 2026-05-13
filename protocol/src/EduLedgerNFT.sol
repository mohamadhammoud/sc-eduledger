// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {ERC721} from "@openzeppelin-contracts/token/ERC721/ERC721.sol";
import {
    ERC721URIStorage
} from "@openzeppelin-contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {IEduLedgerNFT} from "./IEduLedgerNFT.sol";

/// @title EduLedgerNFT — non-custodial ERC-721 marketplace for academic materials.
/// @notice Students mint materials as NFTs and list them for sale in one motion.
///         Primary sale: 10% platform fee, 90% creator.
///         Secondary sale: 10% platform fee, 5% creator royalty, 85% seller.
/// @dev    Ownership and reentrancy protection are implemented manually (no OZ Ownable / ReentrancyGuard).
///         Errors, events, and the marketplace API are declared in {IEduLedgerNFT}.
contract EduLedgerNFT is IEduLedgerNFT, ERC721URIStorage {
    // ---------------------------------------------------------------------
    // Constants
    // ---------------------------------------------------------------------

    /// @notice 10% platform fee, expressed in basis points.
    uint256 public constant PLATFORM_FEE_BPS = 1_000;
    /// @notice 5% creator royalty on secondary sales, in basis points.
    uint256 public constant ROYALTY_BPS = 500;
    uint256 public constant BPS_DENOMINATOR = 10_000;

    // ---------------------------------------------------------------------
    // State
    // ---------------------------------------------------------------------

    struct Listing {
        uint256 price;
        bool active;
        bool soldOnce; // false until first successful purchase, then true forever
    }

    /// @notice Platform fee recipient. Set once at construction and never changed.
    address public immutable owner;

    /// @dev Next token id to mint. Starts at 1 so id 0 is permanently unused.
    uint256 private _nextTokenId = 1;

    /// @dev 1 = unlocked, 2 = locked. Status pattern is cheaper than bool flips.
    uint256 private _reentrancyStatus = 1;

    /// @notice Listing state per token id.
    mapping(uint256 => Listing) public listings;

    /// @notice Original creator per token id. Set at mint, never overwritten.
    mapping(uint256 => address) public creators;

    // ---------------------------------------------------------------------
    // Modifiers
    // ---------------------------------------------------------------------

    modifier nonReentrant() {
        if (_reentrancyStatus == 2) revert ReentrantCallBlocked();
        _reentrancyStatus = 2;
        _;
        _reentrancyStatus = 1;
    }

    // ---------------------------------------------------------------------
    // Constructor
    // ---------------------------------------------------------------------

    constructor() ERC721("EduLedger Material", "EDU") {
        owner = msg.sender;
    }

    // ---------------------------------------------------------------------
    // Core marketplace API
    // ---------------------------------------------------------------------

    /// @notice Mint a new academic material and create its initial active listing.
    /// @param tokenURI_ Metadata URI (e.g. ipfs://...).
    /// @param price    Sale price in wei. Must be > 0.
    /// @return tokenId The newly minted token id.
    function mintMaterial(
        string memory tokenURI_,
        uint256 price
    ) external override returns (uint256 tokenId) {
        if (price == 0) revert PriceMustBeGreaterThanZero();

        tokenId = _nextTokenId;
        unchecked {
            _nextTokenId = tokenId + 1;
        }

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI_);

        creators[tokenId] = msg.sender;
        listings[tokenId] = Listing({
            price: price,
            active: true,
            soldOnce: false
        });

        emit MaterialMinted(tokenId, msg.sender, price, tokenURI_);
    }

    /// @notice Update price and reactivate (or set) the listing for a token.
    /// @dev    Works for both primary and resale flows. Reactivates inactive listings.
    function updateListing(
        uint256 tokenId,
        uint256 newPrice
    ) external override {
        if (newPrice == 0) {
            revert PriceMustBeGreaterThanZero();
        }

        address tokenOwner = _ownerOf(tokenId);

        if (tokenOwner == address(0)) {
            revert TokenDoesNotExist(tokenId);
        }

        if (msg.sender != tokenOwner) {
            revert CallerIsNotTokenOwner(tokenId, msg.sender, tokenOwner);
        }

        Listing storage listing = listings[tokenId];
        listing.price = newPrice;
        listing.active = true;

        emit ListingUpdated(tokenId, tokenOwner, newPrice, true);
    }

    /// @notice Buy a listed material. Pays creator + owner + (on resale) seller in one call.
    /// @dev    Checks-Effects-Interactions ordering plus a manual reentrancy guard.
    function purchaseMaterial(
        uint256 tokenId
    ) external payable override nonReentrant {
        Listing storage listing = listings[tokenId];

        // --- Checks --------------------------------------------------------
        if (!listing.active) {
            // Covers unminted ids too: a default Listing has active == false.
            revert ListingIsNotActive(tokenId);
        }

        address seller = _ownerOf(tokenId);
        // Defensive: _ownerOf == address(0) is already ruled out by !listing.active above,
        // but we still need seller for transfer + payout below.
        if (msg.sender == seller) {
            revert BuyerCannotBeSeller(tokenId, msg.sender);
        }

        uint256 price = listing.price;
        if (msg.value != price) {
            revert IncorrectPaymentAmount(price, msg.value);
        }

        bool isPrimary = !listing.soldOnce;
        address creator = creators[tokenId];

        // --- Effects -------------------------------------------------------
        listing.active = false;
        listing.soldOnce = true;

        // Transfer NFT (non-custodial: token never sat in this contract).
        _transfer(seller, msg.sender, tokenId);

        // --- Interactions --------------------------------------------------
        // Integer-math splits. On primary sale the creator IS the seller, so we
        // pay them once with the 90% payout. On secondary they're distinct addresses.
        uint256 platformFee = (price * PLATFORM_FEE_BPS) / BPS_DENOMINATOR;

        if (isPrimary) {
            uint256 creatorPayout = price - platformFee;
            _payout(creator, creatorPayout);
        } else {
            uint256 royalty = (price * ROYALTY_BPS) / BPS_DENOMINATOR;
            uint256 sellerPayout = price - platformFee - royalty;
            _payout(creator, royalty);
            _payout(seller, sellerPayout);
        }
        // Platform fee paid last so that the owner-controlled address cannot
        // strand the creator/seller funds even if it reverts on receive.
        _payout(owner, platformFee);

        emit MaterialPurchased(tokenId, msg.sender, seller, price, isPrimary);
    }

    // ---------------------------------------------------------------------
    // Internal helpers
    // ---------------------------------------------------------------------

    function _payout(address to, uint256 amount) private {
        if (amount == 0) {
            return;
        }

        (bool ok, ) = to.call{value: amount}("");
        if (!ok) {
            revert PayoutTransferFailed(to, amount);
        }
    }
}
