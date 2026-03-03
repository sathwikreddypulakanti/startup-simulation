import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function POST(req) {
  const { gameId, price, newEngineers, newSales, salaryPct } =
    await req.json()

  const { data: game } = await supabase
    .from("games")
    .select("*")
    .eq("id", gameId)
    .single()

  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 })
  }

  const INDUSTRY_SALARY = 30000

  const salaryCost = (salaryPct / 100) * INDUSTRY_SALARY

  const engineers = game.engineers + newEngineers
  const salesStaff = game.sales_staff + newSales

  // Quality grows slowly
  const quality = Math.min(game.quality + engineers * 0.2, 100)

  // Balanced demand model
  const baseDemand = quality * 2
  const priceImpact = price / 100000
  const demand = Math.max(baseDemand - priceImpact * 10, 0)

  const units = Math.floor(demand * salesStaff * 0.3)

  const revenue = units * price

  const payroll = salaryCost * (engineers + salesStaff)

  const netIncome = revenue - payroll

  const hiringCost = (newEngineers + newSales) * 5000

  const newCash = game.cash + netIncome - hiringCost

  const newQuarter =
    game.quarter === 4 ? 1 : game.quarter + 1

  const newYear =
    game.quarter === 4 ? game.year + 1 : game.year

  await supabase.from("games").update({
    cash: newCash,
    engineers,
    sales_staff: salesStaff,
    quality,
    quarter: newQuarter,
    year: newYear,
    cumulative_profit: game.cumulative_profit + netIncome
  }).eq("id", game.id)

  await supabase.from("game_history").insert({
    game_id: game.id,
    quarter: newQuarter,
    revenue,
    net_income: netIncome,
    cash: newCash,
    year: newYear
  })

  return NextResponse.json({
    id: game.id,
    cash: newCash,
    engineers,
    sales_staff: salesStaff,
    quality,
    quarter: newQuarter,
    year: newYear,
    cumulative_profit: game.cumulative_profit + netIncome,
    revenue,
    netIncome
  })
}