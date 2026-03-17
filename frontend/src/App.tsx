import { useState, useEffect } from 'react';
import { fetchHistory, consultIP, deleteIP, IPQuery } from './services/api';
import SearchBar from './components/SearchBar';
import HistoryTable from './components/HistoryTable';
import MapComponent from './components/MapComponent';

function App() {
  const [history, setHistory] = useState<IPQuery[]>([]);
  const [selectedIP, setSelectedIP] = useState<IPQuery | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [popupMessage, setPopupMessage] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();
      setHistory(data);
      if (data.length > 0 && !selectedIP) {
        setSelectedIP(data[0]);
      }
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar el historial.");
    }
  };

  const handleSearch = async (ip: string) => {
    setLoading(true);
    setError(null);
    setPopupMessage(null);
    try {
      const response = await consultIP(ip);
      
      if (response.exists) {
        setPopupMessage(`IP ${response.data.ip} Ya existe en la base de datos.`);
      }

      // Refresh list to show new item at top (or just re-fetch)
      await loadHistory();
      
      // Select the new/found IP
      const found = history.find(item => item.ip === response.data.ip) || response.data;
      setSelectedIP(found);

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "No se pudieron obtener los datos de IP.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este registro?")) return;
    try {
      await deleteIP(id);
      setHistory(history.filter(item => item.id !== id));
      if (selectedIP?.id === id) {
        setSelectedIP(null);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete record");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-800">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">IP Tracker Inri</h1>
          <p className="text-lg text-gray-600">Geolocalización e inteligencia de amenazas</p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-sm animate-pulse">
            <p className="text-red-700">{error}</p>
          </div>
        )}
        {popupMessage && (
          <div className="fixed top-5 right-5 z-50 bg-blue-600 text-white px-6 py-4 rounded-lg shadow-xl animate-bounce">
            <div className="flex items-center gap-3">
              <span>ℹ️</span>
              <p>{popupMessage}</p>
              <button onClick={() => setPopupMessage(null)} className="ml-4 hover:text-gray-200">✕</button>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Search & List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <SearchBar onSearch={handleSearch} loading={loading} />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 min-h-[500px]">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Historial de búsqueda</h2>
              <HistoryTable 
                data={history} 
                onDelete={handleDelete} 
                onRowClick={setSelectedIP}
                selectedId={selectedIP?.id || null}
              />
            </div>
          </div>

          {/* Right Column: Map */}
          <div className="lg:col-span-1">
            <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 h-[600px] sticky top-8">
              {selectedIP && selectedIP.latitude && selectedIP.longitude ? (
                <MapComponent 
                  lat={selectedIP.latitude} 
                  lng={selectedIP.longitude} 
                  popupText={`${selectedIP.ip} - ${selectedIP.city}, ${selectedIP.country}`}
                />
              ) : (
                <div className="h-full w-full bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <p className="text-4xl mb-2">🗺️</p>
                    <p>Seleccione una IP para ver la ubicación.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
