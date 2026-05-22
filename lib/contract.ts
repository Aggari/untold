import { VAULT_ADDRESS } from "./constants";

export const VAULT_ABI = [
  // Write functions
  {
    name: "lockMessage",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "keyword", type: "string" },
      { name: "encryptedContent", type: "bytes" },
      { name: "iv", type: "bytes12" },
      { name: "keyHash", type: "bytes32" },
      { name: "threshold", type: "uint8" },
    ],
    outputs: [{ name: "messageId", type: "uint256" }],
  },
  {
    name: "contribute",
    type: "function",
    stateMutability: "payable",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "revealKey",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "messageId", type: "uint256" },
      { name: "key", type: "bytes32" },
    ],
    outputs: [],
  },
  // View functions
  {
    name: "getMessageInfo",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [
      { name: "keyword", type: "string" },
      { name: "threshold", type: "uint8" },
      { name: "contributorCount", type: "uint8" },
      { name: "createdAt", type: "uint256" },
      { name: "unlockedAt", type: "uint256" },
      { name: "isRevealed", type: "bool" },
      { name: "expired", type: "bool" },
    ],
  },
  {
    name: "getEncryptedContent",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [
      { name: "encryptedContent", type: "bytes" },
      { name: "iv", type: "bytes12" },
    ],
  },
  {
    name: "getDecryptionKey",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [{ name: "key", type: "bytes32" }],
  },
  {
    name: "getContributors",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [{ name: "contributors", type: "address[]" }],
  },
  {
    name: "getUserContributions",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "messageIds", type: "uint256[]" }],
  },
  {
    name: "getMessageCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "count", type: "uint256" }],
  },
  {
    name: "isExpired",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "messageId", type: "uint256" }],
    outputs: [{ name: "expired", type: "bool" }],
  },
  {
    name: "isContributor",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "messageId", type: "uint256" },
      { name: "contributor", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "nextMessageId",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  // Constants
  {
    name: "LOCK_FEE",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "CONTRIBUTION_FEE",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "EXPIRY_DURATION",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "EXCLUSIVE_WINDOW",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  // Events
  {
    name: "MessageLocked",
    type: "event",
    inputs: [
      { name: "messageId", type: "uint256", indexed: true },
      { name: "keyword", type: "string", indexed: false },
      { name: "threshold", type: "uint8", indexed: false },
    ],
  },
  {
    name: "ContributionMade",
    type: "event",
    inputs: [
      { name: "messageId", type: "uint256", indexed: true },
      { name: "contributor", type: "address", indexed: true },
      { name: "newCount", type: "uint8", indexed: false },
      { name: "threshold", type: "uint8", indexed: false },
    ],
  },
  {
    name: "MessageUnlocked",
    type: "event",
    inputs: [{ name: "messageId", type: "uint256", indexed: true }],
  },
  {
    name: "KeyRevealed",
    type: "event",
    inputs: [{ name: "messageId", type: "uint256", indexed: true }],
  },
] as const;

export { VAULT_ADDRESS };
