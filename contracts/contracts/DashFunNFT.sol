// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract DashFunNFT is ERC721, ERC721URIStorage, ERC721Enumerable, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    enum ItemType { Character, Weapon, Armor, Consumable, Land }
    enum Rarity { Common, Rare, Epic, Legendary }

    struct ItemAttributes {
        ItemType itemType;
        Rarity rarity;
        uint256 power;
        uint256 level;
        uint256 experience;
        bool isLocked;
    }

    mapping(uint256 => ItemAttributes) public itemAttributes;
    mapping(address => uint256) public totalStaked;

    event NFTMinted(uint256 indexed tokenId, address indexed owner, ItemType itemType);
    event NFTLeveledUp(uint256 indexed tokenId, uint256 newLevel);
    event NFTStaked(uint256 indexed tokenId, address indexed owner);
    event NFTUnstaked(uint256 indexed tokenId, address indexed owner);

    constructor() ERC721("DashFun Item", "DFIT") Ownable() {}

    function mintItem(address to, string memory uri, ItemType itemType, Rarity rarity, uint256 power) external onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        itemAttributes[tokenId] = ItemAttributes({itemType: itemType, rarity: rarity, power: power, level: 1, experience: 0, isLocked: false});
        emit NFTMinted(tokenId, to, itemType);
        return tokenId;
    }

    function levelUp(uint256 tokenId, uint256 expGained) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        ItemAttributes storage item = itemAttributes[tokenId];
        require(!item.isLocked, "NFT is locked");
        item.experience += expGained;
        uint256 expNeeded = item.level * 100;
        if (item.experience >= expNeeded) {
            item.level++;
            item.experience -= expNeeded;
            item.power += 10;
            emit NFTLeveledUp(tokenId, item.level);
        }
    }

    function stakeNFT(uint256 tokenId) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        itemAttributes[tokenId].isLocked = true;
        totalStaked[msg.sender]++;
        emit NFTStaked(tokenId, msg.sender);
    }

    function unstakeNFT(uint256 tokenId) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        itemAttributes[tokenId].isLocked = false;
        totalStaked[msg.sender]--;
        emit NFTUnstaked(tokenId, msg.sender);
    }

    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize) internal override(ERC721, ERC721Enumerable) {
        require(!itemAttributes[tokenId].isLocked, "NFT is staked/locked");
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721Enumerable, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
