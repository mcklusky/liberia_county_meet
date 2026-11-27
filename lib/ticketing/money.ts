export type Money={amountMinor:bigint;currency:string};
export function calculateOrderTotals(lines:Array<{unitPriceMinor:bigint;quantity:number}>,feeBasisPoints=0):{subtotalMinor:bigint;feeMinor:bigint;totalMinor:bigint}{
  if(!Number.isInteger(feeBasisPoints)||feeBasisPoints<0)throw new Error("Fee rate must be a non-negative integer in basis points.");
  const subtotalMinor=lines.reduce((sum,line)=>{if(!Number.isInteger(line.quantity)||line.quantity<1||line.unitPriceMinor<BigInt(0))throw new Error("Invalid order line.");return sum+line.unitPriceMinor*BigInt(line.quantity)},BigInt(0));
  const feeMinor=(subtotalMinor*BigInt(feeBasisPoints)+BigInt(5000))/BigInt(10000);
  return{subtotalMinor,feeMinor,totalMinor:subtotalMinor+feeMinor};
}
