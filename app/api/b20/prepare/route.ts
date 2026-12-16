import { NextResponse } from 'next/server';
import { encodeFunctionData, isAddress, type Address } from 'viem';
import { B20_FACTORY, B20_FACTORY_ABI, encodeAssetParams, randomSalt } from '@/lib/b20';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { admin?: string; tokens?: Array<{name?:string;symbol?:string}> };
    const admin = body.admin as Address;
    const tokens = Array.isArray(body.tokens) ? body.tokens : [];
    if (!isAddress(admin)) return NextResponse.json({ error: 'A valid connected wallet address is required.' }, { status: 400 });
    if (tokens.length < 1 || tokens.length > 1000) return NextResponse.json({ error: 'Batch must contain 1-1000 tokens.' }, { status: 400 });
    const calls = tokens.map((token, index) => {
      const name = typeof token.name === 'string' ? token.name.trim().slice(0,32) : '';
      const symbol = typeof token.symbol === 'string' ? token.symbol.trim().toUpperCase().slice(0,10) : '';
      if (!name || !/^[A-Z0-9]{1,10}$/.test(symbol)) throw new Error(`Token ${index+1}: invalid name or ticker.`);
      const salt = randomSalt(`${name}:${symbol}:${index}`);
      const params = encodeAssetParams(name, symbol, admin, 18);
      const data = encodeFunctionData({ abi: B20_FACTORY_ABI, functionName: 'createB20', args: [1, salt, params, []] });
      return { to: B20_FACTORY, data, value: '0x0' };
    });
    return NextResponse.json({ ok:true, chain:'base-mainnet', chainId:8453, factory:B20_FACTORY, count:calls.length, calls, submitted:false, sponsored:false, note:'Prepared only. Paymaster sponsorship must be verified before sending.' });
  } catch (error) {
    return NextResponse.json({ error:error instanceof Error?error.message:String(error) }, { status:400 });
  }
}
