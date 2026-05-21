"use client";

import { useEffect, useState } from "react";
import { 
  Wallet, 
  Coins, 
  Tag, 
  ShoppingBag, 
  CheckCircle2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock, 
  HelpCircle,
  Barcode,
  Award,
  ChevronRight,
  TrendingDown,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: "EARN" | "SPEND";
  amount: number;
  label: string;
  timestamp: string;
}

interface Coupon {
  id: string;
  title: string;
  description: string;
  cost: number;
  promoCode: string;
  category: "TRANSIT" | "UTILITIES" | "MUNICIPAL" | "MERCHANDISE";
  color: string;
}

export default function WalletPage() {
  const [mounted, setMounted] = useState(false);
  const [tokens, setTokens] = useState(180);
  const [points, setPoints] = useState(340);
  const [purchasedCoupons, setPurchasedCoupons] = useState<string[]>([]);
  const [showRedeemSuccess, setShowRedeemSuccess] = useState<string | null>(null);
  const [activePromoCode, setActivePromoCode] = useState<string | null>(null);

  // Default transactions
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: "tx-1", type: "EARN", amount: 50, label: "Hazard Report Filed (Kolkata Dhapa Mounds)", timestamp: "2 days ago" },
    { id: "tx-2", type: "EARN", amount: 10, label: "Eco Checklist (Metro Transit Validation)", timestamp: "3 days ago" },
    { id: "tx-3", type: "EARN", amount: 15, label: "Eco Checklist (Air Quality Review)", timestamp: "4 days ago" },
    { id: "tx-4", type: "SPEND", amount: 40, label: "Redeemed Purulia Forest Seed Basket Voucher", timestamp: "5 days ago" },
  ]);

  // List of redeemable coupons
  const couponsList: Coupon[] = [
    { id: "c-1", title: "Kolkata Metro Transit Pass", description: "Get a 20% flat discount rebate on your next monthly smart card recharge.", cost: 60, promoCode: "METRO-ECO-KOL-99", category: "TRANSIT", color: "bg-cyan-100 border-cyan-400 text-cyan-800" },
    { id: "c-2", title: "WBSEDCL Green Electricity Rebate", description: "Flat ₹150 discount coupon code for households showing sub-200 kWh monthly load.", cost: 80, promoCode: "POWER-LESS-77", category: "UTILITIES", color: "bg-amber-100 border-amber-400 text-amber-800" },
    { id: "c-3", title: "Sundarbans Eco-Resort Discount", description: "Save ₹500 on home stays supporting local mangrove nursery tourism camps.", cost: 120, promoCode: "SUNDAR-CAMP-34", category: "MUNICIPAL", color: "bg-emerald-100 border-emerald-400 text-emerald-800" },
    { id: "c-4", title: "Darjeeling Tea Organic Voucher", description: "Reclaim ₹100 worth of whole tea leaf packets at any GTA-certified stalls.", cost: 40, promoCode: "TEA-GTA-PURE-12", category: "MERCHANDISE", color: "bg-purple-100 border-purple-400 text-purple-800" },
    { id: "c-5", title: "Purulia Water Basket Seeds", description: "Free home-delivery voucher for 3 native dry-climate sapling seed boxes.", cost: 30, promoCode: "SEED-PUR-DRY-88", category: "MERCHANDISE", color: "bg-pink-100 border-pink-400 text-pink-800" },
  ];

  useEffect(() => {
    setMounted(true);
    // Sync tokens, points, purchased coupons, and custom transactions from localStorage
    const storedTokens = window.localStorage.getItem("ecogrid_tokens");
    const storedPoints = window.localStorage.getItem("ecogrid_points");
    const storedCoupons = window.localStorage.getItem("ecogrid_purchased_coupons");
    const storedTx = window.localStorage.getItem("ecogrid_transactions");

    if (storedTokens !== null) {
      setTokens(parseInt(storedTokens));
    }
    if (storedPoints !== null) {
      setPoints(parseInt(storedPoints));
    }
    if (storedCoupons !== null) {
      try {
        setPurchasedCoupons(JSON.parse(storedCoupons));
      } catch {
        setPurchasedCoupons([]);
      }
    }
    if (storedTx !== null) {
      try {
        setTransactions(JSON.parse(storedTx));
      } catch {
        // use default
      }
    } else {
      window.localStorage.setItem("ecogrid_transactions", JSON.stringify(transactions));
    }
  }, []);

  // Purchase a reward
  const handleRedeem = (coupon: Coupon) => {
    if (tokens < coupon.cost) return; // not enough tokens

    const nextTokens = tokens - coupon.cost;
    const nextCoupons = [...purchasedCoupons, coupon.id];
    
    // Add transaction ledger item
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: "SPEND",
      amount: coupon.cost,
      label: `Redeemed ${coupon.title}`,
      timestamp: "Just now"
    };
    const nextTx = [newTx, ...transactions];

    setTokens(nextTokens);
    setPurchasedCoupons(nextCoupons);
    setTransactions(nextTx);

    // Save states to localStorage
    window.localStorage.setItem("ecogrid_tokens", nextTokens.toString());
    window.localStorage.setItem("ecogrid_purchased_coupons", JSON.stringify(nextCoupons));
    window.localStorage.setItem("ecogrid_transactions", JSON.stringify(nextTx));

    setShowRedeemSuccess(coupon.title);
    setActivePromoCode(coupon.promoCode);
    
    // Auto clear alerts after some time
    setTimeout(() => {
      setShowRedeemSuccess(null);
    }, 8000);
  };

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest text-xs">
        Booting Eco Wallet Nodes...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto selection:bg-[#ff5e8c] selection:text-white pb-24">
      
      {/* HEADER BANNER */}
      <div className="neo-card bg-[#fff0f3] border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden transform -rotate-[0.5deg]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#ffe500] rounded-full border-4 border-black -z-10 translate-x-12 -translate-y-12 animate-pulse" style={{ animationDuration: '5s' }} />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1 bg-[#ff5e8c] text-white border-2 border-black px-2.5 py-0.5 font-black text-[10px] uppercase shadow-[1.5px_1.5px_0px_0px_#000000]">
              <Wallet className="w-3.5 h-3.5" /> Environmental Incentive Tally
            </div>
            <h1 className="text-3xl font-black uppercase text-black tracking-tight leading-none mt-1">
              Eco Wallet Console
            </h1>
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Municipal Carbon Offsets • Micro-Credit Boutique
            </p>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-700 max-w-lg pt-2 leading-relaxed">
              Your points accumulate into non-inflationary municipal credits. Redeem tokens here for discount vouchers, transport passes, and agricultural seed boxes certified by the GOWB.
            </p>
          </div>

          {/* Large Balance Display */}
          <div className="bg-white border-4 border-black p-6 shadow-[5px_5px_0px_0px_#000000] rounded-2xl w-full md:w-72 shrink-0 flex flex-col justify-between transform rotate-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-slate-500">Available Balance</span>
              <Coins className="w-5 h-5 text-[#ffe500]" />
            </div>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl sm:text-5xl font-black text-black">₹{tokens}</span>
              <span className="text-xs font-black uppercase text-slate-400">Tokens</span>
            </div>
            <div className="border-t-2 border-dashed border-slate-200 mt-4 pt-2 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase">
              <span>Sync Status: SECURE</span>
              <span className="text-emerald-600">● LIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC SHOP SUCCESS NOTIFICATION MODAL */}
      {showRedeemSuccess && (
        <div className="neo-card bg-[#dbeafe] border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] rounded-2xl space-y-4 animate-bounce" style={{ animationDuration: '4s' }}>
          <div className="flex items-center gap-3">
            <div className="size-10 bg-emerald-500 text-white border-2 border-black rounded-full flex items-center justify-center font-black">
              ✓
            </div>
            <div className="leading-tight">
              <h3 className="font-black uppercase text-sm text-black">Redemption Successful!</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Voucher code generated successfully</p>
            </div>
          </div>
          <div className="bg-white border-3 border-black p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-[9px] font-black uppercase text-slate-400">Purchased Item</span>
              <h4 className="text-xs font-black uppercase text-black">{showRedeemSuccess}</h4>
            </div>
            <div className="bg-[#ffe500] border-2 border-black px-4 py-2 font-mono font-black text-black text-sm rounded-lg flex items-center gap-2 shadow-[2px_2px_0px_0px_#000000]">
              <Barcode className="w-5 h-5" /> {activePromoCode}
            </div>
          </div>
          <p className="text-[9px] font-semibold text-slate-500 uppercase text-center sm:text-left">
            *Apply this promo key at checkout on the respective partner terminal. Saved inside your active session log.
          </p>
        </div>
      )}

      {/* CORE CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* BOUTIQUE SHOP CARD (2 COLS) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <div className="pb-4 mb-6 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#ff5e8c]" />
                  Redeem Rewards Boutique
                </h2>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wide mt-1">
                  Spend your accumulated tokens on ecological passes, home rebates, and zero-waste items.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {couponsList.map((coupon) => {
                const isOwned = purchasedCoupons.includes(coupon.id);
                const canAfford = tokens >= coupon.cost;

                return (
                  <div 
                    key={coupon.id} 
                    className={cn(
                      "border-3 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex flex-col justify-between gap-4 transition-all relative overflow-hidden",
                      isOwned ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500" : "bg-white dark:bg-slate-800"
                    )}
                  >
                    {/* Header badge */}
                    <div className="flex items-center justify-between">
                      <span className={cn("text-[8px] font-black uppercase border px-2 py-0.5 rounded", coupon.color)}>
                        {coupon.category}
                      </span>
                      <span className="text-xs font-black text-black dark:text-white flex items-center gap-0.5">
                        <Coins className="w-3.5 h-3.5 text-[#ffe500]" /> {coupon.cost}
                      </span>
                    </div>

                    {/* Text Details */}
                    <div className="space-y-1">
                      <h3 className="text-xs font-black uppercase text-black dark:text-white leading-tight">
                        {coupon.title}
                      </h3>
                      <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-snug">
                        {coupon.description}
                      </p>
                    </div>

                    {/* Action button */}
                    <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 mt-2">
                      {isOwned ? (
                        <div className="w-full bg-[#10b981] text-white border-2 border-black py-2 text-center text-[10px] font-black uppercase flex items-center justify-center gap-1 rounded shadow-[1.5px_1.5px_0px_0px_#000000]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Code: {coupon.promoCode}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRedeem(coupon)}
                          disabled={!canAfford}
                          className={cn(
                            "w-full py-2 text-[10px] font-black uppercase border-2 border-black rounded transition-all shadow-[1.5px_1.5px_0px_0px_#000000] flex items-center justify-center gap-1",
                            canAfford 
                              ? "bg-[#ffe500] text-black hover:translate-y-[1px] hover:shadow-none"
                              : "bg-slate-100 text-slate-400 border-slate-300 cursor-not-allowed shadow-none"
                          )}
                        >
                          Redeem Reward <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* LEDGER TRANSACTION HISTORY (1 COL) */}
        <div className="space-y-6">
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <h2 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2 pb-4 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
              <Clock className="w-4 h-4 text-cyan-500" />
              Incentive Credit Ledger
            </h2>

            <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {transactions.length === 0 ? (
                <p className="text-[10px] font-bold text-slate-400 uppercase text-center py-4">No audit logs recorded.</p>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="border-2 border-black p-3 bg-[#fdfbf7] dark:bg-slate-800 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "size-7 border-2 border-black rounded-lg flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000000]",
                        tx.type === "EARN" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {tx.type === "EARN" ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="leading-tight">
                        <span className="text-[10px] font-black uppercase block text-black dark:text-white truncate max-w-[140px]">{tx.label}</span>
                        <span className="text-[8px] font-bold text-slate-400 uppercase">{tx.timestamp}</span>
                      </div>
                    </div>

                    <span className={cn("text-xs font-black uppercase shrink-0", tx.type === "EARN" ? "text-emerald-600" : "text-rose-500")}>
                      {tx.type === "EARN" ? "+" : "-"}₹{tx.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border-2 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase text-slate-400 block">System Guard</span>
              <p className="text-[9.5px] font-semibold text-slate-500 leading-tight">
                Credits are backed by the GOWB municipal budget allocated specifically to regional climate mitigation funds. Unauthorized credit generation is audited.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
