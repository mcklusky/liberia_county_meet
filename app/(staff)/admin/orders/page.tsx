"use client";

import { useState, type ChangeEvent } from "react";
import { fixtures } from "@/lib/site-data";

type Tx = { reference: string; ticketCode: string; amount: string; currency: string; status: string; matched: boolean };
const sampleCodes = new Set(["DEMO-1001", "DEMO-1002", "DEMO-1003", "DEMO-2001"]);
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) { if (char === "\r" && text[i + 1] === "\n") i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ""; }
    else cell += char;
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}

export default function OrdersPage() {
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [message, setMessage] = useState("");
  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (file.size > 2_000_000) { setMessage("Choose a CSV file smaller than 2 MB."); return; }
    const rows = parseCsv(await file.text());
    if (rows.length < 2) { setMessage("The CSV has no transaction rows."); return; }
    const headers = rows[0].map((item) => item.toLowerCase().replace(/[\s-]+/g, "_").replace(/^\uFEFF/, ""));
    const find = (...names: string[]) => headers.findIndex((header) => names.includes(header));
    const codeIndex = find("ticket_code", "ticket", "code");
    const refIndex = find("transaction_id", "reference", "transaction_reference", "order_id");
    const amountIndex = find("amount", "total", "paid_amount");
    const currencyIndex = find("currency");
    const statusIndex = find("status", "payment_status");
    if (codeIndex < 0 || statusIndex < 0) { setMessage("CSV needs ticket_code and status columns. Optional: transaction_id, amount, currency."); return; }
    const next = rows.slice(1).map((cells, index) => {
      const code = (cells[codeIndex] || "").trim().toUpperCase();
      const status = (cells[statusIndex] || "").trim();
      return { reference: cells[refIndex] || `Row ${index + 2}`, ticketCode: code, amount: cells[amountIndex] || "", currency: cells[currencyIndex] || "", status, matched: sampleCodes.has(code) && /^(paid|succeeded|successful|completed)$/i.test(status) };
    });
    setTransactions(next); setMessage(`Read ${next.length} rows in memory. The CSV was not uploaded or saved.`); event.target.value = "";
  }
  const matched = transactions.filter((item) => item.matched).length;
  const eventName = (fixtureId: string) => { const item = fixtures.find((fixture) => fixture.id === fixtureId); return item ? `${item.home} vs ${item.away}` : fixtureId; };
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">TICKETING & PAYMENTS</div><h1>Orders & payments</h1><p className="intro-copy">Check a payment-provider CSV against the prototype’s sample ticket codes.</p></div></div>
    <section className="admin-panel payment-import"><h2>Local reconciliation preview</h2><p className="muted-note">Select a CSV from your device. It is processed in this browser session and is not uploaded or retained.</p><label>Payment CSV<input type="file" accept=".csv,text/csv" onChange={importFile} /></label><small>Required headers: <code>ticket_code,status</code>. Optional: <code>transaction_id,amount,currency</code>. Matches only the prototype codes DEMO-1001, 1002, 1003 and 2001.</small>{message && <p className="form-message" role="status">{message}</p>}</section>
    {transactions.length > 0 && <><div className="report-metrics payment-metrics"><article><small>Rows reviewed</small><b>{transactions.length}</b><span>CSV rows held in memory</span></article><article><small>Matched sample passes</small><b>{matched}</b><span>paid state and known demo code</span></article><article><small>Needs review</small><b>{transactions.length - matched}</b><span>unknown code or unpaid status</span></article><article><small>Provider confirmed</small><b>0</b><span>no live payment integration</span></article></div><section className="admin-panel payment-row-list"><div className="access-list-heading"><h2>Imported rows</h2><button className="action-button" onClick={() => { setTransactions([]); setMessage("Imported rows cleared from memory."); }}>Clear rows</button></div>{transactions.map((item, index) => <article key={`${item.reference}-${index}`}><div><b>{item.reference} / {item.ticketCode || "No ticket code"}</b><span>{item.status}{item.amount ? ` / ${item.currency} ${item.amount}` : ""}</span><small>{item.matched ? "Matches a sample ticket code" : "No matching sample ticket"}</small></div><span className={`review-status ${item.matched ? "approved" : "rejected"}`}>{item.matched ? "Review match" : "Unmatched"}</span></article>)}</section></>}
    <div className="admin-notice"><b>No real orders or payments are connected</b><span>A code match is not proof of payment or ticket issuance. No transaction is verified and this preview cannot authorize admission. Connect an approved provider and authoritative ticket service for live reconciliation. Sample fixtures include {eventName(fixtures[0].id)} and other provisional events.</span></div>
  </div>;
}
