const fs = require('fs')
const path = require('path')

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log('Deploying contracts with account:', deployer.address)

  // Compile is run automatically by hardhat run
  const TestToken = await ethers.getContractFactory('TestToken')
  const SwapAndBalance = await ethers.getContractFactory('SwapAndBalance')

  console.log('Deploying TestToken (TUSDC) ...')
  const tusdc = await TestToken.deploy('Test USDC', 'TUSDC', 6, ethers.parseUnits('1000000', 6))
  await tusdc.waitForDeployment()
  console.log('TUSDC deployed to:', tusdc.target)

  console.log('Deploying TestToken (TUSDT) ...')
  const tusdt = await TestToken.deploy('Test USDT', 'TUSDT', 6, ethers.parseUnits('1000000', 6))
  await tusdt.waitForDeployment()
  console.log('TUSDT deployed to:', tusdt.target)

  console.log('Deploying TestToken (TDAI) ...')
  const tdai = await TestToken.deploy('Test DAI', 'TDAI', 18, ethers.parseUnits('1000000', 18))
  await tdai.waitForDeployment()
  console.log('TDAI deployed to:', tdai.target)

  console.log('Deploying SwapAndBalance ...')
  const swap = await SwapAndBalance.deploy()
  await swap.waitForDeployment()
  console.log('SwapAndBalance deployed to:', swap.target)

  // Register tokens and add liquidity
  console.log('\nSetting up SwapAndBalance contract...')
  
  const tokens = [
    { contract: tusdc, symbol: 'TUSDC', decimals: 6 },
    { contract: tusdt, symbol: 'TUSDT', decimals: 6 },
    { contract: tdai, symbol: 'TDAI', decimals: 18 }
  ]

  for (const token of tokens) {
    console.log(`\nSetting up ${token.symbol}:`)
    
    // Add token to supported list
    console.log(`- Adding ${token.symbol} to supported tokens...`)
    await swap.addSupportedToken(token.contract.target)
    
    // Approve tokens for liquidity
    const liquidityAmount = ethers.parseUnits('10000', token.decimals)
    console.log(`- Approving ${token.symbol} for liquidity...`)
    await token.contract.approve(swap.target, liquidityAmount)
    
    // Add liquidity
    console.log(`- Adding liquidity for ${token.symbol}...`)
    await swap.addLiquidity(token.contract.target, liquidityAmount)

    // Mint some tokens to the deployer for testing
    console.log(`- Minting test ${token.symbol} to deployer...`)
    await token.contract.mint(deployer.address, ethers.parseUnits('5000', token.decimals))
  }

  // Prepare deployment info with checksummed addresses
  const deploymentInfo = {
    network: {
      name: hre.network.name,
      chainId: hre.network.config.chainId || null
    },
    contracts: {
      SwapAndBalance: {
        address: ethers.getAddress(swap.target), // ensure checksum address
        abi: [] // frontend has its own ABI constants
      }
    },
    tokens: [
      { name: 'Test USDC', symbol: 'TUSDC', decimals: 6, supply: 1000000, address: ethers.getAddress(tusdc.target) },
      { name: 'Test USDT', symbol: 'TUSDT', decimals: 6, supply: 1000000, address: ethers.getAddress(tusdt.target) },
      { name: 'Test DAI', symbol: 'TDAI', decimals: 18, supply: 1000000, address: ethers.getAddress(tdai.target) },
    ],
    timestamp: new Date().toISOString()
  }

  // Ensure public folder exists
  const publicPath = path.join(__dirname, '..', 'public')
  if (!fs.existsSync(publicPath)) fs.mkdirSync(publicPath)

  const outPath = path.join(publicPath, 'swapwallet_deployment.json')
  fs.writeFileSync(outPath, JSON.stringify(deploymentInfo, null, 2))
  console.log('\nWrote deployment info to public/swapwallet_deployment.json')

  console.log('\nDeployment complete! Summary:')
  console.log('- SwapAndBalance:', swap.target)
  console.log('- TUSDC:', tusdc.target)
  console.log('- TUSDT:', tusdt.target)
  console.log('- TDAI:', tdai.target)
  console.log('\nTokens are registered, liquidity is added, and test tokens were minted to your account.')
  console.log('You can now use the app to perform swaps between these tokens.')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
