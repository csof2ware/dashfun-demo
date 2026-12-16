// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DashToken {
    string public name = "Dash Token";
    string public symbol = "DASH";
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;

    constructor() {
        totalSupply = 100_000_000 * 10**18;
        balanceOf[msg.sender] = totalSupply;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
        totalSupply += amount;
    }
}
