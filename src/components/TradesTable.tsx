export type Trade = {
  id: string | number;
  time: string;
  asset: string;
  direction: string;
  profit: number;
};

export default function TradesTable({ trades }: { trades: Trade[] }) {
  if (!trades || trades.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 shadow-md border border-gray-700 h-full flex items-center justify-center">
        <p className="text-gray-400">Nenhum trade realizado hoje.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-md border border-gray-700 overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-yellow-400 font-bold">Trades de Hoje</h3>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-gray-400 uppercase bg-gray-700/50">
            <tr>
              <th className="px-4 py-3">Hora</th>
              <th className="px-4 py-3">Ativo</th>
              <th className="px-4 py-3">Direção</th>
              <th className="px-4 py-3 text-right">Lucro (R$)</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade, index) => {
              const isProfit = trade.profit >= 0;
              return (
                <tr
                  key={trade.id || index}
                  className={`border-b border-gray-700 ${
                    index % 2 === 0 ? "bg-gray-800" : "bg-gray-800/50"
                  } hover:bg-gray-700 transition-colors`}
                >
                  <td className="px-4 py-3">{trade.time}</td>
                  <td className="px-4 py-3 font-medium">{trade.asset}</td>
                  <td className="px-4 py-3">{trade.direction}</td>
                  <td
                    className={`px-4 py-3 text-right font-bold ${
                      isProfit ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    R$ {trade.profit.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
