import { NextResponse } from 'next/server';
import { createPublicClient, encodeFunctionData, http, isAddress, keccak256, stringToBytes, type Address } from 'viem';
import { base } from 'viem/chains';
import { B20_FACTORY, B20_FACTORY_ABI, encodeAssetParams, randomSalt } from '@/lib/b20';

export const runtime = 'nodejs';

const ACTIVATION_REGISTRY = '0x8453000000000000000000000000000000000001' as Address;
const activationAbi = [{
  type: 'function', name: 'isActivated', stateMutability: 'view',
  inputs: [{ name: 'feature', type: 'bytes32' }], outputs: [{ name: '', type: 'bool' }],
}] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json() as { admin?: string; tokens?: Array<{name?:string;symbol?:string}> };
    const admin = body.admin as Address;
    const tokens = Array.isArray(body.tokens) ? body.tokens : [];
    if (!isAddress(admin)) return NextResponse.json({ error: 'A valid connected wallet address is required.' }, { status: 400 });
    if (tokens.length < 1 || tokens.length > 1000) return NextResponse.json({ error: 'Batch must contain 1-1000 tokens.' }, { status: 400 });
    const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
    const assetFeature = keccak256(stringToBytes('base.b20_asset'));
    const assetActive = await client.readContract({ address: ACTIVATION_REGISTRY, abi: activationAbi, functionName: 'isActivated', args: [assetFeature] });
    if (!assetActive) return NextResponse.json({ error: 'Base Mainnet B20 ASSET is not activated in the Activation Registry. No calls were prepared.' }, { status: 409 });
    const calls = tokens.map((token, index) => {
      const name = typeof token.name === 'string' ? token.name.trim().slice(0,32) : '';
      const symbol = typeof token.symbol === 'string' ? token.symbol.trim().toUpperCase().slice(0,10) : '';
      if (!name || !/^[A-Z0-9]{1,10}$/.test(symbol)) throw new Error(`Token ${index+1}: invalid name or ticker.`);
      const salt = randomSalt(`${name}:${symbol}:${index}`);
      const params = encodeAssetParams(name, symbol, admin, 18);
      const data = encodeFunctionData({ abi: B20_FACTORY_ABI, functionName: 'createB20', args: [0, salt, params, []] });
      return { to: B20_FACTORY, data, value: '0x0' };
    });
    return NextResponse.json({ ok:true, chain:'base-mainnet', chainId:8453, factory:B20_FACTORY, count:calls.length, calls, submitted:false, sponsored:false, assetFeatureActive:true, note:'Prepared only. Paymaster sponsorship must be verified before sending.' });
  } catch (error) {
    return NextResponse.json({ error:error instanceof Error?error.message:String(error) }, { status:400 });
  }
}
