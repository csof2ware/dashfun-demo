// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract P2CGame is ReentrancyGuard {
    IERC20 public immutable entryToken;
    uint256 public entryFee = 10 ether;
    
    enum GameState { Waiting, Playing, Finished }
    
    struct Match {
        address player1;
        address player2;
        bytes32 player1Move;
        bytes32 player2Move;
        bool player1Revealed;
        bool player2Revealed;
        GameState state;
        uint256 createdAt;
    }

    mapping(uint256 => Match) public matches;
    uint256 public nextMatchId;

    event MatchCreated(uint256 indexed matchId, address indexed player);
    event MoveCommitted(uint256 indexed matchId, address indexed player);
    event MoveRevealed(uint256 indexed matchId, address indexed player, string move);
    event MatchResolved(uint256 indexed matchId, address winner);

    constructor(address _token) { entryToken = IERC20(_token); }

    function createMatch() external nonReentrant {
        SafeERC20.safeTransferFrom(entryToken, msg.sender, address(this), entryFee);
        uint256 matchId = nextMatchId++;
        matches[matchId] = Match({player1: msg.sender, player2: address(0), player1Move: bytes32(0), player2Move: bytes32(0), player1Revealed: false, player2Revealed: false, state: GameState.Waiting, createdAt: block.timestamp});
        emit MatchCreated(matchId, msg.sender);
    }

    function joinMatch(uint256 matchId) external nonReentrant {
        Match storage currentMatch = matches[matchId];
        require(currentMatch.player2 == address(0), "Match full");
        require(currentMatch.player1 != msg.sender, "Cannot join own");
        SafeERC20.safeTransferFrom(entryToken, msg.sender, address(this), entryFee);
        currentMatch.player2 = msg.sender;
        currentMatch.state = GameState.Playing;
        emit MatchCreated(matchId, msg.sender);
    }

    function commitMove(uint256 matchId, bytes32 moveHash) external {
        Match storage currentMatch = matches[matchId];
        require(currentMatch.state == GameState.Playing, "Not playing");
        if (msg.sender == currentMatch.player1) {
            require(currentMatch.player1Move == bytes32(0), "Already committed");
            currentMatch.player1Move = moveHash;
        } else if (msg.sender == currentMatch.player2) {
            require(currentMatch.player2Move == bytes32(0), "Already committed");
            currentMatch.player2Move = moveHash;
        } else { revert("Not a player"); }
        emit MoveCommitted(matchId, msg.sender);
    }

    function revealMove(uint256 matchId, string memory move, string memory secret) external {
        Match storage currentMatch = matches[matchId];
        require(currentMatch.state == GameState.Playing, "Not playing");
        bytes32 moveHash = keccak256(abi.encode(move, secret));
        if (msg.sender == currentMatch.player1) {
            require(currentMatch.player1Move == moveHash, "Invalid reveal");
            currentMatch.player1Revealed = true;
        } else if (msg.sender == currentMatch.player2) {
            require(currentMatch.player2Move == moveHash, "Invalid reveal");
            currentMatch.player2Revealed = true;
        } else { revert("Not a player"); }
        emit MoveRevealed(matchId, msg.sender, move);
        if (currentMatch.player1Revealed && currentMatch.player2Revealed) { _resolveMatch(matchId); }
    }

    function _resolveMatch(uint256 matchId) internal nonReentrant {
        Match storage currentMatch = matches[matchId];
        currentMatch.state = GameState.Finished;
        address winner = currentMatch.player1;
        entryToken.transfer(winner, entryFee * 2);
        emit MatchResolved(matchId, winner);
    }
}
