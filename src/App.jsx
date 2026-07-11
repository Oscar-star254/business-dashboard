import { useState, useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import Login from "./login";
import "./App.css";

const palette = ["#2563eb", "#22c55e", "#f97316", "#8b5cf6", "#ec4899", "#0ea5e9"];

const sampleBusinesses = [
  {
    id: "biz-1",
    name: "Mitumba Sales",
    transactions: [
      { type: "income", amount: 18000, category: "Sales", supplier: "Local Market", date: "2026-07-01" },
      { type: "expense", amount: 15000, category: "Rent", supplier: "Landlord", date: "2026-07-02" },
      { type: "expense", amount: 45000, category: "Stock", supplier: "Wholesale Co", date: "2026-07-05" },
      { type: "expense", amount: 7200, category: "Electricity", supplier: "Energy Co", date: "2026-07-09" }
    ],
    notes: [
      { id: "note-1", text: "Supplier delayed delivery.", date: "2026-07-10" },
      { id: "note-2", text: "Need to order flour tomorrow.", date: "2026-07-11" }
    ],
    receipts: [
      { id: "receipt-1", name: "Electricity_Bill_July.pdf", date: "2026-07-09", category: "Electricity" }
    ]
  },
  {
    id: "biz-2",
    name: "Uber Driving",
    transactions: [
      { type: "income", amount: 18000, category: "Ride Fees", supplier: "App Service", date: "2026-07-01" },
      { type: "income", amount: 25000, category: "Ride Fees", supplier: "App Service", date: "2026-07-02" },
      { type: "expense", amount: 8500, category: "Transport", supplier: "Fuel Station", date: "2026-07-04" }
    ],
    notes: [{ id: "note-3", text: "Car serviced for peak hours.", date: "2026-07-08" }],
    receipts: []
  },
  {
    id: "biz-3",
    name: "Laundry Services",
    transactions: [
      { type: "income", amount: 18000, category: "Service", supplier: "Doorstep", date: "2026-07-03" },
      { type: "expense", amount: 60000, category: "Salary", supplier: "Staff", date: "2026-07-06" },
      { type: "income", amount: 20000, category: "Service", supplier: "Retail", date: "2026-07-07" }
    ],
    notes: [{ id: "note-4", text: "Electrical machine service scheduled Friday.", date: "2026-07-10" }],
    receipts: []
  },
  {
    id: "biz-4",
    name: "Online Jobs",
    transactions: [
      { type: "income", amount: 26000, category: "Consulting", supplier: "Client A", date: "2026-07-01" },
      { type: "income", amount: 21000, category: "Consulting", supplier: "Client B", date: "2026-07-04" },
      { type: "expense", amount: 12000, category: "Stock", supplier: "Vendor", date: "2026-07-06" }
    ],
    notes: [{ id: "note-5", text: "Pitch proposal due Monday.", date: "2026-07-11" }],
    receipts: []
  }
];

const timelineEvents = [
  { label: "Today", title: "Added Stock", detail: "New stock order logged for Mitumba Sales." },
  { label: "Yesterday", title: "Revenue Recorded", detail: "Uber Driving had a busy evening shift." },
  { label: "Monday", title: "Paid Rent", detail: "Rent settled for the sales stall." },
  { label: "Sunday", title: "Bought Equipment", detail: "Laundry supplies restocked." }
];

const categoryBudgets = {
  Rent: 15000,
  Stock: 45000,
  Transport: 10000,
  Salary: 60000,
  Electricity: 7200,
  Marketing: 12000,
  Other: 8000
};

function formatAmount(value) {
  return value.toLocaleString("en-US");
}

function getDayName(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", { weekday: "long" });
}

function normalizeBusiness(business) {
  return {
    id: business.id || `biz-${Date.now()}`,
    name: business.name || "Untitled Business",
    transactions: Array.isArray(business.transactions) ? business.transactions : [],
    notes: Array.isArray(business.notes) ? business.notes : [],
    receipts: Array.isArray(business.receipts) ? business.receipts : []
  };
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [newNote, setNewNote] = useState("");

  const [businesses, setBusinesses] = useState(() => {
    const saved = localStorage.getItem("businesses");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.map(normalizeBusiness);
        }
      } catch (error) {
        console.warn("business load error", error);
      }
    }
    return sampleBusinesses.map(normalizeBusiness);
  });

  useEffect(() => {
    localStorage.setItem("businesses", JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      fetch("http://localhost:5000/auth/me", {
        headers: { Authorization: `Bearer ${savedToken}` }
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) {
            setIsLoggedIn(true);
            setUser(data.user);
            setToken(savedToken);
          }
        })
        .catch(() => localStorage.removeItem("token"));
    }
  }, []);

  useEffect(() => {
    if (!selectedBusinessId && businesses.length) {
      setSelectedBusinessId(businesses[0].id);
    }
  }, [businesses, selectedBusinessId]);

  const filteredBusinesses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter((business) => {
      const combined = [
        business.name,
        business.notes.map((note) => note.text).join(" "),
        business.receipts.map((receipt) => receipt.name).join(" "),
        business.transactions.map((tx) => `${tx.category} ${tx.supplier} ${tx.date} ${tx.type}`).join(" ")
      ].join(" ").toLowerCase();
      return combined.includes(q);
    });
  }, [businesses, searchTerm]);

  const selectedBusiness = useMemo(() => {
    return (
      filteredBusinesses.find((biz) => biz.id === selectedBusinessId) ||
      filteredBusinesses[0] ||
      businesses[0]
    );
  }, [filteredBusinesses, selectedBusinessId, businesses]);

  const calculateBusiness = (business) => {
    const revenue = business.transactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = business.transactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + tx.amount, 0);
    return { revenue, expenses, profit: revenue - expenses };
  };

  const analytics = useMemo(() => {
    const stats = businesses.map((business) => ({
      name: business.name,
      ...calculateBusiness(business)
    }));
    const totalRevenue = stats.reduce((sum, item) => sum + item.revenue, 0);
    const totalExpenses = stats.reduce((sum, item) => sum + item.expenses, 0);
    const totalProfit = totalRevenue - totalExpenses;
    const best = stats.reduce((a, b) => (a.profit > b.profit ? a : b), stats[0] || { name: "None", profit: 0 });
    const worst = stats.reduce((a, b) => (a.profit < b.profit ? a : b), stats[0] || { name: "None", profit: 0 });
    const expenseRatio = totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(1) : "0.0";
    return { stats, totalRevenue, totalExpenses, totalProfit, best, worst, expenseRatio };
  }, [businesses]);

  const expenseCategoryData = useMemo(() => {
    const totals = {};
    businesses.forEach((business) => {
      business.transactions
        .filter((tx) => tx.type === "expense")
        .forEach((tx) => {
          totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
        });
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [businesses]);

  const dailyRevenueData = useMemo(() => {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => ({ day, amount: 0 }));
    businesses.forEach((business) => {
      business.transactions
        .filter((tx) => tx.type === "income")
        .forEach((tx) => {
          const dayName = getDayName(tx.date);
          const item = days.find((entry) => entry.day === dayName);
          if (item) item.amount += tx.amount;
        });
    });
    return days;
  }, [businesses]);

  const revenueGoal = 500000;
  const goalProgress = Math.min(100, Math.round((analytics.totalRevenue / revenueGoal) * 100));
  const profitMargin = analytics.totalRevenue > 0 ? ((analytics.totalProfit / analytics.totalRevenue) * 100).toFixed(1) : "0.0";
  const revenueGrowth = 18;

  const insightMessages = [
    `Expenses ${analytics.totalExpenses > 390000 ? "increased" : "decreased"} by ${Math.abs(((analytics.totalExpenses - 390000) / 390000) * 100).toFixed(0)}% this month.`,
    `${analytics.best.name} generated ${analytics.totalProfit > 0 ? ((analytics.best.profit / analytics.totalProfit) * 100).toFixed(0) : 0}% of your total profit.`,
    analytics.totalExpenses > 390000 ? "Your stock costs are rising faster than revenue." : "Stock costs are holding steady.",
    analytics.totalRevenue >= revenueGoal ? "You have reached your monthly revenue goal." : "You are likely to exceed your monthly revenue goal."
  ];

  const alerts = expenseCategoryData
    .map((item) => {
      const budget = categoryBudgets[item.name] || categoryBudgets.Other;
      if (item.value > budget) {
        return `⚠️ ${item.name} expenses exceeded your budget by KSh ${formatAmount(item.value - budget)}.`;
      }
      return null;
    })
    .filter(Boolean);

  const selectedDateSummary = useMemo(() => {
    const transactions = businesses.flatMap((business) =>
      business.transactions.filter((tx) => tx.date === selectedDate)
    );
    return {
      revenue: transactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0),
      expenses: transactions.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0),
      activities: transactions
    };
  }, [businesses, selectedDate]);

  const calendarDays = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const activityCount = businesses.flatMap((business) => business.transactions.filter((tx) => tx.date === dateKey)).length;
      return { day, dateKey, activityCount };
    });
  }, [businesses]);

  const addBusiness = () => {
    const name = prompt("Enter business name");
    if (!name) return;
    setBusinesses([...businesses, normalizeBusiness({ id: `biz-${Date.now()}`, name, transactions: [], notes: [], receipts: [] })]);
  };

  const deleteBusiness = (businessId) => {
    setBusinesses(businesses.filter((biz) => biz.id !== businessId));
    if (selectedBusinessId === businessId) {
      setSelectedBusinessId(businesses[0]?.id || "");
    }
  };

  const addTransaction = (businessId, type) => {
    const amount = Number(prompt("Enter amount"));
    if (!amount || amount <= 0) return;
    const category = prompt("Category", type === "income" ? "Sales" : "Stock") || "Other";
    const supplier = prompt("Supplier", "Supplier") || "Unknown";
    const date = prompt("Date (YYYY-MM-DD)", new Date().toISOString().slice(0, 10)) || new Date().toISOString().slice(0, 10);
    setBusinesses(
      businesses.map((business) =>
        business.id === businessId
          ? {
              ...business,
              transactions: [...business.transactions, { type, amount, category, supplier, date }]
            }
          : business
      )
    );
  };

  const addNote = () => {
    if (!newNote.trim() || !selectedBusiness) return;
    const note = { id: `note-${Date.now()}`, text: newNote.trim(), date: new Date().toISOString().slice(0, 10) };
    setBusinesses(
      businesses.map((business) =>
        business.id === selectedBusiness.id
          ? { ...business, notes: [note, ...business.notes] }
          : business
      )
    );
    setNewNote("");
  };

  const handleReceiptUpload = (event) => {
    if (!selectedBusiness) return;
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const receipts = files.map((file) => ({ id: `receipt-${Date.now()}-${file.name}`, name: file.name, date: new Date().toISOString().slice(0, 10), category: "Receipt" }));
    setBusinesses(
      businesses.map((business) =>
        business.id === selectedBusiness.id
          ? { ...business, receipts: [...receipts, ...business.receipts] }
          : business
      )
    );
    event.target.value = "";
  };

  const businessCards = filteredBusinesses.map((business) => {
    const stats = calculateBusiness(business);
    return (
      <article key={business.id} className={`business-card ${business.id === selectedBusiness?.id ? "selected" : ""}`} onClick={() => setSelectedBusinessId(business.id)}>
        <div className="business-card-header">
          <h4>{business.name}</h4>
          <span>{business.transactions.length} items</span>
        </div>
        <div className="business-card-row">
          <span>Revenue</span>
          <strong>KSh {formatAmount(stats.revenue)}</strong>
        </div>
        <div className="business-card-row">
          <span>Expenses</span>
          <strong>KSh {formatAmount(stats.expenses)}</strong>
        </div>
        <div className="business-card-row">
          <span>Profit</span>
          <strong>KSh {formatAmount(stats.profit)}</strong>
        </div>
        <div className="business-card-actions">
          <button className="button tiny" onClick={(event) => { event.stopPropagation(); addTransaction(business.id, "income"); }}>
            + Income
          </button>
          <button className="button tiny" onClick={(event) => { event.stopPropagation(); addTransaction(business.id, "expense"); }}>
            - Expense
          </button>
          <button className="button outline tiny" onClick={(event) => { event.stopPropagation(); deleteBusiness(business.id); }}>
            Delete
          </button>
        </div>
      </article>
    );
  });

  const selectedNoteList = selectedBusiness?.notes?.map((note) => (
    <div key={note.id} className="note-card">
      <span>{note.date}</span>
      <p>{note.text}</p>
    </div>
  ));

  const selectedReceiptList = selectedBusiness?.receipts?.map((receipt) => (
    <div key={receipt.id} className="receipt-card">
      <span>{receipt.name}</span>
      <strong>{receipt.date}</strong>
    </div>
  ));

  return (
    <div className="dashboard-app">
      {!isLoggedIn ? (
        <Login onLogin={login} />
      ) : (
        <>
          <aside className="sidebar">
            <div className="brand-panel">
              <span className="badge">Live</span>
              <h2>Business Studio</h2>
              <p>Fast visibility into revenue, spend, goals and growth.</p>
            </div>
            <nav className="sidebar-nav">
              <button className="nav-button active">Overview</button>
              <button className="nav-button">Businesses</button>
              <button className="nav-button">Reports</button>
              <button className="nav-button">Calendar</button>
            </nav>
            <button className="button logout-button" onClick={logout}>Logout</button>
          </aside>

          <main className="main-panel">
            <header className="page-header">
              <div>
                <p className="eyebrow">Welcome back, {user?.email?.split("@")[0] || "Owner"}</p>
                <h1>Manage your money with clarity.</h1>
              </div>
              <div className="header-actions">
                <input
                  className="search-bar"
                  placeholder="Search business, expense, revenue, date, supplier"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="button primary" onClick={addBusiness}>+ New business</button>
              </div>
            </header>

            <section className="kpi-grid">
              <div className="kpi-card"><span>Revenue</span><strong>KSh {formatAmount(analytics.totalRevenue)}</strong></div>
              <div className="kpi-card"><span>Expenses</span><strong>KSh {formatAmount(analytics.totalExpenses)}</strong></div>
              <div className="kpi-card"><span>Profit</span><strong>KSh {formatAmount(analytics.totalProfit)}</strong></div>
              <div className="kpi-card"><span>Businesses</span><strong>{businesses.length}</strong></div>
              <div className="kpi-card"><span>Profit margin</span><strong>{profitMargin}%</strong></div>
              <div className="kpi-card"><span>Growth</span><strong>+{revenueGrowth}%</strong></div>
            </section>

            <section className="panel-grid">
              <article className="panel goal-panel">
                <div className="panel-header"><h3>Monthly goal</h3><span className="badge soft">Goal</span></div>
                <div className="goal-amount">KSh {formatAmount(revenueGoal)}</div>
                <div className="goal-track"><div className="goal-fill" style={{ width: `${goalProgress}%` }} /></div>
                <div className="goal-footer"><span>{goalProgress}%</span><span>KSh {formatAmount(Math.max(revenueGoal - analytics.totalRevenue, 0))} left</span></div>
              </article>
              <article className="panel insights-panel">
                <div className="panel-header"><h3>Smart insights</h3></div>
                <ul className="insight-list">{insightMessages.map((message) => <li key={message}>{message}</li>)}</ul>
              </article>
            </section>

            <section className="panel-grid">
              <article className="panel chart-panel">
                <div className="panel-header"><h3>Expense categories</h3></div>
                <ResponsiveContainer width="100%" height={280}><PieChart><Pie data={expenseCategoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={56} paddingAngle={4}>{expenseCategoryData.map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />)}</Pie><Tooltip formatter={(value) => [`KSh ${formatAmount(value)}`, "Expense"]} /><Legend verticalAlign="bottom" height={36} /></PieChart></ResponsiveContainer>
              </article>
              <article className="panel chart-panel">
                <div className="panel-header"><h3>Daily revenue tracker</h3></div>
                <ResponsiveContainer width="100%" height={280}><BarChart data={dailyRevenueData} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}><XAxis dataKey="day" tick={{ fontSize: 12 }} /><YAxis tickFormatter={(value) => `KSh ${value / 1000}k`} /><Tooltip formatter={(value) => [`KSh ${formatAmount(value)}`, "Revenue"]} /><Bar dataKey="amount" fill="#2563eb" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer>
              </article>
            </section>

            <section className="panel-grid columns-3">
              <article className="panel timeline-panel"><div className="panel-header"><h3>Business timeline</h3></div><div className="timeline-list">{timelineEvents.map((event) => (<div key={event.label} className="timeline-item"><span>{event.label}</span><strong>{event.title}</strong><p>{event.detail}</p></div>))}</div></article>
              <article className="panel forecast-panel"><div className="panel-header"><h3>Financial forecast</h3></div><div className="forecast-grid"><div><span>Expected revenue</span><strong>KSh {formatAmount(Math.round((analytics.totalRevenue / Math.max(new Date().getDate(), 1)) * new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()))}</strong></div><div><span>Expected profit</span><strong>KSh {formatAmount(Math.round((analytics.totalProfit / Math.max(new Date().getDate(), 1)) * new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()))}</strong></div></div><p className="panel-note">Forecast uses current monthly velocity to estimate the finish line.</p></article>
              <article className="panel alerts-panel"><div className="panel-header"><h3>Expense alerts</h3></div>{alerts.length ? alerts.map((message) => <div key={message} className="alert-card">{message}</div>) : <p className="panel-note">No expense alerts right now.</p>}</article>
            </section>

            <section className="panel-grid columns-2">
              <article className="panel calendar-panel"><div className="panel-header"><h3>Interactive calendar</h3></div><div className="calendar-grid">{calendarDays.map((day) => (<button type="button" key={day.dateKey} className={`calendar-day ${selectedDate === day.dateKey ? "active" : ""}`} onClick={() => setSelectedDate(day.dateKey)}><span>{day.day}</span>{day.activityCount > 0 && <span className="calendar-dot" />}</button>))}</div><div className="selected-date-panel"><h4>{selectedDate}</h4><p>Revenue: KSh {formatAmount(selectedDateSummary.revenue)}</p><p>Expenses: KSh {formatAmount(selectedDateSummary.expenses)}</p><div className="activity-list">{selectedDateSummary.activities.slice(0, 3).map((tx, index) => (<div key={`${tx.supplier}-${index}`} className="activity-row"><span>{tx.category}</span><strong>KSh {formatAmount(tx.amount)}</strong></div>))}{!selectedDateSummary.activities.length && <p className="panel-note">No records for this date.</p>}</div></div></article>
              <article className="panel notes-panel"><div className="panel-header"><h3>Today's notes</h3></div><p className="panel-subtitle">{selectedBusiness?.name || "Select a business"}</p><textarea className="notes-input" placeholder="Supplier delayed delivery..." value={newNote} onChange={(e) => setNewNote(e.target.value)} /><div className="notes-actions"><button className="button secondary" onClick={addNote}>Add note</button><label className="file-label">Upload receipts<input type="file" multiple onChange={handleReceiptUpload} /></label></div><div className="notes-list">{selectedNoteList?.length ? selectedNoteList : <p className="panel-note">No notes yet.</p>}</div><div className="receipt-list"><h4>Receipts</h4>{selectedReceiptList?.length ? selectedReceiptList : <p className="panel-note">No receipts yet.</p>}</div></article>
            </section>

            <section className="business-list-section"><div className="section-header"><h3>Businesses</h3><span>{filteredBusinesses.length} results</span></div><div className="business-grid">{businessCards}</div></section>
          </main>
        </>
      )}
    </div>
  );
}
