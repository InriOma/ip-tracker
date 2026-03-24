import React, { useState } from 'react';
import { IPQuery } from '../services/api';

interface HistoryTableProps {
    data: IPQuery[];
    onDelete: (id: number) => void;
    onRowClick: (item: IPQuery) => void;
    selectedId: number | null;
}

const HistoryTable: React.FC<HistoryTableProps> = ({ data, onDelete, onRowClick, selectedId }) => {
    const [filter, setFilter] = useState('');

    const filteredData = data.filter(item => 
        item.ip.includes(filter) || 
        item.country?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="w-full">
            <div className="mb-4">
                <input
                    type="text"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filtrar por IP o país..."
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
            </div>
            <div className="overflow-x-auto rounded-lg shadow-md border border-gray-200">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Dirección IP</th>
                            <th scope="col" className="px-6 py-3">País</th>
                            <th scope="col" className="px-6 py-3">Ciudad</th>
                            <th scope="col" className="px-6 py-3">ISP</th>
                            <th scope="col" className="px-6 py-3">Amenaza</th>
                            <th scope="col" className="px-6 py-3">Estado BD</th>
                            <th scope="col" className="px-6 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.length > 0 ? (
                            filteredData.map((item) => (
                                <tr 
                                    key={item.id} 
                                    onClick={() => onRowClick(item)}
                                    className={`bg-white border-b hover:bg-gray-100 cursor-pointer ${selectedId === item.id ? 'bg-blue-50' : ''}`}
                                >
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.ip}</td>
                                    <td className="px-6 py-4">{item.country}</td>
                                    <td className="px-6 py-4">{item.city}</td>
                                    <td className="px-6 py-4 truncate max-w-xs" title={item.isp}>{item.isp}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.threat_level === 'High' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                            {item.threat_level}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {item.is_saved ? (
                                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold border border-green-200 shadow-sm">Guardado</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold border border-yellow-200 shadow-sm animate-pulse">No Guardado</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {item.is_saved ? (
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                                                className="font-medium text-red-600 hover:text-red-800 transition-colors bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md"
                                            >
                                                Eliminar
                                            </button>
                                        ) : (
                                            <span className="text-gray-400 text-xs italic">Temporal</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-4 text-center">
                                    No se encontraron resultados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default HistoryTable;
