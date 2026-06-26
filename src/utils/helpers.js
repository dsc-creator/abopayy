export const formatNaira = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);

export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatTime = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const generateReference = () =>
  "NB-" + Date.now() + "-" + Math.floor(Math.random() * 10000);

export const BANKS = [
  "Access Bank",
  "Zenith Bank",
  "GTBank",
  "First Bank",
  "UBA",
  "Fidelity Bank",
  "Union Bank",
  "Sterling Bank",
  "Polaris Bank",
  "Kuda Bank",
  "OPay",
  "Moniepoint",
  "PalmPay",
  "Wema Bank",
  "Stanbic IBTC",
];

export const BILL_TYPES = [
  { id: "electricity", label: "Electricity", icon: "⚡", providers: ["EKEDC", "IKEDC", "AEDC", "PHEDC", "BEDC", "EEDC"] },
  { id: "water", label: "Water Bill", icon: "💧", providers: ["Lagos Water Corp", "FCT Water Board", "Rivers RUWASA"] },
  { id: "cable", label: "Cable TV", icon: "📺", providers: ["DSTV", "GOtv", "StarTimes"] },
  { id: "internet", label: "Internet", icon: "🌐", providers: ["Spectranet", "Smile", "ipNX", "MTN Broadband", "Airtel Broadband"] },
];

export const RECHARGE_NETWORKS = [
  { id: "mtn", label: "MTN", color: "#FFCC00", bg: "#1a1a00" },
  { id: "airtel", label: "Airtel", color: "#FF0000", bg: "#1a0000" },
  { id: "glo", label: "Glo", color: "#00AA00", bg: "#001a00" },
  { id: "9mobile", label: "9mobile", color: "#00AA88", bg: "#001a14" },
];

export const RECHARGE_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

export const SAVINGS_PLANS = [
  {
    id: "flexi",
    name: "Flexi Save",
    rate: "8%",
    duration: "Anytime",
    min: 1000,
    description: "Save anytime, withdraw anytime. Low rate but maximum flexibility.",
  },
  {
    id: "target",
    name: "Target Save",
    rate: "12%",
    duration: "3-12 months",
    min: 5000,
    description: "Set a savings goal and watch your money grow with higher interest.",
  },
  {
    id: "fixed",
    name: "Fixed Lock",
    rate: "18%",
    duration: "12 months",
    min: 50000,
    description: "Lock funds for 12 months and earn our highest interest rate.",
  },
];
