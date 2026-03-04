import { ethers } from "ethers"
import type { Token } from "@/types/wallet"

export const formatAddress = (address: string): string => {
  if (!address) return ""
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export const formatBalance = (balance: string, decimals = 18): string => {
  try {
    const formatted = ethers.formatUnits(balance, decimals)
    const num = Number.parseFloat(formatted)
    if (num < 0.0001) return "< 0.0001"
    if (num < 1) return num.toFixed(4)
    if (num < 1000) return num.toFixed(2)
    if (num < 1000000) return `${(num / 1000).toFixed(1)}K`
    return `${(num / 1000000).toFixed(1)}M`
  } catch {
    return "0"
  }
}

export const getTokenBalance = async (
  provider: ethers.BrowserProvider,
  tokenAddress: string,
  walletAddress: string,
): Promise<string> => {
  try {
    const tokenContract = new ethers.Contract(
      tokenAddress,
      ["function balanceOf(address owner) view returns (uint256)", "function decimals() view returns (uint8)"],
      provider,
    )

    const balance = await tokenContract.balanceOf(walletAddress)
    return balance.toString()
  } catch (error) {
    console.error("Error fetching token balance:", error)
    return "0"
  }
}

export const addTokenToMetaMask = async (token: Token): Promise<boolean> => {
  try {
    if (typeof window !== "undefined" && window.ethereum) {
      const wasAdded = await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: token.address,
            symbol: token.symbol,
            decimals: token.decimals,
            image: token.logoURI,
          },
        },
      })
      return wasAdded
    }
    return false
  } catch (error) {
    console.error("Error adding token to MetaMask:", error)
    return false
  }
}

export const isValidAddress = (address: string): boolean => {
  try {
    return ethers.isAddress(address)
  } catch {
    return false
  }
}
