export const SUPPORTED_NETWORKS = {
  ethereum: {
    chainId: "0x1",
    name: "Ethereum Mainnet",
    rpcUrl: "https://mainnet.infura.io/v3/",
    blockExplorer: "https://etherscan.io",
    nativeCurrency: { name: "Ethereum", symbol: "ETH", decimals: 18 },
  },
  sepolia: {
    chainId: "0xaa36a7",
    name: "Sepolia Testnet",
    rpcUrl: "https://sepolia.infura.io/v3/",
    blockExplorer: "https://sepolia.etherscan.io",
    nativeCurrency: { name: "Ethereum", symbol: "ETH", decimals: 18 },
  },
  polygon: {
    chainId: "0x89",
    name: "Polygon Mainnet",
    rpcUrl: "https://polygon-rpc.com",
    blockExplorer: "https://polygonscan.com",
    nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
  },
  mumbai: {
    chainId: "0x13881",
    name: "Mumbai Testnet",
    rpcUrl: "https://rpc-mumbai.maticvigil.com",
    blockExplorer: "https://mumbai.polygonscan.com",
    nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
  },
}

export const DEFAULT_TOKENS = {
  ethereum: [
    {
      address: "0xA0b86a33E6441b8435b662c8C0b0E8E6C5b8B8B8",
      symbol: "USDC",
      name: "USD Coin",
      decimals: 6,
      logoURI: "/placeholder-logo.png",
    },
    {
      address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
      symbol: "USDT",
      name: "Tether USD",
      decimals: 6,
      logoURI: "/placeholder-logo.png",
    },
  ],
  sepolia: [
    {
      address: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      symbol: "UNI",
      name: "Uniswap",
      decimals: 18,
      logoURI: "/placeholder-logo.png",
    },
  ],
}

export function getSwapContractAddress(): string {
  try {
    const deploymentInfo = JSON.parse(localStorage.getItem("swapwallet_deployment") || "{}")
    return deploymentInfo?.contracts?.SwapAndBalance?.address || "0x..."
  } catch {
    return "0x..." // Fallback address
  }
}
