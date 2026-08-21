"use client";

import { useEffect, useState } from "react";
import ProfitCard from "@/components/ProfitCard";
import TradesTable, { Trade } from "@/components/TradesTable";
import ProfitChart, { DailyData } from "@/components/ProfitChart";

type DashboardData = {
  trades: Trade[];
  resumo: DailyData[];
  status: {
    robo: string;
    ultimaAtualizacao: string;
    saldo: number;
    posicaoAberta: string;
    lucroFlutuante: number;
    lucroHoje: number;
    winRate: number;
    totalTrades: number;
  };
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/sheets");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 600000); // 10 minutes
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <p className="text-red-400">Erro ao carregar dados do dashboard.</p>
      </div>
    );
  }

  const { status, trades, resumo } = data;
  const isConnected = status.robo.toLowerCase().includes("ativo") || status.robo.toLowerCase() === "conectado";
  const isProfitToday = status.lucroHoje >= 0;
  const isProfitFloat = status.lucroFlutuante >= 0;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-yellow-400 tracking-tight">FILO TRADE <span className="text-white font-light">Dashboard</span></h1>
        <div className="flex items-center space-x-2 bg-gray-800 px-4 py-2 rounded-full border border-gray-700">
          <span className={`w-3 h-3 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`}></span>
          <span className="text-sm font-medium text-gray-300">{isConnected ? "Conectado" : "Desconectado"}</span>
        </div>
      </header>

      {/* Top Row Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <ProfitCard
          title="Lucro do Mês"
          value={`R$ ${status.lucroHoje.toFixed(2)}`}
          valueColor={isProfitToday ? "text-emerald-400" : "text-red-400"}
        />
        
        {/* Win Rate Card with custom circular indicator */}
        <div className="bg-gray-800 rounded-xl p-6 shadow-md border border-gray-700 flex flex-col justify-between">
          <h3 className="text-gray-400 text-sm font-medium">Win Rate</h3>
          <div className="flex items-center mt-2 space-x-4">
            <div className="relative w-14 h-14">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-700"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-400"
                  strokeDasharray={`${status.winRate}, 100`}
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
            <span className="text-3xl font-bold text-white">{status.winRate.toFixed(1)}%</span>
          </div>
        </div>

        <ProfitCard
          title="Total de Trades"
          value={status.totalTrades.toString()}
          valueColor="text-white"
        />
        <ProfitCard
          title="Status do Robô"
          value={status.robo}
          valueColor={isConnected ? "text-emerald-400" : "text-gray-400"}
        />
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <ProfitChart data={resumo} />
        </div>
        <div className="lg:col-span-1 h-[400px]">
          <TradesTable trades={trades} />
        </div>
      </div>

      {/* Bottom Section (Live Indicators) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <p className="text-xs text-gray-400 mb-1">Última Atualização</p>
          <p className="font-semibold text-gray-200">{status.ultimaAtualizacao}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <p className="text-xs text-gray-400 mb-1">Saldo</p>
          <p className="font-semibold text-gray-200">R$ {status.saldo.toFixed(2)}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <p className="text-xs text-gray-400 mb-1">Posição Aberta</p>
          <p className="font-semibold text-yellow-400">{status.posicaoAberta}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <p className="text-xs text-gray-400 mb-1">Lucro Flutuante</p>
          <p className={`font-semibold ${isProfitFloat ? "text-emerald-400" : "text-red-400"}`}>
            R$ {status.lucroFlutuante.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
