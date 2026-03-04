"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
import type { Token } from "@/types/wallet"
import { DEFAULT_TOKENS } from "@/lib/constants"
import { useWallet } from "./wallet-context"
import { getTokenBalance } from "@/lib/wallet-utils"

interface TokenContextType {
  tokens: Token[]
  addToken: (token: Token) => void
  removeToken: (address: string) => void
  updateTokenBalances: () => Promise<void>
  loading: boolean
}

const TokenContext = createContext<TokenContextType | undefined>(undefined)

export function TokenProvider({ children }: { children: React.ReactNode }) {
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(false)
  const { wallet } = useWallet()

  useEffect(() => {
    if (wallet.chainId) {
      loadDefaultTokens()
    }
  }, [wallet.chainId])

  useEffect(() => {
    if (wallet.isConnected && tokens.length > 0) {
      updateTokenBalances()
    }
  }, [wallet.isConnected, wallet.address])

  const loadDefaultTokens = () => {
    const networkKey = Object.entries({
      "0x1": "ethereum",
      "0xaa36a7": "sepolia",
      "0x89": "polygon",
      "0x13881": "mumbai",
    }).find(([chainId]) => chainId === wallet.chainId)?.[1]

    if (networkKey && DEFAULT_TOKENS[networkKey as keyof typeof DEFAULT_TOKENS]) {
      setTokens(DEFAULT_TOKENS[networkKey as keyof typeof DEFAULT_TOKENS])
    } else {
      setTokens([])
    }
  }

  const addToken = (token: Token) => {
    setTokens((prev) => {
      const exists = prev.find((t) => t.address.toLowerCase() === token.address.toLowerCase())
      if (exists) return prev
      return [...prev, token]
    })
  }

  const removeToken = (address: string) => {
    setTokens((prev) => prev.filter((token) => token.address.toLowerCase() !== address.toLowerCase()))
  }

  const updateTokenBalances = async () => {
    if (!wallet.provider || !wallet.address || tokens.length === 0) return

    setLoading(true)
    try {
      const updatedTokens = await Promise.all(
        tokens.map(async (token) => {
          try {
            const balance = await getTokenBalance(wallet.provider, token.address, wallet.address!)
            return { ...token, balance }
          } catch (error) {
            console.error(`Error fetching balance for ${token.symbol}:`, error)
            return { ...token, balance: "0" }
          }
        }),
      )
      setTokens(updatedTokens)
    } catch (error) {
      console.error("Error updating token balances:", error)
    } finally {
      setLoading(false)
    }
  }

  const value = {
    tokens,
    addToken,
    removeToken,
    updateTokenBalances,
    loading,
  }

  return <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
}

export function useTokens() {
  const context = useContext(TokenContext)
  if (context === undefined) {
    throw new Error("useTokens must be used within a TokenProvider")
  }
  return context
}
