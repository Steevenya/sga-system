import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

function EnviarCostos() {
  const [item, setItem] = useState("");
  const [cost, setCost] = useState("");
  const [errors, setErrors] = useState({});
  const [records, setRecords] = useState([]);
  const [invalidRows, setInvalidRows] = useState([]);
  const [status, setStatus] = useState("nuevo");
  const [showModal, setShowModal] = useState(false);

  // ⭐ FAVORITOS
  const [isFavorite, setIsFavorite] = useState(false);

  const USER = "Admin";

  // 🔥 cargar favoritos
  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem("favorites")) || [];
    if (favs.includes("enviar-costos")) {
      setIsFavorite(true);
    }
  }, []);

  const toggleFavorite = () => {
    let favs = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favs.includes("enviar-costos")) {
      favs = favs.filter(f => f !== "enviar-costos");
      setIsFavorite(false);
    } else {
      favs.push("enviar-costos");
      setIsFavorite(true);
    }

    localStorage.setItem("favorites", JSON.stringify(favs));
  };

  useEffect(() => {
    const saved = localStorage.getItem("draft_costs");
    if (saved) {
      setRecords(JSON.parse(saved));
      setStatus("borrador");
    }
  }, []);

  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem("draft_costs", JSON.stringify(records));
    }
  }, [records]);

  const validateItem = (value) => {
    let clean = value.trim();
    if (clean.includes(" ")) return "No debe tener espacios";
    if (!/^\d+$/.test(clean)) return "Debe ser numérico";
    if (clean.length !== 9) return "Debe tener 9 dígitos";
    return "";
  };

  const validateCost = (value) => {
    if (!/^\d+(\.\d+)?$/.test(value)) return "Costo inválido";
    return "";
  };

  const handleSubmit = () => {
    let newErrors = {};

    const itemError = validateItem(item);
    const costError = validateCost(cost);

    if (records.some((r) => r.item === item)) {
      newErrors.item = "Ítem duplicado";
    }

    if (itemError) newErrors.item = itemError;
    if (costError) newErrors.cost = costError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setRecords([
        ...records,
        {
          item,
          cost,
          origen: "Manual",
          usuario: USER,
          fecha: new Date().toLocaleString(),
        },
      ]);
      setItem("");
      setCost("");
      setStatus("nuevo");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      let valid = [];
      let invalid = [];
      let counts = {};

      rows.forEach((row) => {
        const item = String(row[0] || "").trim();
        counts[item] = (counts[item] || 0) + 1;
      });

      rows.forEach((row, index) => {
        const item = String(row[0] || "").trim();
        const cost = String(row[1] || "").trim();

        const itemError = validateItem(item);
        const costError = validateCost(cost);

        if (counts[item] > 1) {
          invalid.push(`Fila ${index + 1} - Item: ${item} - Ítem duplicado`);
          return;
        }

        if (records.some((r) => r.item === item)) {
          invalid.push(`Fila ${index + 1} - Item: ${item} - Ya existe`);
          return;
        }

        if (!itemError && !costError) {
          valid.push({
            item,
            cost,
            origen: "Archivo",
            usuario: USER,
            fecha: new Date().toLocaleString(),
          });
        } else {
          invalid.push(
            `Fila ${index + 1} - Item: ${item} - ${itemError || costError}`
          );
        }
      });

      setRecords((prev) => [...prev, ...valid]);
      setInvalidRows(invalid);
      setStatus("nuevo");
    };

    reader.readAsArrayBuffer(file);
  };

  const deleteRecord = (index) => {
    setRecords(records.filter((_, i) => i !== index));
  };

  const deleteAll = () => {
    setRecords([]);
    localStorage.removeItem("draft_costs");
    setStatus("nuevo");
  };

  const totalCost = records.reduce(
    (sum, r) => sum + parseFloat(r.cost || 0),
    0
  );

  const confirmSend = () => {
    if (records.length === 0) return;
    setShowModal(true);
  };

  const executeSend = () => {
    const history =
      JSON.parse(localStorage.getItem("history_costs")) || [];

    history.push({
      date: new Date(),
      data: records,
    });

    localStorage.setItem("history_costs", JSON.stringify(history));

    setRecords([]);
    localStorage.removeItem("draft_costs");
    setStatus("enviado");
    setShowModal(false);
  };

  const getStatusStyle = () => {
    switch (status) {
      case "nuevo":
        return "text-blue-600 font-bold";
      case "borrador":
        return "text-yellow-600 font-bold";
      case "enviado":
        return "text-green-600 font-bold";
      default:
        return "";
    }
  };

  return (
    <>
      {/* 🔥 HEADER CON FAVORITO */}
      <div className="flex items-center gap-3 mb-4">
        <h1 className="text-2xl font-bold">Enviar Costos</h1>

        <button
          onClick={toggleFavorite}
          className={`text-xl ${
            isFavorite ? "text-yellow-400" : "text-gray-400"
          }`}
        >
          ★
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="mb-2 font-semibold">Carga Manual</h2>

          <input
            value={item}
            onChange={(e) => setItem(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Item"
            className="w-full mb-2 border px-2 py-1 text-center"
          />
          {errors.item && <p className="text-red-500">{errors.item}</p>}

          <input
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Costo"
            className="w-full mb-2 border px-2 py-1 text-center"
          />
          {errors.cost && <p className="text-red-500">{errors.cost}</p>}

          <button
            onClick={handleSubmit}
            className="bg-red-600 text-white px-3 py-1 rounded"
          >
            Agregar
          </button>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="mb-2 font-semibold">Carga Excel</h2>
          <input type="file" accept=".xlsx" onChange={handleFile} />

          {invalidRows.length > 0 && (
            <div className="mt-3 text-red-500 text-sm">
              <strong>Registros inválidos:</strong>
              {invalidRows.map((r, i) => (
                <p key={i}>{r}</p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={confirmSend}
          disabled={records.length === 0}
          className={`px-4 py-2 rounded text-white ${
            records.length === 0
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600"
          }`}
        >
          Confirmar Envío
        </button>

        <button
          onClick={deleteAll}
          disabled={records.length === 0}
          className={`px-4 py-2 rounded text-white ${
            records.length === 0
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-red-600"
          }`}
        >
          Eliminar Todo
        </button>
      </div>

      <div className="mt-4 bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-bold text-lg">
            Registros ({records.length}) | Total: {totalCost.toFixed(2)}
          </h2>

          <span className={getStatusStyle()}>
            {status.toUpperCase()}
          </span>
        </div>

        <table className="w-full border">
          <thead>
            <tr>
              <th>#</th>
              <th>Item</th>
              <th className="text-right">Costo</th>
              <th className="text-center">Origen</th>
              <th className="text-center">Usuario</th>
              <th className="text-center">Fecha</th>
              <th className="text-center">Acción</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td className="text-center">{r.item}</td>
                <td className="text-right">{r.cost}</td>
                <td className="text-center">{r.origen}</td>
                <td className="text-center">{r.usuario}</td>
                <td className="text-center">{r.fecha}</td>
                <td className="text-center">
                  <button
                    onClick={() => deleteRecord(i)}
                    className="text-red-400 hover:text-red-600"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white rounded shadow p-6 w-96">
            <h2 className="text-lg font-bold mb-4 text-red-600">
              Confirmar Envío
            </h2>

            <p>Registros: <strong>{records.length}</strong></p>
            <p>Total: <strong>{totalCost.toFixed(2)}</strong></p>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1 border rounded"
              >
                Cancelar
              </button>

              <button
                onClick={executeSend}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default EnviarCostos;