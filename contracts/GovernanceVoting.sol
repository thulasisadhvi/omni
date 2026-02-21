// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract GovernanceVoting {
    IERC20 public votingToken;
    
    struct Proposal {
        string description;
        uint256 voteCount;
        bool executed;
    }

    Proposal[] public proposals;
    event ProposalPassed(uint256 indexed proposalId, string action);

    constructor(address _token) {
        votingToken = IERC20(_token);
    }

    function createProposal(string memory description) external {
        proposals.push(Proposal(description, 0, false));
    }

    function vote(uint256 proposalId) external {
        uint256 power = votingToken.balanceOf(msg.sender);
        require(power > 0, "No voting power");
        proposals[proposalId].voteCount += power;

        // Simple logic: if 1000 tokens vote, it "passes"
        if (proposals[proposalId].voteCount >= 1000 * 10**18 && !proposals[proposalId].executed) {
            proposals[proposalId].executed = true;
            emit ProposalPassed(proposalId, "PAUSE_BRIDGE");
        }
    }
}