import { google } from "googleapis";
import { NextResponse } from "next/server";

export const revalidate = 10; // Cache for 10 seconds

export async function GET() {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

    let tradesResponse = null;
    let resumoResponse = null;
    let statusResponse = null;

    if (spreadsheetId && process.env.GOOGLE_PRIVATE_KEY) {
      try {
        [tradesResponse, resumoResponse, statusResponse] = await Promise.all([
          sheets.spreadsheets.values.get({ spreadsheetId, range: "Trades!A2:J500" }),
          sheets.spreadsheets.values.get({ spreadsheetId, range: "Resumo!A2:C300" }),
          sheets.spreadsheets.values.get({ spreadsheetId, range: "Status!A1:B10" })
        ]);
      } catch (err: any) {
        console.warn("Sheets fetch error.", err.message);
      }
    }

    // Parse Trades
    let trades: any[] = [];
    if (tradesResponse?.data?.values) {
      trades = tradesResponse.data.values.map((row: any, i: number) => {
        const profit = parseFloat(row[7] || row[9] || "0"); // Index 7 is Lucro R$
        return {
          id: i,
          time: row[0] || "",
          asset: row[1] || "", // COMPRA/VENDA
          direction: row[1] || "",
          profit: isNaN(profit) ? 0 : profit,
        };
      });
    }

    // Parse Resumo
    let resumo: any[] = [];
    if (resumoResponse?.data?.values) {
      resumo = resumoResponse.data.values.map((row: any) => {
        const p = parseFloat(row[1] || "0");
        return {
          date: row[0] || "",
          profit: isNaN(p) ? 0 : p,
        };
      });
    }

    // Parse Status mapping exact rows from Python script
    // 0: Última Atualização, 1: Posição Aberta, 2: Lucro Flutuante, 3: Lucro do Dia, 4: Robô, 5: Saldo
    let status = {
      robo: "Desconectado",
      ultimaAtualizacao: new Date().toLocaleTimeString('pt-BR'),
      saldo: 0,
      posicaoAberta: "Nenhuma",
      lucroFlutuante: 0,
    };

    if (statusResponse?.data?.values) {
      const rows = statusResponse.data.values;
      const getVal = (i: number) => (rows[i] && rows[i][1]) ? rows[i][1] : "";
      
      const floatProfit = parseFloat(getVal(2));
      const balance = parseFloat(getVal(5));
      
      status = {
        ultimaAtualizacao: getVal(0) || status.ultimaAtualizacao,
        posicaoAberta: getVal(1) || status.posicaoAberta,
        lucroFlutuante: isNaN(floatProfit) ? 0 : floatProfit,
        robo: getVal(4) || status.robo,
        saldo: isNaN(balance) ? 0 : balance,
      };
    }

    const totalTrades = trades.length;
    const wins = trades.filter((t) => t.profit > 0).length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    const lucroHoje = trades.reduce((acc, t) => acc + t.profit, 0);

    return NextResponse.json({
      trades: trades.reverse().slice(0, 50), // Last 50 trades
      resumo,
      status: {
        ...status,
        lucroHoje,
        winRate,
        totalTrades
      }
    });

  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
