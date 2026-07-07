"use client";

import type { Wallet } from "@/lib/types";
import { formatCompactVND } from "@/lib/utils";

const iconColors = ["text-primary", "text-secondary", "text-tertiary"];

export default function WalletCards({ wallets }: { wallets: Wallet[] }) {
  if (wallets.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3">
      {wallets.map((wallet, index) => (
        <div
          key={wallet.id}
          className="rounded-xl border border-white/5 bg-surface-container p-4 flex flex-col justify-between h-32"
        >
          <span
            className={`material-symbols-outlined text-xl ${iconColors[index % iconColors.length]}`}
            style={{ fontVariationSettings: "'FILL' 1, 'wght' 300" }}
          >
            {wallet.icon}
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">
              {wallet.name}
            </p>
            <p className="text-lg font-bold text-white">
              {formatCompactVND(wallet.balance)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
