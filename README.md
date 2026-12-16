# CLAWLAUNCH — Base Mainnet batch launcher

This repository's launcher UI is being migrated away from the old Flaunch integration.

## Current state
- Base Mainnet is the only selected network (chain ID 8453); Sepolia is not used.
- Generates up to 1,000 unique token concepts and local SVG previews.
- Prepares calls against the existing B20 factory integration in `lib/b20.ts`.
- Does not submit transactions automatically.
- Paymaster sponsorship is not configured by default. Do not claim gasless deployment until a real sponsor endpoint is funded, tested, and verified.
- Pinata/IPFS metadata upload is not yet connected to this replacement flow.

## Required before real deployment
1. Verify the B20 factory contract and its semantics on Base Mainnet.
2. Configure and validate a Base Mainnet Paymaster that explicitly sponsors these factory calls.
3. Add Pinata image + metadata upload and persist returned CIDs.
4. Confirm wallet support for a single batch approval and safe batch sizing.
5. Review all token parameters and require explicit wallet confirmation.

No seed phrase or private key is requested or stored. Never send a transaction until the user has reviewed the exact batch and the gas sponsor is verified.
