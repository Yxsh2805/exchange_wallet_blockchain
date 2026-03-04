"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
import { ethers } from "ethers"
import type { WalletState } from "@/types/wallet"
import { SUPPORTED_NETWORKS } from "@/lib/constants"

interface WalletContextType {
  wallet: WalletState
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  switchNetwork: (chainId: string) => Promise<void>
  getBalance: () => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    balance: "0",
    provider: null,
  })

  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_accounts" })
        if (accounts.length > 0) {
          const provider = new ethers.BrowserProvider(window.ethereum)
          const chainId = await window.ethereum.request({ method: "eth_chainId" })
          const balance = await provider.getBalance(accounts[0])

          setWallet({
            isConnected: true,
            address: accounts[0],
            chainId,
            balance: ethers.formatEther(balance),
            provider,
          })
        }
      } catch (error) {
        console.error("Error checking wallet connection:", error)
      }
    }
  }

  const connectWallet = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
        const provider = new ethers.BrowserProvider(window.ethereum)
        const chainId = await window.ethereum.request({ method: "eth_chainId" })
        const balance = await provider.getBalance(accounts[0])

        setWallet({
          isConnected: true,
          address: accounts[0],
          chainId,
          balance: ethers.formatEther(balance),
          provider,
        })
      } catch (error) {
        console.error("Error connecting wallet:", error)
        throw error
      }
    } else {
      throw new Error("MetaMask not installed")
    }
  }

  const disconnectWallet = () => {
    setWallet({
      isConnected: false,
      address: null,
      chainId: null,
      balance: "0",
      provider: null,
    })
  }

  const switchNetwork = async (chainId: string) => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId }],
        })
        setWallet((prev) => ({ ...prev, chainId }))
      } catch (error: any) {
        if (error.code === 4902) {
          // Network not added to MetaMask
          const network = Object.values(SUPPORTED_NETWORKS).find((n) => n.chainId === chainId)
          if (network) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [network],
            })
          }
        }
        throw error
      }
    }
  }

  const getBalance = async () => {
    if (wallet.provider && wallet.address) {
      try {
        const balance = await wallet.provider.getBalance(wallet.address)
        setWallet((prev) => ({ ...prev, balance: ethers.formatEther(balance) }))
      } catch (error) {
        console.error("Error getting balance:", error)
      }
    }
  }

  const value = {
    wallet,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    getBalance,
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
