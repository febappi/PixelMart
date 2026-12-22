"use client";

import { useState } from "react";
import { COMMISSION_RATE } from "@/lib/constants";
import { formatMoneyExact } from "@/lib/format";

// The platform rule made tangible: 10% commission, 90% to the creator
const EarningsCalculator = () => {
  const [price, setPrice] = useState(24);
  const [sales, setSales] = useState(40);
  const gross = Math.max(0, Number(price) || 0) * Math.max(0, Math.floor(Number(sales) || 0));
  const commission = Math.round(gross * COMMISSION_RATE * 100) / 100;
  const net = Math.round((gross - commission) * 100) / 100;

  return (
    <div className="ticks grid gap-6 bg-paper-2/60 p-6 md:grid-cols-2 md:p-8">
      <div className="space-y-5">
        <div>
          <label htmlFor="calc-price" className="text-[0.92rem] text-ink">Your price</label>
          <div className="mt-2 flex items-center gap-2 rounded-[4px] border border-rule-2 bg-paper-2 px-3.5 focus-within:border-lime">
            <span className="text-steel">$</span>
            <input
              id="calc-price"
              type="number"
              min="1"
              max="1000"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="num h-11 w-full bg-transparent text-ink outline-none"
            />
          </div>
        </div>
        <div>
          <label htmlFor="calc-sales" className="flex justify-between text-[0.92rem] text-ink">
            Sales per month <span className="num text-ink-2">{sales}</span>
          </label>
          <input
            id="calc-sales"
            type="range"
            min="1"
            max="500"
            value={sales}
            onChange={(event) => setSales(event.target.value)}
            className="mt-4 w-full accent-[var(--color-lime)]"
          />
        </div>
        <p className="text-sm text-steel">PixelMart keeps 10% of each sale. The other 90% is yours, shown in your earnings dashboard.</p>
      </div>

      <dl className="grid content-center gap-4 border-t border-rule pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-2">Gross sales</dt>
          <dd className="num text-xl text-ink">{formatMoneyExact(gross)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-2">Platform commission</dt>
          <dd className="num text-xl text-steel">−{formatMoneyExact(commission)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-rule-2 pt-4">
          <dt className="text-ink">You keep</dt>
          <dd className="num text-[2.4rem] leading-none font-extralight text-lime">{formatMoneyExact(net)}</dd>
        </div>
      </dl>
    </div>
  );
};

export default EarningsCalculator;
