// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title SwapAndBalance
 * @dev A contract that provides token swapping and balance checking functionality
 * Includes slippage protection and event logging for dApp integration
 */
contract SwapAndBalance is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Events
    event SwapExecuted(
        address indexed user,
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 amountOut,
        uint256 slippage,
        uint256 timestamp
    );

    event BalanceChecked(
        address indexed user,
        address indexed token,
        uint256 balance,
        uint256 timestamp
    );

    event LiquidityAdded(
        address indexed token,
        uint256 amount,
        uint256 timestamp
    );

    event LiquidityRemoved(
        address indexed token,
        uint256 amount,
        uint256 timestamp
    );

    // State variables
    mapping(address => uint256) public tokenLiquidity;
    mapping(address => bool) public supportedTokens;
    uint256 public constant MAX_SLIPPAGE = 1000; // 10% max slippage (basis points)
    uint256 public swapFee = 30; // 0.3% fee (basis points)

    constructor() Ownable(msg.sender) {
        // Initialize with some common tokens as supported
        // These would be set to actual token addresses in production
    }

    /**
     * @dev Add a token to the supported tokens list
     * @param token Address of the token to add
     */
    function addSupportedToken(address token) external onlyOwner {
        require(token != address(0), "Invalid token address");
        supportedTokens[token] = true;
    }

    /**
     * @dev Remove a token from the supported tokens list
     * @param token Address of the token to remove
     */
    function removeSupportedToken(address token) external onlyOwner {
        supportedTokens[token] = false;
    }

    /**
     * @dev Add liquidity for a token (owner only for demo purposes)
     * @param token Address of the token
     * @param amount Amount of tokens to add
     */
    function addLiquidity(address token, uint256 amount) external onlyOwner {
        require(supportedTokens[token], "Token not supported");
        require(amount > 0, "Amount must be greater than 0");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        tokenLiquidity[token] += amount;

        emit LiquidityAdded(token, amount, block.timestamp);
    }

    /**
     * @dev Remove liquidity for a token (owner only)
     * @param token Address of the token
     * @param amount Amount of tokens to remove
     */
    function removeLiquidity(address token, uint256 amount) external onlyOwner {
        require(tokenLiquidity[token] >= amount, "Insufficient liquidity");

        tokenLiquidity[token] -= amount;
        IERC20(token).safeTransfer(msg.sender, amount);

        emit LiquidityRemoved(token, amount, block.timestamp);
    }

    /**
     * @dev Execute a token swap with slippage protection
     * @param tokenIn Address of input token
     * @param tokenOut Address of output token
     * @param amountIn Amount of input tokens
     * @param minAmountOut Minimum amount of output tokens (slippage protection)
     * @param maxSlippage Maximum allowed slippage in basis points
     */
    function executeSwap(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut,
        uint256 maxSlippage
    ) external nonReentrant {
        require(supportedTokens[tokenIn] && supportedTokens[tokenOut], "Token not supported");
        require(tokenIn != tokenOut, "Cannot swap same token");
        require(amountIn > 0, "Amount must be greater than 0");
        require(maxSlippage <= MAX_SLIPPAGE, "Slippage too high");

        // Calculate swap amount (simplified for demo - in production would use AMM formula)
        uint256 amountOut = calculateSwapAmount(tokenIn, tokenOut, amountIn);
        require(amountOut >= minAmountOut, "Slippage exceeded");
        require(tokenLiquidity[tokenOut] >= amountOut, "Insufficient liquidity");

        // Apply swap fee
        uint256 feeAmount = (amountIn * swapFee) / 10000;
        uint256 amountInAfterFee = amountIn - feeAmount;

        // Execute the swap
        IERC20(tokenIn).safeTransferFrom(msg.sender, address(this), amountIn);
        IERC20(tokenOut).safeTransfer(msg.sender, amountOut);

        // Update liquidity
        tokenLiquidity[tokenIn] += amountInAfterFee;
        tokenLiquidity[tokenOut] -= amountOut;

        emit SwapExecuted(
            msg.sender,
            tokenIn,
            tokenOut,
            amountIn,
            amountOut,
            maxSlippage,
            block.timestamp
        );
    }

    /**
     * @dev Check balance of a token for a user
     * @param user Address of the user
     * @param token Address of the token
     * @return balance Token balance of the user
     */
    function checkBalance(address user, address token) external returns (uint256 balance) {
        require(user != address(0), "Invalid user address");
        require(token != address(0), "Invalid token address");

        balance = IERC20(token).balanceOf(user);

        emit BalanceChecked(user, token, balance, block.timestamp);
        return balance;
    }

    /**
     * @dev Check balances of multiple tokens for a user
     * @param user Address of the user
     * @param tokens Array of token addresses
     * @return balances Array of token balances
     */
    function checkMultipleBalances(
        address user,
        address[] calldata tokens
    ) external returns (uint256[] memory balances) {
        require(user != address(0), "Invalid user address");
        require(tokens.length > 0, "No tokens provided");

        balances = new uint256[](tokens.length);

        for (uint256 i = 0; i < tokens.length; i++) {
            require(tokens[i] != address(0), "Invalid token address");
            balances[i] = IERC20(tokens[i]).balanceOf(user);

            emit BalanceChecked(user, tokens[i], balances[i], block.timestamp);
        }

        return balances;
    }

    /**
     * @dev Calculate swap amount (simplified formula for demo)
     * @param tokenIn Address of input token
     * @param tokenOut Address of output token
     * @param amountIn Amount of input tokens
     * @return amountOut Amount of output tokens
     */
    function calculateSwapAmount(
        address tokenIn,
        address tokenOut,
        uint256 amountIn
    ) public view returns (uint256 amountOut) {
        // Simplified calculation - in production would use proper AMM formula
        // This is just for demo purposes
        uint256 liquidityIn = tokenLiquidity[tokenIn];
        uint256 liquidityOut = tokenLiquidity[tokenOut];

        if (liquidityIn == 0 || liquidityOut == 0) {
            return 0;
        }

        // Simple ratio-based calculation (not realistic for production)
        amountOut = (amountIn * liquidityOut) / (liquidityIn + amountIn);
        
        // Apply fee
        amountOut = (amountOut * (10000 - swapFee)) / 10000;

        return amountOut;
    }

    /**
     * @dev Get token liquidity
     * @param token Address of the token
     * @return liquidity Amount of liquidity for the token
     */
    function getTokenLiquidity(address token) external view returns (uint256 liquidity) {
        return tokenLiquidity[token];
    }

    /**
     * @dev Check if token is supported
     * @param token Address of the token
     * @return supported Whether the token is supported
     */
    function isTokenSupported(address token) external view returns (bool supported) {
        return supportedTokens[token];
    }

    /**
     * @dev Update swap fee (owner only)
     * @param newFee New fee in basis points
     */
    function updateSwapFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee too high"); // Max 10%
        swapFee = newFee;
    }

    /**
     * @dev Emergency withdraw function (owner only)
     * @param token Address of the token to withdraw
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(msg.sender, amount);
    }

    /**
     * @dev Withdraw ETH (owner only)
     */
    function withdrawETH() external onlyOwner {
        payable(msg.sender).transfer(address(this).balance);
    }

    // Allow contract to receive ETH
    receive() external payable {}
}
