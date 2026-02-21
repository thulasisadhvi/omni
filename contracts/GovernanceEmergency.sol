// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./BridgeLock.sol";

contract GovernanceEmergency {
    BridgeLock public bridge;
    address public relayer;

    constructor(address payable _bridge, address _relayer) {
        bridge = BridgeLock(_bridge);
        relayer = _relayer;
    }

    modifier onlyRelayer() {
        require(msg.sender == relayer, "Only relayer can trigger emergency");
        _;
    }

    function executeEmergencyPause() external onlyRelayer {
        bridge.pause();
    }
}