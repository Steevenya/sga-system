import { useState, useEffect } from "react";
import {
  Box,
  Folder,
  Send,
  History,
  ChevronRight,
  Menu,
  Star,
  Package,
  Settings,
  Trash2,
} from "lucide-react";

import EnviarCostos from "./modules/rms/costos/pages/EnviarCostos";
import HistorialCostos from "./modules/rms/costos/pages/HistorialCostos";

function App() {
  const [openRMS, setOpenRMS] = useState(false);
  const [openCostos, setOpenCostos] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [activePage, setActivePage] = useState("");
  const [favorites, setFavorites] = useState([]);

  const ROLE = "admin";

  // 🔥 cargar favoritos
  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(favs);
  }, [activePage]);

  // 🔥 eliminar favorito
  const removeFavorite = (fav) => {
    const updated = favorites.filter((f) => f !== fav);
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  // 🔥 DRAG START
  const handleDragStart = (e, index) => {
    e.dataTransfer.setData("index", index);
  };

  // 🔥 DROP
  const handleDrop = (e, index) => {
    const draggedIndex = e.dataTransfer.getData("index");

    const updated = [...favorites];
    const item = updated.splice(draggedIndex, 1)[0];
    updated.splice(index, 0, item);

    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  const resetMenus = () => {
    setOpenRMS(false);
    setOpenCostos(false);
  };

  const handleRMS = () => {
    const newState = !openRMS;
    setOpenRMS(newState);
    if (!newState) setOpenCostos(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case "enviar-costos":
        return <EnviarCostos />;
      case "historial-costos":
        return <HistorialCostos />;
      case "favoritos":
        return (
          <div>
            <h2 className="text-xl font-bold mb-4">Favoritos</h2>

            {favorites.length === 0 && (
              <p className="text-gray-500">No tienes favoritos</p>
            )}

            <div className="flex flex-col gap-2">
              {favorites.map((fav, index) => (
                <div
                  key={fav}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, index)}
                  className="flex items-center justify-between bg-white p-3 rounded shadow"
                >
                  <button
                    onClick={() => setActivePage(fav)}
                    className="flex items-center gap-2"
                  >
                    {fav === "enviar-costos" && <Send size={18} />}
                    {fav === "historial-costos" && <History size={18} />}
                    {fav === "enviar-costos"
                      ? "Enviar Costos"
                      : "Historial de Costos"}
                  </button>

                  {/* 🗑 eliminar */}
                  <button
                    onClick={() => removeFavorite(fav)}
                    className="text-red-400 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <img src="/logo.png" alt="Logo" className="w-40 opacity-60" />
          </div>
        );
    }
  };

  const isActive = (page) =>
    activePage === page
      ? "bg-red-700 text-white"
      : "hover:bg-red-500";

  return (
    <div className="flex h-screen bg-gray-100">
      {/* SIDEBAR */}
      <aside
        className={`${
          collapsed ? "w-20" : "w-64"
        } bg-red-600 text-white flex flex-col transition-all duration-300`}
      >
        <div className="p-4 flex justify-between items-center border-b border-red-400">
          {!collapsed && <span className="font-bold">SGA</span>}
          <button onClick={() => setCollapsed(!collapsed)}>
            <Menu />
          </button>
        </div>

        <nav className="flex-1 p-2">
          {/* FAVORITOS */}
          <button
            onClick={() => {
              resetMenus();
              setActivePage("favoritos");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-500"
          >
            <Star size={18} />
            {!collapsed && "Favoritos"}
          </button>

          {/* SIM */}
          <button
            onClick={() => {
              resetMenus();
              setActivePage("sim");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-500"
          >
            <Package size={18} />
            {!collapsed && "SIM"}
          </button>

          {/* RMS */}
          <button
            onClick={handleRMS}
            className={`w-full flex justify-between items-center px-3 py-2 rounded font-semibold ${
              openRMS ? "bg-red-500" : "hover:bg-red-500"
            }`}
          >
            <div className="flex items-center gap-2">
              <Box size={18} />
              {!collapsed && "RMS"}
            </div>

            {!collapsed && (
              <ChevronRight
                size={18}
                className={`transition-transform ${
                  openRMS ? "rotate-90" : ""
                }`}
              />
            )}
          </button>

          {/* SUBMENÚ */}
          <div className={`${openRMS ? "block" : "hidden"}`}>
            <button
              onClick={() => setOpenCostos(!openCostos)}
              className={`w-full flex justify-between items-center px-3 py-2 rounded ${
                openCostos ? "bg-red-500" : "hover:bg-red-500"
              }`}
            >
              <div className="flex items-center gap-2">
                <Folder size={16} />
                {!collapsed && "Costos"}
              </div>
            </button>

            <div className={`${openCostos ? "block" : "hidden"}`}>
              <button
                onClick={() => setActivePage("enviar-costos")}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded ${isActive(
                  "enviar-costos"
                )}`}
              >
                <Send size={16} />
                {!collapsed && "Enviar Costos"}
              </button>

              <button
                onClick={() => setActivePage("historial-costos")}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded ${isActive(
                  "historial-costos"
                )}`}
              >
                <History size={16} />
                {!collapsed && "Historial de Costos Enviados"}
              </button>
            </div>
          </div>

          {/* ADMIN */}
          {ROLE === "admin" && (
            <button
              onClick={() => {
                resetMenus();
                setActivePage("admin");
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-500 mt-4"
            >
              <Settings size={18} />
              {!collapsed && "Administrar"}
            </button>
          )}
        </nav>
      </aside>

      {/* CONTENIDO */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow p-4 flex justify-between">
          <span className="font-semibold text-gray-800">
            Sistema de Gestión (SGA)
          </span>
          <span className="text-sm text-gray-700">
            Usuario: Admin
          </span>
        </header>

        <main className="p-6 h-full">{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;