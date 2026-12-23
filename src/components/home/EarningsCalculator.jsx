"use client";

import { useState } from "react";
import { COMMISSION_RATE, MAX_PRICE } from "@/lib/constants";
import { formatMoneyExact } from "@/lib/format";
import { cn } from "@/lib/utils";

const MAX_SALES = 500;

// The platform rule made tangible: 10% commission, 90% to the creator
const EarningsCalculator = () => {
  const [price, setPrice] = useState("24");
  const [sales, setSales] = useState(40);
  const gross = (Number(price) || 0) * sales;
  const commission = Math.round(gross * COMMISSION_RATE * 100) / 100;
  const net = Math.round((gross - commission) * 100) / 100;
  const keep = formatMoneyExact(net);

  // Digits and one decimal point, up to 99999.99, so the result always has a sensible length
  const changePrice = (event) => {
    const value = event.target.value;
    if (/^\d{0,5}(\.\d{0,2})?$/.test(value)) setPrice(value);
  };

  return (
    <div className="ticks grid gap-6 bg-paper-2/60 p-5 sm:p-6 md:grid-cols-2 md:p-8">
      <div className="space-y-6">
        <div>
          <label htmlFor="calc-price" className="text-[0.92rem] text-ink">Your price</label>
          <div className="mt-2 flex items-center gap-2 rounded-[4px] border border-rule-2 bg-paper-2 px-3.5 focus-within:border-lime">
            <span className="text-steel">$</span>
            <input
              id="calc-price"
              type="text"
              inputMode="decimal"
              value={price}
              onChange={changePrice}
              aria-describedby="calc-price-note"
              className="num h-11 w-full min-w-0 bg-transparent text-ink outline-none"
            />
          </div>
          <p id="calc-price-note" className={cn("mt-2 text-sm", Number(price) > MAX_PRICE ? "text-warn" : "text-steel")}>
            A product can cost up to ${MAX_PRICE.toLocaleString("en-US")}.
          </p>
        </div>
        <div>
          <label htmlFor="calc-sales" className="flex justify-between text-[0.92rem] text-ink">
            Sales per month <span className="num text-lime">{sales}</span>
          </label>
          <input
            id="calc-sales"
            type="range"
            min="1"
            max={MAX_SALES}
            value={sales}
            onChange={(event) => setSales(Number(event.target.value))}
            className="mt-4 w-full accent-[var(--color-lime)]"
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-5 border-t border-rule pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
        <dl className="grid gap-4">
          <div className="order-last border-t border-rule-2 pt-4 text-center md:text-left">
            <dt className="text-ink">You keep every month</dt>
            {/* Long amounts step down in size, so they stay inside the frame */}
            <dd className={cn("num mt-2 leading-none font-extralight text-lime", keep.length > 12 ? "text-[1.7rem]" : keep.length > 10 ? "text-[2rem]" : "text-[2.6rem]")}>{keep}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <dt className="text-ink-2">Gross sales</dt>
            <dd className="num text-lg text-ink">{formatMoneyExact(gross)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <dt className="text-ink-2">Commission</dt>
            <dd className="num text-lg text-steel">−{formatMoneyExact(commission)}</dd>
          </div>
        </dl>
        <div aria-hidden="true">
          <div className="flex h-2 gap-1">
            <span className="w-[90%] bg-lime" />
            <span className="flex-1 bg-rule-2" />
          </div>
          <p className="num mt-2 flex justify-between text-sm text-steel"><span>90% yours</span><span>10% PixelMart</span></p>
        </div>
      </div>
    </div>
  );
};

export default EarningsCalculator;
