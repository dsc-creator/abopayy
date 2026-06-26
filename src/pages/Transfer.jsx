import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { usePaystack } from "../hooks/usePaystack";
import { BANKS, formatNaira, generateReference } from "../utils/helpers";
import { FiSend, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { Link } from "react-router-dom";

const Transfer = () => {
  const { user, userData, debitBalance } = useAuth();
  const { initializePayment } = usePaystack();
  const [form, setForm] = useState({ bank: "", accountNumber: "", amount: "", narration: "" });
  const [bankSearch, setBankSearch] = useState("");
  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const [step, setStep] = useState(1); // 1=form, 2=confirm, 3=success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const balance = userData?.balance ?? 0;

  const filteredBanks = BANKS.filter((b) =>
    b.toLowerCase().includes(bankSearch.toLowerCase())
  );

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleBankSelect = (bank) => {
    setForm((prev) => ({ ...prev, bank }));
    setBankSearch(bank);
    setShowBankDropdown(false);
  };

  const handleVerify = (e) => {
    e.preventDefault();
    setError("");
    const amt = parseFloat(form.amount);
    if (!form.bank || !form.accountNumber || !amt) return;
    if (amt > balance) {
      setError("Insufficient balance. Please deposit more funds.");
      return;
    }
    if (amt < 100) {
      setError("Minimum transfer amount is ₦100");
      return;
    }
    setStep(2);
  };

  const handlePay = async () => {
    setLoading(true);
    setError("");
    const reference = generateReference();
    const amt = parseFloat(form.amount);

    initializePayment({
      email: user?.email,
      amount: amt,
      metadata: [
        { display_name: "Destination Bank", variable_name: "bank", value: form.bank },
        { display_name: "Account Number", variable_name: "account_number", value: form.accountNumber },
        { display_name: "Narration", variable_name: "narration", value: form.narration || "Transfer" },
      ],
      onSuccess: async (res) => {
        try {
          await debitBalance(
            amt,
            `Transfer to ${form.accountNumber}`,
            "↗️",
            res.reference || reference,
            { bank: form.bank, narration: form.narration || "Transfer" }
          );
          setStep(3);
        } catch (err) {
          setError(err.message);
        }
        setLoading(false);
      },
      onClose: () => setLoading(false),
    });
  };

  const reset = () => {
    setStep(1);
    setForm({ bank: "", accountNumber: "", amount: "", narration: "" });
    setBankSearch("");
    setError("");
  };

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-lg">
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">Send Money</h1>
          <p className="text-white/40 font-dm text-sm mt-1">Transfer to any Nigerian bank account</p>
        </div>

        {step === 3 ? (
          <div className="card-glass p-10 flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-full bg-secondary/15 border-2 border-secondary/30 flex items-center justify-center">
              <FiCheckCircle size={36} className="text-secondary" />
            </div>
            <div>
              <h2 className="font-syne font-bold text-white text-xl mb-2">Transfer Successful!</h2>
              <p className="text-white/60 font-dm text-sm">
                <span className="text-secondary font-bold">{formatNaira(parseFloat(form.amount))}</span> sent to {form.accountNumber} · {form.bank}
              </p>
            </div>
            <div className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 flex justify-between">
              <span className="text-white/50 font-dm text-sm">Remaining Balance</span>
              <span className="text-white font-syne font-bold">{formatNaira(balance)}</span>
            </div>
            <button onClick={reset} className="btn-primary w-full">Make Another Transfer</button>
          </div>
        ) : (
          <div className="card-glass p-6">
            {/* Balance */}
            <div className={`${balance === 0 ? "bg-red-500/8 border-red-500/20" : "bg-sky-400/8 border-sky-400/20"} border rounded-2xl px-5 py-4 mb-6 flex items-center justify-between`}>
              <div>
                <p className="text-white/50 font-dm text-xs uppercase tracking-wider mb-1">Available Balance</p>
                <p className={`font-syne font-bold text-xl ${balance === 0 ? "text-red-400" : "text-sky-400"}`}>{formatNaira(balance)}</p>
              </div>
              {balance === 0 && (
                <Link to="/deposit" className="text-secondary font-dm text-xs border border-secondary/30 rounded-xl px-3 py-1.5 hover:bg-secondary/10 transition-colors">
                  Add funds →
                </Link>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 mb-4">
                <FiAlertCircle size={15} className="text-red-400 flex-shrink-0" />
                <p className="text-red-400 font-dm text-sm">{error}</p>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleVerify} className="flex flex-col gap-4">
                {/* Bank selector — improved visibility */}
                <div>
                  <label className="text-white/80 font-dm text-sm font-medium mb-2 block">Destination Bank</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={bankSearch}
                      onChange={(e) => { setBankSearch(e.target.value); setShowBankDropdown(true); setForm(p => ({...p, bank: ""})); }}
                      onFocus={() => setShowBankDropdown(true)}
                      className="input-field text-base"
                      placeholder="Search or select a bank..."
                      autoComplete="off"
                      required={!!form.bank}
                    />
                    {showBankDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0d2248] border border-white/20 rounded-xl overflow-hidden shadow-2xl z-50 max-h-52 overflow-y-auto">
                        {filteredBanks.length > 0 ? filteredBanks.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => handleBankSelect(b)}
                            className="w-full text-left px-4 py-3 font-dm text-sm text-white hover:bg-secondary/15 hover:text-secondary transition-colors border-b border-white/5 last:border-0"
                          >
                            {b}
                          </button>
                        )) : (
                          <div className="px-4 py-3 text-white/40 font-dm text-sm">No bank found</div>
                        )}
                      </div>
                    )}
                  </div>
                  {form.bank && (
                    <p className="text-secondary font-dm text-xs mt-1.5 ml-1">✓ {form.bank} selected</p>
                  )}
                </div>

                <div>
                  <label className="text-white/80 font-dm text-sm font-medium mb-2 block">Account Number</label>
                  <input
                    type="text"
                    value={form.accountNumber}
                    onChange={handleChange("accountNumber")}
                    className="input-field text-base"
                    placeholder="10-digit NUBAN number"
                    maxLength={10}
                    pattern="\d{10}"
                    required
                  />
                </div>

                <div>
                  <label className="text-white/80 font-dm text-sm font-medium mb-2 block">Amount (₦)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 font-syne font-bold text-base">₦</span>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={handleChange("amount")}
                      className="input-field pl-9 text-base"
                      placeholder="0.00"
                      min="100"
                      max={balance}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-white/80 font-dm text-sm font-medium mb-2 block">Narration <span className="text-white/35 font-normal">(optional)</span></label>
                  <input
                    type="text"
                    value={form.narration}
                    onChange={handleChange("narration")}
                    className="input-field text-base"
                    placeholder="What's this payment for?"
                    maxLength={50}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!form.bank}
                  className="btn-primary flex items-center justify-center gap-2 mt-2 py-4 text-base disabled:opacity-50"
                >
                  <FiSend size={15} /> Continue
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-5">
                <h3 className="font-syne font-semibold text-white text-base">Confirm Transfer</h3>
                <div className="flex flex-col gap-0 rounded-xl overflow-hidden border border-white/10">
                  {[
                    { label: "Destination Bank", val: form.bank },
                    { label: "Account Number", val: form.accountNumber },
                    { label: "Amount", val: formatNaira(parseFloat(form.amount)), highlight: true },
                    { label: "Fee", val: "₦0.00" },
                    { label: "Narration", val: form.narration || "Transfer" },
                  ].map((r, i) => (
                    <div key={i} className={`flex items-center justify-between px-5 py-3.5 ${i % 2 === 0 ? "bg-white/3" : "bg-white/5"}`}>
                      <span className="text-white/50 font-dm text-sm">{r.label}</span>
                      <span className={`font-dm text-sm font-semibold ${r.highlight ? "text-secondary" : "text-white"}`}>{r.val}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-2">
                  <button onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
                  <button onClick={handlePay} disabled={loading} className="btn-primary flex-1 disabled:opacity-60">
                    {loading ? "Processing..." : "Confirm & Pay"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Transfer;
