import { ethers } from "ethers"

// Contract ABIs (simplified for demo)
export const SWAP_CONTRACT_ABI = [
  "function executeSwap(address tokenIn, address tokenOut, uint256 amountIn, uint256 minAmountOut, uint256 maxSlippage) external",
  "function checkBalance(address user, address token) external returns (uint256)",
  "function checkMultipleBalances(address user, address[] calldata tokens) external returns (uint256[] memory)",
  "function calculateSwapAmount(address tokenIn, address tokenOut, uint256 amountIn) external view returns (uint256)",
  "function getTokenLiquidity(address token) external view returns (uint256)",
  "function isTokenSupported(address token) external view returns (bool)",
  "event SwapExecuted(address indexed user, address indexed tokenIn, address indexed tokenOut, uint256 amountIn, uint256 amountOut, uint256 slippage, uint256 timestamp)",
  "event BalanceChecked(address indexed user, address indexed token, uint256 balance, uint256 timestamp)",
]

export const ERC20_ABI = [
  "function name() external view returns (string memory)",
  "function symbol() external view returns (string memory)",
  "function decimals() external view returns (uint8)",
  "function totalSupply() external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)",
  "function transfer(address to, uint256 amount) external returns (bool)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
]

export interface DeploymentInfo {
  network: {
    name: string
    chainId: string
  }
  contracts: {
    SwapAndBalance: {
      address: string
      abi: string[]
    }
  }
  tokens: Array<{
    name: string
    symbol: string
    decimals: number
    supply: number
    address: string
  }>
  setup?: {
    completed: boolean
    timestamp: string
    userAddress: string
  }
  timestamp: string
}

export function getDeploymentInfo(): DeploymentInfo | null {
  try {
    const info = localStorage.getItem("swapwallet_deployment")
    return info ? JSON.parse(info) : null
  } catch {
    return null
  }
}

export function getSwapContract(provider: ethers.BrowserProvider): ethers.Contract | null {
  const deploymentInfo = getDeploymentInfo()
  if (!deploymentInfo?.contracts?.SwapAndBalance) {
    return null
  }

  return new ethers.Contract(deploymentInfo.contracts.SwapAndBalance.address, SWAP_CONTRACT_ABI, provider)
}

export function getTokenContract(tokenAddress: string, provider: ethers.BrowserProvider): ethers.Contract {
  return new ethers.Contract(tokenAddress, ERC20_ABI, provider)
}

export async function executeContractSwap(
  provider: ethers.BrowserProvider,
  tokenIn: string,
  tokenOut: string,
  amountIn: string,
  minAmountOut: string,
  maxSlippage: number,
): Promise<string> {
  const signer = await provider.getSigner()

  // Try to get deployment info from localStorage; if not available, try public JSON created by deploy script
  let deploymentInfo = getDeploymentInfo()
  if (!deploymentInfo) {
    try {
      const resp = await fetch("/swapwallet_deployment.json")
      if (resp.ok) deploymentInfo = await resp.json()
    } catch (e) {
      // ignore fetch errors
    }
  }

  if (!deploymentInfo?.contracts?.SwapAndBalance) {
    throw new Error("Swap contract not deployed (no deployment info found)")
  }

  const swapAddress = deploymentInfo.contracts.SwapAndBalance.address

  // Approve token spending first
  const tokenContract = getTokenContract(tokenIn, provider).connect(signer)

    // Get token decimals dynamically for tokenIn
    let decimalsIn = 18
    try {
      // cast to any to call decimals (ethers Contract typing may be generic here)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      decimalsIn = Number(await (tokenContract as any).decimals())
    } catch {
      decimalsIn = 18
    }

    const parsedAmountIn = ethers.parseUnits(amountIn, decimalsIn)

    const approveTx = await (tokenContract as any).approve(swapAddress, parsedAmountIn)
    await approveTx.wait()

    // Create swap contract instance connected to signer
    const swapContract = new ethers.Contract(swapAddress, SWAP_CONTRACT_ABI, signer)

    // Get tokenOut decimals for parsing minAmountOut
    const tokenOutContract = getTokenContract(tokenOut, provider).connect(signer)
    let decimalsOut = 18
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      decimalsOut = Number(await (tokenOutContract as any).decimals())
    } catch {
      decimalsOut = 18
    }

    const parsedMinOut = ethers.parseUnits(minAmountOut, decimalsOut)
    const slippageBasisPoints = Math.floor(maxSlippage * 100) // percent -> basis points

    const swapTx = await swapContract.executeSwap(
      ethers.getAddress(tokenIn),
      ethers.getAddress(tokenOut),
      parsedAmountIn,
      parsedMinOut,
      slippageBasisPoints,
    )

    await swapTx.wait()
    return swapTx.hash
}

export async function checkContractBalance(
  provider: ethers.BrowserProvider,
  userAddress: string,
  tokenAddress: string,
): Promise<string> {
  const swapContract = getSwapContract(provider)

  if (!swapContract) {
    throw new Error("Swap contract not deployed")
  }

  const balance = await swapContract.checkBalance(userAddress, tokenAddress)
  return balance.toString()
}
