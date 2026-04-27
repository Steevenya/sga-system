import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

function HistorialCostos() {
  const history =
    JSON.parse(localStorage.getItem("history_costs")) || [];

  // ⭐ FAVORITOS
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem("favorites")) || [];
    if (favs.includes("historial-costos")) {
      setIsFavorite(true);
    }
  }, []);

  const toggleFavorite = () => {
    let favs = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favs.includes("historial-costos")) {
      favs = favs.filter(f => f !== "historial-costos");
      setIsFavorite(false);
    } else {
      favs.push("historial-costos");
      setIsFavorite(true);
    }

    localStorage.setItem("favorites", JSON.stringify(favs));
  };

  const exportExcel = (data) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Historial");
    XLSX.writeFile(wb, "historial.xlsx");
  };

  const exportPDF = (data) => {
    alert("PDF generado (simulación)");
  };

  return (
    <>
      {/* HEADER CON FAVORITO */}
      <div className="flex items-center gap-3 mb-4">
        <h1 className="text-2xl font-bold">
          Historial de Costos Enviados
        </h1>

        <button
          onClick={toggleFavorite}
          className={`text-xl ${
            isFavorite ? "text-yellow-400" : "text-gray-400"
          }`}
        >
          ★
        </button>
      </div>

      {history.length === 0 && (
        <p className="text-gray-500">No hay registros aún</p>
      )}

      {history.map((h, i) => (
        <div key={i} className="border p-4 mt-3 bg-white rounded shadow">
          <p><strong>Fecha:</strong> {new Date(h.date).toLocaleString()}</p>
          <p><strong>Usuario:</strong> Admin</p>
          <p><strong>Archivo:</strong> carga.xlsx</p>
          <p><strong>Registros:</strong> {h.data.length}</p>

          {/* BOTONES MEJORADOS */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => exportExcel(h.data)}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
            >
              Descargar Excel
            </button>

            <button
              onClick={() => exportPDF(h.data)}
              className="border border-red-600 text-red-600 hover:bg-red-50 px-3 py-1 rounded text-sm"
            >
              Descargar PDF
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

export default HistorialCostos;