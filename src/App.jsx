import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import Login from "./login";

export default function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [businesses, setBusinesses] = useState(() => {
    const saved = localStorage.getItem("businesses");

    if (saved) {
      return JSON.parse(saved);
    }

    return [
      { name: "Mitumba Sales", transactions: [] },
      { name: "Uber Driving", transactions: [] },
      { name: "Laundry Services", transactions: [] },
      { name: "Online Jobs", transactions: [] }
    ];
  });


  useEffect(() => {
    localStorage.setItem("businesses", JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      // Verify token with backend
      fetch("http://localhost:5000/auth/me", {
        headers: {
          "Authorization": `Bearer ${savedToken}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setIsLoggedIn(true);
          setUser(data.user);
          setToken(savedToken);
        }
      })
      .catch(() => {
        localStorage.removeItem("token");
      });
    }
  }, []);


  function addBusiness() {
    const name = prompt("Enter business name");

    if (!name) return;

    setBusinesses([
      ...businesses,
      { name, transactions: [] }
    ]);
  }



  function deleteBusiness(index) {
    const updated = businesses.filter((_, i) => i !== index);
    setBusinesses(updated);
  }

  function addTransaction(index, type) {
    const amount = Number(prompt("Enter amount"));

    if (!amount || amount <= 0) return;

    const updated = businesses.map((business, i) => {
      if (i !== index) return business;
      return {
        ...business,
        transactions: [
          ...business.transactions,
          { type, amount }
        ]
      };
    });

    setBusinesses(updated);
  }

  function calculateBusiness(business) {

    let revenue = 0;
    let expenses = 0;

    business.transactions.forEach(t => {
      if (t.type === "income") revenue += t.amount;
      if (t.type === "expense") expenses += t.amount;
    });

    return {
      revenue,
      expenses,
      profit: revenue - expenses
    };
  }



  const totalRevenue = businesses.reduce((sum, b) => {
    return sum + calculateBusiness(b).revenue;
  }, 0);

  const totalExpenses = businesses.reduce((sum, b) => {
    return sum + calculateBusiness(b).expenses;
  }, 0);

  const totalProfit = totalRevenue - totalExpenses;



  const chartData = businesses.map(b => {
    const stats = calculateBusiness(b);

    return {
      name: b.name,
      profit: stats.profit
    };
  });



  const analytics = () => {

    const statsList = businesses.map(b => {
      const stats = calculateBusiness(b);

      return {
        name: b.name,
        revenue: stats.revenue,
        expenses: stats.expenses,
        profit: stats.profit
      };
    });

    const best = statsList.length > 0
      ? statsList.reduce((a,b)=> a.profit > b.profit ? a : b)
      : { name: "None", profit: 0 };
    const worst = statsList.length > 0
      ? statsList.reduce((a,b)=> a.profit < b.profit ? a : b)
      : { name: "None", profit: 0 };

    const totalRevenue = statsList.reduce((sum,b)=>sum+b.revenue,0);
    const totalExpenses = statsList.reduce((sum,b)=>sum+b.expenses,0);

    const expenseRatio = totalRevenue > 0 
      ? ((totalExpenses / totalRevenue) * 100).toFixed(1)
      : 0;

    return { best, worst, totalRevenue, totalExpenses, expenseRatio };
  };



  const insight = analytics();



  const login = (userData, authToken) => {
    setIsLoggedIn(true);
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };



  return (
    <div style={{
      display: "flex",
      fontFamily: "Inter, Arial",
      background: "#f8fafc",
      minHeight: "100vh"
    }}>
      {!isLoggedIn ? (
        <Login onLogin={login} />
      ) : (
        <>
          {/* SIDEBAR */}
          <div style={{
            width: "240px",
            background: "#0f172a",
            color: "white",
            padding: "30px 20px"
          }}>
            <h2 style={{marginBottom:"40px"}}>Dashboard</h2>

            <p style={{marginBottom:"20px", opacity:0.8}}>Overview</p>
            <p style={{marginBottom:"20px", opacity:0.8}}>Businesses</p>
            <p style={{marginBottom:"20px", opacity:0.8}}>Reports</p>
            <p style={{marginBottom:"20px", opacity:0.8}}>Settings</p>

            <button
              onClick={logout}
              style={{
                marginTop: "40px",
                padding: "10px 18px",
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                width: "100%"
              }}
            >
              Logout
            </button>
          </div>


          {/* MAIN */}
          <div style={{flex:1, padding:"40px"}}>

            {/* HEADER */}
            <div style={{
              display:"flex",
              justifyContent:"space-between",
              alignItems:"center",
              marginBottom:"30px"
            }}>
              <h1 style={{fontSize:"28px"}}>Business Overview</h1>

              <button
                onClick={addBusiness}
                style={{
                  padding:"10px 18px",
                  background:"#2563eb",
                  color:"white",
                  border:"none",
                  borderRadius:"8px",
                  cursor:"pointer",
                  fontWeight:"bold"
                }}
              >
                + Add Business
              </button>
            </div>


            {/* SUMMARY CARDS */}
            <div style={{
              display:"flex",
              gap:"20px",
              marginBottom:"40px"
            }}>

              {[
                {title:"Revenue", value: totalRevenue},
                {title:"Expenses", value: totalExpenses},
                {title:"Profit", value: totalProfit}
              ].map((card,i)=>(
                <div key={i} style={{
                  flex:1,
                  background:"white",
                  padding:"25px",
                  borderRadius:"14px",
                  boxShadow:"0 10px 20px rgba(0,0,0,0.05)"
                }}>
                  <h4 style={{color:"#64748b"}}>Total {card.title}</h4>
                  <h2 style={{marginTop:"10px"}}>
                    KES {card.value}
                  </h2>
                </div>
              ))}

            </div>


            {/* PROFIT CHART */}
            <div style={{
              background:"white",
              padding:"20px",
              borderRadius:"14px",
              marginBottom:"40px",
              boxShadow:"0 10px 20px rgba(0,0,0,0.05)"
            }}>
              <h3 style={{marginBottom:"20px"}}>Profit Overview</h3>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>


            {/* BUSINESS INSIGHTS */}
            <div style={{
              background:"white",
              padding:"20px",
              borderRadius:"14px",
              marginBottom:"40px",
              boxShadow:"0 10px 20px rgba(0,0,0,0.05)"
            }}>

              <h3 style={{marginBottom:"15px"}}>Business Insights</h3>

              <p>🏆 Best Business: <b>{insight.best.name}</b></p>

              <p>⚠️ Needs Attention: <b>{insight.worst.name}</b></p>

              <p>💸 Expense Ratio: <b>{insight.expenseRatio}%</b></p>

              <p style={{marginTop:"15px", fontWeight:"bold"}}>
                {insight.expenseRatio > 70
                  ? "⚠️ Your expenses are too high. Reduce costs."
                  : "✅ Your spending is under control."
                }
              </p>

            </div>


            {/* BUSINESSES GRID */}
            <div style={{
              display:"grid",
              gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))",
              gap:"20px"
            }}>

              {businesses.map((b,index)=>{

                const stats = calculateBusiness(b)

                return (
                  <div key={index} style={{
                    background:"white",
                    padding:"20px",
                    borderRadius:"14px",
                    boxShadow:"0 10px 20px rgba(0,0,0,0.05)"
                  }}>

                    <h3 style={{marginBottom:"10px"}}>{b.name}</h3>

                    <p style={{color:"#16a34a"}}>
                      Revenue: KES {stats.revenue}
                    </p>

                    <p style={{color:"#dc2626"}}>
                      Expenses: KES {stats.expenses}
                    </p>

                    <p style={{fontWeight:"bold"}}>
                      Profit: KES {stats.profit}
                    </p>


                    {/* PROFIT BAR */}
                    <div style={{
                      height:"8px",
                      background:"#e5e7eb",
                      borderRadius:"5px",
                      marginTop:"10px",
                      overflow:"hidden"
                    }}>
                      <div style={{
                        width: `${Math.max(stats.profit,0)/100}%`,
                        background:"#22c55e",
                        height:"100%"
                      }}></div>
                    </div>


                    {/* TRANSACTIONS */}
                    <div style={{marginTop:"15px"}}>
                      <h4>Transactions</h4>

                      {b.transactions.length === 0 && (
                        <p style={{color:"#94a3b8"}}>No transactions</p>
                      )}

                      {b.transactions.map((t,i)=>(
                        <div key={i} style={{
                          display:"flex",
                          justifyContent:"space-between",
                          fontSize:"14px",
                          marginTop:"5px"
                        }}>
                          <span>{t.type}</span>
                          <span>KES {t.amount}</span>
                        </div>
                      ))}
                    </div>


                    {/* BUTTONS */}
                    <div style={{marginTop:"15px"}}>

                      <button
                        onClick={()=>addTransaction(index,"income")}
                        style={{
                          padding:"8px 12px",
                          marginRight:"5px",
                          border:"none",
                          borderRadius:"6px",
                          background:"#22c55e",
                          color:"white",
                          cursor:"pointer"
                        }}
                      >
                        + Income
                      </button>

                      <button
                        onClick={()=>addTransaction(index,"expense")}
                        style={{
                          padding:"8px 12px",
                          border:"none",
                          borderRadius:"6px",
                          background:"#ef4444",
                          color:"white",
                          cursor:"pointer"
                        }}
                      >
                        - Expense
                      </button>

                      <button
                        onClick={()=>deleteBusiness(index)}
                        style={{
                          marginLeft:"5px",
                          padding:"8px 12px",
                          border:"none",
                          borderRadius:"6px",
                          background:"#64748b",
                          color:"white",
                          cursor:"pointer"
                        }}
                      >
                        Delete
                      </button>

                    </div>

                  </div>
                )
              })}

            </div>

          </div>
        </>
      )}
    </div>
  );
}
