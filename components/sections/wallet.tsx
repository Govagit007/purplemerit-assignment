"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { PageHeader, Btn } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import { Modal } from "@/components/ui/modal";
import { ShieldIcon, WalletIcon } from "@/components/ui/icons";
import { BarList, Card, CardTitle, Tabs } from "./kit";

type Tx = { id: string; what: string; who: string; when: string; amount: number; status: "Paid" | "Pending" | "Payout" };

const TX: Tx[] = [
  { id: "1", what: "Video call · 30 min", who: "Kabir Singh", when: "Oct 5, 4:30 PM", amount: 1500, status: "Pending" },
  { id: "2", what: "Inner Circle · monthly", who: "Sneha Kulkarni", when: "Oct 5, 3:38 PM", amount: 599, status: "Paid" },
  { id: "3", what: "Unlock · 7-day morning flow", who: "Arjun Nair", when: "Oct 5, 3:02 PM", amount: 249, status: "Paid" },
  { id: "4", what: "Brand deal · Decathlon", who: "Decathlon India", when: "Sep 28", amount: 28000, status: "Paid" },
  { id: "5", what: "Payout to HDFC ••4821", who: "Bank transfer", when: "Sep 30", amount: -42500, status: "Payout" },
  { id: "6", what: "Voice call · 15 min", who: "Ananya Rao", when: "Sep 27", amount: 800, status: "Paid" },
  { id: "7", what: "Community · monthly", who: "Rahul Verma", when: "Sep 26", amount: 199, status: "Paid" },
];
const FEE = 0.05;
const inr = (n: number) => `₹${Math.abs(n).toLocaleString("en-IN")}`;

export function Wallet() {
  const toast = useToast();
  const [available, setAvailable] = useState(18450);
  const [pending, setPending] = useState(6300);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const rows = TX.filter((t) => filter === "all" || (filter === "in" ? t.amount > 0 : t.amount < 0));

  async function withdraw() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 900));
    setBusy(false);
    setConfirm(false);
    setPending((p) => p + available);
    setAvailable(0);
    toast(`${inr(available)} is on its way to HDFC ••4821 · arrives by tomorrow`);
  }

  return (
    <>
      <PageHeader title="Wallet & Earnings" subtitle="Earnings from calls and collabs, and your payouts." />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4 rounded-[14px] bg-night p-6 leading-[normal] text-white sm:flex-row sm:items-end">
          <div className="flex-1">
            <p className="flex items-center gap-2 text-[13px] text-[#c8c7d0]">
              <WalletIcon className="size-4" /> Available to withdraw
            </p>
            <p key={available} className="mt-2 animate-fade-in text-[36px] font-semibold tabular-nums">{inr(available)}</p>
            <p className="mt-2 text-[13px] text-[#c8c7d0]">
              {inr(pending)} pending · releases after each call or deal is completed
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Btn tone="inverse" size="head" className="h-10" disabled={!available} onClick={() => setConfirm(true)}>
              Withdraw
            </Btn>
            <span className="text-[11px] text-[#8a8a96]">Next automatic payout: Oct 15</span>
          </div>
        </div>
        <Card>
          <CardTitle>October so far</CardTitle>
          <p className="mt-2 text-[28px] font-semibold text-ink-900 tabular-nums">₹38,600</p>
          <p className="text-xs font-medium text-[#2e9260]">+18% vs September</p>
          <div className="mt-4">
            <BarList
              rows={[
                { label: "Brand deals", value: 22000 },
                { label: "Memberships", value: 9800 },
                { label: "1:1 calls", value: 5300 },
                { label: "Unlocks & tips", value: 1500 },
              ]}
              format={inr}
            />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
            <CardTitle>Transactions</CardTitle>
            <Tabs label="Filter transactions" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "in", label: "Earnings" }, { value: "out", label: "Payouts" }]} />
          </div>
          <ul key={filter} className="animate-fade-in divide-y divide-hairline border-t border-hairline">
            {rows.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-5 py-3.5 text-[13px]">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink-900">{t.what}</p>
                  <p className="truncate text-xs text-body">{t.who} · {t.when}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    t.status === "Paid" ? "bg-[#eafaf0] text-[#2e9260]" : t.status === "Pending" ? "bg-[#fff4e5] text-[#b06810]" : "bg-surface text-heading",
                  )}
                >
                  {t.status}
                </span>
                <span className={cn("w-[84px] shrink-0 text-right font-semibold tabular-nums", t.amount < 0 ? "text-heading" : "text-ink-900")}>
                  {t.amount < 0 ? "−" : "+"}
                  {inr(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardTitle>Payout account</CardTitle>
          <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-hairline p-3.5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-[#004c8f] text-xs font-bold text-white">HDFC</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900">HDFC Bank ••4821</p>
              <p className="text-xs text-body">Savings · verified</p>
            </div>
          </div>
          <p className="mt-4 flex gap-2 text-xs leading-[18px] text-body">
            <ShieldIcon className="mt-0.5 size-3.5 shrink-0" /> Creators.app keeps {FEE * 100}% per transaction. TDS certificates are in Settings → Tax.
          </p>
        </Card>
      </div>

      <Modal open={confirm} onClose={() => !busy && setConfirm(false)} labelledBy="withdraw-title" className="dim" dismissOnBackdrop>
        <div className="flex w-[420px] max-w-full flex-col gap-3.5 rounded-[18px] bg-white p-6 leading-[normal] shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
          <h2 id="withdraw-title" className="text-lg/[23px] font-semibold text-ink-900">Withdraw {inr(available)}?</h2>
          <p className="text-sm leading-[21px] text-body">It goes to HDFC Bank ••4821 and usually arrives within one working day. No fees for withdrawals.</p>
          <div className="mt-2 flex justify-end gap-2.5">
            <Btn tone="outline" size="head" className="h-[42px]" disabled={busy} onClick={() => setConfirm(false)}>
              Cancel
            </Btn>
            <Btn size="head" className="h-10" loading={busy} onClick={withdraw}>
              Withdraw now
            </Btn>
          </div>
        </div>
      </Modal>
    </>
  );
}
