// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {EduLedgerNFT} from "../../src/EduLedgerNFT.sol";

/// @title ReentrantSeller — attacker contract that re-enters purchaseMaterial on payout.
/// @dev The attacker plays the role of the *seller* (creator on primary sale).
///      When the marketplace pays them via .call, this contract's receive() fires
///      and immediately calls purchaseMaterial again. The marketplace's manual
///      reentrancy guard must revert the inner call, which bubbles up and reverts
///      the outer purchase as well.
contract ReentrantSeller {
    EduLedgerNFT public immutable marketplace;
    uint256 public targetTokenId;
    bool public attackArmed;

    constructor(EduLedgerNFT m) {
        marketplace = m;
    }

    function mint(string calldata uri, uint256 price) external returns (uint256 id) {
        id = marketplace.mintMaterial(uri, price);
        targetTokenId = id;
    }

    function arm() external {
        attackArmed = true;
    }

    /// @dev Required so _safeMint accepts this contract as the recipient.
    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }

    // Triggered when the marketplace forwards the creator/seller payout.
    receive() external payable {
        if (!attackArmed) return;
        // Re-enter: any value works because the guard fires before the price check.
        // We pass 0 value to avoid eating our own ETH; the inner call must revert
        // on Reentrant before reaching the payment check.
        marketplace.purchaseMaterial{value: 0}(targetTokenId);
    }
}
