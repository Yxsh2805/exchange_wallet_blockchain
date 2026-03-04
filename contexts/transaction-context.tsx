"use client"

import type React from "react"

import { createContext, useContext, useState } from "react"
import type { Transaction, SwapTransaction } from "@/types/wallet"

interface TransactionContextType {
  transactions: Transaction[]
  swapHistory: SwapTransaction[]
  addTransaction: (transaction: Transaction) => void
  addSwapTransaction: (swap: SwapTransaction) => void
  updateTransactionStatus: (hash: string, status: Transaction["status"]) => void
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined)

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [swapHistory, setSwapHistory] = useState<SwapTransaction[]>([])

  const addTransaction = (transaction: Transaction) => {
    setTransactions((prev) => [transaction, ...prev])
  }

  const addSwapTransaction = (swap: SwapTransaction) => {
    setSwapHistory((prev) => [swap, ...prev])
  }

  const updateTransactionStatus = (hash: string, status: Transaction["status"]) => {
    setTransactions((prev) => prev.map((tx) => (tx.hash === hash ? { ...tx, status } : tx)))
  }

  const value = {
    transactions,
    swapHistory,
    addTransaction,
    addSwapTransaction,
    updateTransactionStatus,
  }

  return <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>
}

export function useTransactions() {
  const context = useContext(TransactionContext)
  if (context === undefined) {
    throw new Error("useTransactions must be used within a TransactionProvider")
  }
  return context
}
