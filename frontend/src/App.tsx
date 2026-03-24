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
  const [pendingSaveIP, setPendingSaveIP] = useState<IPQuery | null>(null);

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
      const response = await consultIP(ip, false);
      
      if (response.exists) {
        setPopupMessage(`IP ${response.data.ip} Ya existe en la base de datos.`);
        await loadHistory();
        setSelectedIP({ ...response.data, is_saved: true });
      } else if (response.saved === false) {
        // It's a new IP that hasn't been saved.
        const newIP = { ...response.data, is_saved: false };
        setHistory(prev => [newIP, ...prev.filter(item => item.ip !== newIP.ip)]);
        setSelectedIP(newIP);
        setPendingSaveIP(newIP);
      } else {
        // Fallback if saved for some reason
        await loadHistory();
        setSelectedIP({ ...response.data, is_saved: true });
      }

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "No se pudieron obtener los datos de IP.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfirmed = async () => {
    if (!pendingSaveIP) return;
    setLoading(true);
    try {
      const response = await consultIP(pendingSaveIP.ip, true);
      if (response.saved || response.exists) {
        setPopupMessage(`IP ${pendingSaveIP.ip} guardada en temporal de BD correctamente.`);
        await loadHistory();
        setSelectedIP({ ...response.data, is_saved: true });
      }
    } catch(err: any) {
      console.error(err);
      setError("Error al guardar la IP.");
    } finally {
      setLoading(false);
      setPendingSaveIP(null);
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

        {pendingSaveIP && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center transform transition-all mx-4">
              <div className="text-5xl mb-4">💾</div>
              <h3 className="text-2xl font-bold mb-2 text-gray-800">¿Guardar IP?</h3>
              <p className="mb-8 text-gray-600">
                La IP <strong className="text-blue-600">{pendingSaveIP.ip}</strong> ha sido consultada. ¿Deseas guardarla en la base de datos para el historial?
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button 
                  onClick={() => setPendingSaveIP(null)} 
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-3 rounded-xl font-semibold transition-colors"
                  disabled={loading}
                >
                  No, gracias
                </button>
                <button 
                  onClick={handleSaveConfirmed} 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-200 transition-colors flex justify-center items-center"
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Sí, Guardar'}
                </button>
              </div>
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
