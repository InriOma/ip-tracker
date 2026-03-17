# Rastreador de IP (Versión ipapi.co)

Aplicación full-stack para consultar información de direcciones IP y visualizar su ubicación geográfica.

## Características

- **Consulta de IP**: Utiliza `ipapi.co` para obtener datos de geolocalización en tiempo real.
- **Gestión de Historial**: Persiste las consultas en una base de datos SQLite.
- **Mapas**: Mapa interactivo integrado con Leaflet.
- **Filtros**: Permite buscar en el historial por dirección IP o por País.
- **Prevención de Duplicados**: Notifica al usuario si una IP ya ha sido consultada anteriormente.
- **Arquitectura Limpia**: Capa de servicios desacoplada en el backend para facilitar el mantenimiento.

## Stack Tecnológico

- **Backend**: Python, Django, Django REST Framework, SQLite.
- **Frontend**: React (Vite), TypeScript, TailwindCSS, Leaflet.

## Requisitos Previos

- Python 3.10+
- Node.js 18+

## Configuración y Ejecución

### 1. Backend (Servidor)

```bash
cd ip-tracker/backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### 2. Frontend (Cliente)

```bash
cd ip-tracker/frontend
npm install
npm run dev
```

Visita `http://localhost:5173` para empezar a usar la aplicación.

## Estructura del Proyecto

- `backend/iplookup/services.py`: Contiene la lógica `fetch_ip_info` para la integración con la API externa.
- `backend/iplookup/views.py`: Maneja la lógica de los endpoints y la detección de duplicados.
- `backend/iplookup/serializers.py`: Define la transformación de datos entre el modelo y la API.
- `frontend/src/App.tsx`: Punto de entrada principal de la aplicación React.
- `frontend/src/components/MapComponent.tsx`: Integración y configuración de Leaflet.

## Endpoints de la API

- `GET /api/ips/`: Recupera el historial de búsquedas.
- `POST /api/ips/`: Consulta una nueva IP (Cuerpo: `{"ip": "x.x.x.x"}`).
- `DELETE /api/ips/{id}/`: Elimina un registro del historial.
