import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { Camera, Radio, AlertTriangle, Shield, Eye, PlusCircle, X } from 'lucide-react';

// Fix leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const App = () => {
  const [activeTab, setActiveTab] = useState('map');
  const [cameras, setCameras] = useState([]);
  const [scanners, setScanners] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [policeReports, setPoliceReports] = useState([]);
  const [insecams, setInsecams] = useState([]);
  const [showAddIncident, setShowAddIncident] = useState(false);
  const [newIncident, setNewIncident] = useState({ type: 'General', description: '', lat: 40.7128, lng: -74.0060 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [camRes, scanRes, incRes, polRes, insRes] = await Promise.all([
        axios.get('/api/dot-cameras'),
        axios.get('/api/scanners'),
        axios.get('/api/incidents'),
        axios.get('/api/police-reports'),
        axios.get('/api/insecams')
      ]);
      setCameras(camRes.data);
      setScanners(scanRes.data);
      setIncidents(incRes.data);
      setPoliceReports(polRes.data);
      setInsecams(insRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleAddIncident = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/incidents', newIncident);
      setShowAddIncident(false);
      fetchData();
    } catch (error) {
      console.error("Error adding incident:", error);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 p-4 shadow-lg flex justify-between items-center">
        <h1 className="text-xl font-bold text-red-500">CITIZEN WATCH</h1>
        <button 
          onClick={() => setShowAddIncident(true)}
          className="bg-red-600 hover:bg-red-700 p-2 rounded-full transition-colors"
        >
          <PlusCircle size={24} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        <MapContainer center={[40.7128, -74.0060]} zoom={13} scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* DOT Cameras */}
          {cameras.map(cam => (
            <Marker key={`cam-${cam.id}`} position={[cam.lat, cam.lng]} icon={L.divIcon({html: '<div class="text-blue-500"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-camera"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg></div>', className: ''})}>
              <Popup>
                <div className="text-black">
                  <h3 className="font-bold">{cam.name}</h3>
                  <img src={cam.url} alt={cam.name} className="w-full mt-2" />
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Scanners */}
          {scanners.map(scan => (
            <Marker key={`scan-${scan.id}`} position={[scan.lat, scan.lng]} icon={L.divIcon({html: '<div class="text-green-500"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.48"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M7.76 16.24a6 6 0 0 1 0-8.48"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg></div>', className: ''})}>
              <Popup>
                <div className="text-black">
                  <h3 className="font-bold">{scan.name}</h3>
                  <p>Live Audio Feed</p>
                  <audio controls className="w-full mt-2">
                    <source src={scan.url} type="audio/mpeg" />
                  </audio>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Incidents */}
          {incidents.map(inc => (
            <Marker key={`inc-${inc.id}`} position={[inc.lat, inc.lng]} icon={L.divIcon({html: '<div class="text-red-500"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>', className: ''})}>
              <Popup>
                <div className="text-black">
                  <h3 className="font-bold text-red-600">{inc.type}</h3>
                  <p>{inc.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Police Reports */}
          {policeReports.map(pol => (
            <Marker key={`pol-${pol.id}`} position={[pol.lat, pol.lng]} icon={L.divIcon({html: '<div class="text-blue-700"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/></svg></div>', className: ''})}>
              <Popup>
                <div className="text-black">
                  <h3 className="font-bold text-blue-800">{pol.title}</h3>
                  <p>{pol.details}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Insecams */}
          {insecams.map(ins => (
            <Marker key={`ins-${ins.id}`} position={[ins.lat, ins.lng]} icon={L.divIcon({html: '<div class="text-purple-500"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></div>', className: ''})}>
              <Popup>
                <div className="text-black">
                  <h3 className="font-bold text-purple-600">{ins.name}</h3>
                  <img src={ins.url} alt={ins.name} className="w-full mt-2" />
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Sidebar/Feed (Optional for Desktop) */}
        <div className="absolute top-4 right-4 z-[1000] w-80 max-h-[80vh] bg-gray-800 bg-opacity-90 rounded-lg shadow-xl overflow-y-auto p-4 hidden md:block">
           <h2 className="text-lg font-bold mb-4 border-b border-gray-700 pb-2">Live Feed</h2>
           <div className="space-y-4">
              {incidents.map(inc => (
                <div key={inc.id} className="bg-gray-700 p-3 rounded border-l-4 border-red-500">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-red-400">{inc.type}</span>
                    <span className="text-xs text-gray-400">{new Date(inc.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm mt-1">{inc.description}</p>
                </div>
              ))}
              {policeReports.map(pol => (
                <div key={pol.id} className="bg-gray-700 p-3 rounded border-l-4 border-blue-500">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-blue-400">{pol.title}</span>
                    <span className="text-xs text-gray-400">{new Date(pol.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm mt-1">{pol.details}</p>
                </div>
              ))}
           </div>
        </div>
      </main>

      {/* Footer Navigation */}
      <footer className="bg-gray-800 border-t border-gray-700 flex justify-around p-3">
        <button onClick={() => setActiveTab('map')} className={`flex flex-col items-center ${activeTab === 'map' ? 'text-red-500' : 'text-gray-400'}`}>
          <Eye size={20} />
          <span className="text-xs">Map</span>
        </button>
        <button onClick={() => setActiveTab('cameras')} className={`flex flex-col items-center ${activeTab === 'cameras' ? 'text-red-500' : 'text-gray-400'}`}>
          <Camera size={20} />
          <span className="text-xs">Cameras</span>
        </button>
        <button onClick={() => setActiveTab('scanners')} className={`flex flex-col items-center ${activeTab === 'scanners' ? 'text-red-500' : 'text-gray-400'}`}>
          <Radio size={20} />
          <span className="text-xs">Scanner</span>
        </button>
        <button onClick={() => setActiveTab('reports')} className={`flex flex-col items-center ${activeTab === 'reports' ? 'text-red-500' : 'text-gray-400'}`}>
          <Shield size={20} />
          <span className="text-xs">Police</span>
        </button>
      </footer>

      {/* Add Incident Modal */}
      {showAddIncident && (
        <div className="fixed inset-0 z-[2000] bg-black bg-opacity-75 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Report Incident</h2>
              <button onClick={() => setShowAddIncident(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleAddIncident}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Type</label>
                <select 
                  className="w-full bg-gray-700 rounded p-2"
                  value={newIncident.type}
                  onChange={e => setNewIncident({...newIncident, type: e.target.value})}
                >
                  <option>Fire</option>
                  <option>Accident</option>
                  <option>Crime</option>
                  <option>Medical</option>
                  <option>General</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea 
                  className="w-full bg-gray-700 rounded p-2" 
                  rows="3"
                  value={newIncident.description}
                  onChange={e => setNewIncident({...newIncident, description: e.target.value})}
                ></textarea>
              </div>
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 py-2 rounded font-bold transition-colors">
                SUBMIT REPORT
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
