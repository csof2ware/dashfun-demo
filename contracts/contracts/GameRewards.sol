// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GameRewards is ReentrancyGuard, Ownable {
    IERC20 public immutable rewardToken;
    mapping(address => uint256) public playerScores;
    mapping(address => bool) public gameContracts;
    uint256 public rewardPerPoint = 0.01 ether;
    
    event ScoreUpdated(address indexed player, uint256 score);
    event RewardClaimed(address indexed player, uint256 amount);

    constructor(address _rewardToken) Ownable() {
        rewardToken = IERC20(_rewardToken);
    }

    function setGameContract(address contractAddr, bool allowed) external onlyOwner {
        gameContracts[contractAddr] = allowed;
    }

    function updateScore(address player, uint256 score) external {
        require(gameContracts[msg.sender], "Not authorized");
        playerScores[player] += score;
        emit ScoreUpdated(player, score);
    }

    function claimReward() external nonReentrant {
        uint256 score = playerScores[msg.sender];
        require(score > 0, "No score");
        uint256 reward = score * rewardPerPoint;
        require(rewardToken.balanceOf(address(this)) >= reward, "Insufficient");
        playerScores[msg.sender] = 0;
	SafeERC20.safeTransfer(rewardToken, msg.sender, reward);
        emit RewardClaimed(msg.sender, reward);
    }

    function fundRewards(uint256 amount) external {
        SafeERC20.safeTransferFrom(rewardToken, msg.sender, address(this), amount);
    }
}
