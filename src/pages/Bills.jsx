import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { usePaystack } from "../hooks/usePaystack";
import { BILL_TYPES, formatNaira, generateReference } from "../utils/helpers";
import { FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { Link } from "react-router-dom";

const Bills = () => {
  const { user, userData, debitBalance } = useAuth();
  const { initializePayment } = usePaystack();
  const [selectedType, setSelectedType] = useState(null);
  const [form, setForm] = useState({ provider: "", meterNumber: "", amount: "" });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const balance = userData?.balance ?? 0;

  const handleChange = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handlePay = (e) => {
    e.preventDefault();
    setError("");
    const amt = parseFloat(form.amount);
    if (amt > balance) {
      setError("Insufficient balance. Please deposit more funds.");
      return;
    }
    const reference = generateReference();
    setLoading(true);
    initializePayment({
      email: user?.email,
      amount: amt,
      metadata: [
        { display_name: "Bill Type", variable_name: "bill_type", value: selectedType.label },
        { display_name: "Provider", variable_name: "provider", value: form.provider },
        { display_name: "Meter/Account No.", variable_name: "meter", value: form.meterNumber },
      ],
      onSuccess: async (res) => {
        try {
          await debitBalance(
            amt,
            `${selectedType.label} – ${form.provider}`,
            selectedType.icon,
            res.reference || reference,
            { provider: form.provider, meterNumber: form.meterNumber }
          );
          setSuccess(true);
        } catch (err) {
          setError(err.message);
        }
        setLoading(false);
      },
      onClose: () => setLoading(false),
    });
  };

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-2xl">
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">Pay Bills</h1>
          <p className="text-white/40 font-dm text-sm mt-1">Electricity, cable TV, water, internet and more</p>
        </div>

        {success ? (
          <div className="card-glass p-10 flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-full bg-orange-400/15 border-2 border-orange-400/30 flex items-center justify-center">
              <FiCheckCircle size={36} className="text-orange-400" />
            </div>
            <div>
              <h2 className="font-syne font-bold text-white text-xl mb-2">Bill Paid Successfully!</h2>
              <p className="text-white/60 font-dm text-sm">
                <span className="text-orange-400 font-bold">{formatNaira(parseFloat(form.amount))}</span> paid to {form.provider}
              </p>
            </div>
            <div className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 flex justify-between">
              <span className="text-white/50 font-dm text-sm">Remaining Balance</span>
              <span className="text-white font-syne font-bold">{formatNaira(balance)}</span>
            </div>
            <button
              onClick={() => { setSuccess(false); setSelectedType(null); setForm({ provider: "", meterNumber: "", amount: "" }); setError(""); }}
              className="btn-primary w-full"
            >
              Pay Another Bill
            </button>
          </div>
        ) : (
          <>
            {/* Bill type selector */}
            {!selectedType && (
              <div>
                <h2 className="font-syne font-semibold text-white text-base mb-4">Select Bill Type</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BILL_TYPES.map((bt) => (
                    <button
                      key={bt.id}
                      onClick={() => setSelectedType(bt)}
                      className="card-glass p-6 flex flex-col items-center gap-4 hover:border-orange-400/40 hover:bg-orange-400/5 transition-all duration-200 group"
                    >
                      <span className="text-4xl group-hover:scale-110 transition-transform duration-200">{bt.icon}</span>
                      <span className="text-white font-dm text-sm font-semibold">{bt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bill form */}
            {selectedType && (
              <div className="card-glass p-6">
                <div className="flex items-center gap-3 pb-5 mb-5 border-b border-white/8">
                  <span className="text-3xl">{selectedType.icon}</span>
                  <div>
                    <h2 className="font-syne font-semibold text-white text-base">{selectedType.label}</h2>
                    <button onClick={() => setSelectedType(null)} className="text-secondary font-dm text-xs hover:underline">
                      ← Change bill type
                    </button>
                  </div>
                </div>

                {/* Balance */}
                <div className={`${balance === 0 ? "bg-red-500/8 border-red-500/20" : "bg-orange-400/8 border-orange-400/20"} border rounded-2xl px-5 py-4 mb-5 flex items-center justify-between`}>
                  <div>
                    <p className="text-white/50 font-dm text-xs uppercase tracking-wider mb-1">Available Balance</p>
                    <p className={`font-syne font-bold text-xl ${balance === 0 ? "text-red-400" : "text-orange-400"}`}>{formatNaira(balance)}</p>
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

                <form onSubmit={handlePay} className="flex flex-col gap-4">
                  <div>
                    <label className="text-white/80 font-dm text-sm font-medium mb-2 block">Provider</label>
                    <div className="flex flex-col gap-2">
                      {selectedType.providers.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, provider: p }))}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl border font-dm text-sm transition-all duration-200 ${
                            form.provider === p
                              ? "bg-orange-400/15 border-orange-400/40 text-orange-400 font-semibold"
                              : "bg-white/5 border-white/15 text-white hover:bg-white/10 hover:border-white/25"
                          }`}
                        >
                          {p}
                          {form.provider === p && <span className="text-orange-400">✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-white/80 font-dm text-sm font-medium mb-2 block">
                      {selectedType.id === "electricity" ? "Meter Number" : selectedType.id === "cable" ? "Smart Card / IUC Number" : "Account / Customer ID"}
                    </label>
                    <input
                      type="text"
                      value={form.meterNumber}
                      onChange={handleChange("meterNumber")}
                      className="input-field text-base"
                      placeholder="Enter your number"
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
                        placeholder="1000"
                        min="500"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !form.provider}
                    className="btn-primary mt-2 flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60"
                  >
                    {loading ? "Processing..." : `Pay ${form.amount ? formatNaira(parseFloat(form.amount)) : "Bill"} via Paystack`}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Bills;
