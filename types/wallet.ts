export interface WalletState {
  isConnected: boolean
  address: string | null
  chainId: string | null
  balance: string
  provider: any
}

export interface Token {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI: string
  balance?: string
  price?: number
}

export interface Transaction {
  hash: string
  from: string
  to: string
  value: string
  timestamp: number
  status: "pending" | "confirmed" | "failed"
  type: "send" | "receive" | "swap"
  token?: Token
}

export interface SwapTransaction {
  id: string
  fromToken: Token
  toToken: Token
  fromAmount: string
  toAmount: string
  timestamp: number
  txHash: string
  status: "pending" | "completed" | "failed"
  slippage: number
}
