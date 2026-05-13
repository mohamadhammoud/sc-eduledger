// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title IEduLedgerNFT — interface for the EduLedger non-custodial ERC-721 marketplace.
/// @notice Declares the marketplace surface: errors, events, and external functions.
///         The ERC-721 surface itself comes from {IERC721} / {IERC721Metadata} on the
///         implementing contract — this interface only covers the marketplace-specific API.
interface IEduLedgerNFT {
    // ---------------------------------------------------------------------
    // Errors
    // ---------------------------------------------------------------------

    /// @notice The current call would re-enter a guarded function before the
    ///         outer invocation finished. The reentrancy guard rejected it to
    ///         protect the marketplace's checks-effects-interactions ordering.
    error ReentrantCallBlocked();

    /// @notice A listing or mint was attempted with a price of zero. Prices
    ///         must be strictly positive so every listing represents a real
    ///         offer (and so payout splits never round to nothing).
    error PriceMustBeGreaterThanZero();

    /// @notice The supplied `tokenId` was never minted on this contract.
    /// @param tokenId The id that was looked up.
    error TokenDoesNotExist(uint256 tokenId);

    /// @notice The caller is not the current ERC-721 owner of `tokenId` and
    ///         therefore cannot manage its listing.
    /// @param tokenId  The token id whose owner-only action was rejected.
    /// @param caller   The address that attempted the action.
    /// @param tokenOwner The address that actually owns the token right now.
    error CallerIsNotTokenOwner(uint256 tokenId, address caller, address tokenOwner);

    /// @notice The listing for `tokenId` is not active — either it was never
    ///         created, or it was deactivated by a previous purchase and has
    ///         not been relisted via {IEduLedgerNFT.updateListing}.
    /// @param tokenId The token id whose listing was inactive at call time.
    error ListingIsNotActive(uint256 tokenId);

    /// @notice `msg.value` did not match the listing price exactly. The
    ///         marketplace requires exact payment to avoid refund logic.
    /// @param expected The listing price the buyer should have sent (wei).
    /// @param received The amount the buyer actually sent (wei).
    error IncorrectPaymentAmount(uint256 expected, uint256 received);

    /// @notice The buyer is the current owner of the token. Self-purchases
    ///         are blocked because they would flip the primary/secondary
    ///         flag and let an owner wash-trade their own NFT.
    /// @param tokenId The token id involved.
    /// @param buyerAndSeller The address that is both buyer and current owner.
    error BuyerCannotBeSeller(uint256 tokenId, address buyerAndSeller);

    /// @notice A payout to the creator, seller, or platform owner was
    ///         rejected by the recipient (its `receive()` reverted or it
    ///         consumed too much gas). The whole purchase reverts so no
    ///         party is left short.
    /// @param recipient The address whose `.call` returned `false`.
    /// @param amount    The wei amount that the marketplace tried to send.
    error PayoutTransferFailed(address recipient, uint256 amount);

    // ---------------------------------------------------------------------
    // Events
    // ---------------------------------------------------------------------

    /// @notice Emitted when a new academic material is minted.
    /// @param tokenId  The newly minted token id.
    /// @param creator  The original creator (also the initial seller).
    /// @param price    The initial listing price in wei.
    /// @param tokenURI The metadata URI assigned to the token.
    event MaterialMinted(
        uint256 indexed tokenId,
        address indexed creator,
        uint256 price,
        string tokenURI
    );

    /// @notice Emitted when a listing's price is set or reactivated.
    /// @param tokenId  The token id whose listing changed.
    /// @param seller   The current owner of the token at the time of the update.
    /// @param newPrice The new sale price in wei.
    /// @param active   Always `true` after this call — listings are activated on update.
    event ListingUpdated(
        uint256 indexed tokenId,
        address indexed seller,
        uint256 newPrice,
        bool active
    );

    /// @notice Emitted after a successful purchase.
    /// @param tokenId The token id that was purchased.
    /// @param buyer   The new owner of the token.
    /// @param seller  The previous owner who received the seller payout.
    /// @param price   The price paid in wei.
    /// @param primary True if this was the first sale after minting, false on resale.
    event MaterialPurchased(
        uint256 indexed tokenId,
        address indexed buyer,
        address indexed seller,
        uint256 price,
        bool primary
    );

    // ---------------------------------------------------------------------
    // External functions
    // ---------------------------------------------------------------------

    /// @notice Mint a new academic material and create its initial active listing.
    /// @param tokenURI_ Metadata URI (e.g. `ipfs://...`).
    /// @param price     Sale price in wei. Must be > 0.
    /// @return tokenId  The newly minted token id.
    function mintMaterial(string memory tokenURI_, uint256 price) external returns (uint256 tokenId);

    /// @notice Update the price for an existing listing and (re)activate it.
    /// @dev    Works for both primary and resale flows. Only the current token owner may call.
    /// @param tokenId  The token id whose listing should be updated.
    /// @param newPrice The new sale price in wei. Must be > 0.
    function updateListing(uint256 tokenId, uint256 newPrice) external;

    /// @notice Buy a listed material at its current price.
    /// @dev    Caller must send exactly the listing price. The NFT transfers from
    ///         the current owner directly to the caller; the marketplace never custodies it.
    /// @param tokenId The token id to purchase.
    function purchaseMaterial(uint256 tokenId) external payable;
}
