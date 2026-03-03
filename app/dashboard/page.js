"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../../lib/supabase"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import { Line } from "react-chartjs-2"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function Dashboard() {
  const router = useRouter()

  const [game, setGame] = useState(null)
  const [profitHistory, setProfitHistory] = useState([])
  const [lastEvent, setLastEvent] = useState("")

  const [price, setPrice] = useState(100000)
  const [newEngineers, setNewEngineers] = useState(0)
  const [newSales, setNewSales] = useState(0)
  const [salaryPct, setSalaryPct] = useState(100)

  useEffect(() => {
    loadGame()
  }, [])

  const loadGame = async () => {
    const { data: sessionData } = await supabase.auth.getSession()

    if (!sessionData?.session) {
      router.push("/login")
      return
    }

    const user = sessionData.session.user

    const { data } = await supabase
      .from("games")
      .select("*")
      .eq("user_id", user.id)
      .limit(1)

    if (data && data.length > 0) {
      setGame(data[0])

      const { data: history } = await supabase
        .from("game_history")
        .select("net_income")
        .eq("game_id", data[0].id)
        .order("created_at")

      if (history) {
        setProfitHistory(history.map(h => h.net_income))
      }
    }
  }

  const startNewGame = async () => {
    const { data: sessionData } = await supabase.auth.getSession()
    const user = sessionData.session.user

    await supabase.from("game_history").delete().eq("game_id", game?.id)

    const { data } = await supabase
      .from("games")
      .insert({
        user_id: user.id,
        cash: 1000000,
        engineers: 4,
        sales_staff: 2,
        quality: 50,
        quarter: 1,
        year: 1,
        cumulative_profit: 0
      })
      .select()

    setGame(data[0])
    setProfitHistory([])
    setLastEvent("")
  }

  const advanceQuarter = async () => {
    const response = await fetch("/api/advance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId: game.id,
        price,
        newEngineers,
        newSales,
        salaryPct
      })
    })

    const result = await response.json()

    setGame(result)

    setLastEvent(
      `Revenue: $${result.revenue} | Profit: $${result.netIncome}`
    )

    setProfitHistory(prev => [...prev, result.netIncome])

    setNewEngineers(0)
    setNewSales(0)
  }

  if (!game) {
    return (
      <div style={{ padding: 40 }}>
        <button onClick={startNewGame}>Start New Game</button>
      </div>
    )
  }

  if (game.cash <= 0) {
    return (
      <div style={{ padding: 40 }}>
        <h1>Game Over 💀</h1>
        <button onClick={startNewGame}>Restart</button>
      </div>
    )
  }

  if (game.year >= 10 && game.cash > 0) {
    return (
      <div style={{ padding: 40 }}>
        <h1>You Win 🎉</h1>
        <p>Cumulative Profit: ${game.cumulative_profit}</p>
        <button onClick={startNewGame}>Play Again</button>
      </div>
    )
  }

  const lastFour = profitHistory.slice(-4)

  const chartData = {
    labels: lastFour.map((_, i) => `Q${i + 1}`),
    datasets: [
      {
        label: "Quarter Profit",
        data: lastFour,
        borderColor: "blue",
        backgroundColor: "rgba(0,0,255,0.2)"
      }
    ]
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Startup Dashboard</h1>

      <div style={{ background: "#f5f5f5", padding: 20, marginBottom: 20 }}>
        <p><b>Cash:</b> ${game.cash}</p>
        <p><b>Engineers:</b> {game.engineers}</p>
        <p><b>Sales Staff:</b> {game.sales_staff}</p>
        <p><b>Quality:</b> {game.quality.toFixed(1)}</p>
        <p><b>Quarter:</b> {game.quarter}</p>
        <p><b>Year:</b> {game.year}</p>
      </div>

      <h2>Quarterly Decisions</h2>

      <div>
        <label>Unit Price: </label>
        <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} />
      </div>

      <div>
        <label>New Engineers: </label>
        <input type="number" value={newEngineers} onChange={e => setNewEngineers(Number(e.target.value))} />
      </div>

      <div>
        <label>New Sales Staff: </label>
        <input type="number" value={newSales} onChange={e => setNewSales(Number(e.target.value))} />
      </div>

      <div>
        <label>Salary %: </label>
        <input type="number" value={salaryPct} onChange={e => setSalaryPct(Number(e.target.value))} />
      </div>

      <button onClick={advanceQuarter}>Advance Quarter</button>

      <div style={{ marginTop: 20 }}>
        <b>Last Event:</b> {lastEvent}
      </div>

      <div style={{ marginTop: 40 }}>
        <Line data={chartData} />
      </div>

      <h2 style={{ marginTop: 40 }}>Office</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(10, 40px)",
        gap: "8px"
      }}>
        {[...Array(30)].map((_, i) => {
          if (i < game.engineers) {
            return <div key={i} style={{ width: 40, height: 40, background: "blue" }} />
          }
          if (i < game.engineers + game.sales_staff) {
            return <div key={i} style={{ width: 40, height: 40, background: "green" }} />
          }
          return <div key={i} style={{ width: 40, height: 40, background: "#ddd" }} />
        })}
      </div>
    </div>
  )
}