// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./WrappedVaultToken.sol";

contract BridgeMint {
    WrappedVaultToken public wrappedToken;
    address public relayer;

    event Minted(address indexed user, uint256 amount);
    event Burned(address indexed user, uint256 amount);

    constructor(address _wrappedToken, address _relayer) {
        wrappedToken = WrappedVaultToken(_wrappedToken);
        relayer = _relayer;
    }

    modifier onlyRelayer() {
        require(msg.sender == relayer, "Not relayer");
        _;
    }

    function mint(address user, uint256 amount) external onlyRelayer {
        wrappedToken.mint(user, amount);
        emit Minted(user, amount);
    }
}