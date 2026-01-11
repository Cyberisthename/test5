const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Mock data for initial development
const dotCameras = [
  { id: 1, name: 'Main St & 5th Ave', url: 'https://images.webcams.travel/preview/1569344464.jpg', lat: 40.7128, lng: -74.0060 },
  { id: 2, name: 'Broadway & 42nd St', url: 'https://images.webcams.travel/preview/1569344464.jpg', lat: 40.7589, lng: -73.9851 },
  { id: 3, name: 'FDR Drive at East 42nd St', url: 'https://images.webcams.travel/preview/1569344464.jpg', lat: 40.7484, lng: -73.9685 },
];

const scannerFeeds = [
  { id: 1, name: 'City Police Dispatch', url: 'https://broadcastify.cdnstream1.com/39115', lat: 40.7128, lng: -74.0060 },
  { id: 2, name: 'Fire Department Feed', url: 'https://broadcastify.cdnstream1.com/39115', lat: 40.7300, lng: -74.0000 },
];

const incidents = [
  { id: 1, type: 'Fire', description: 'Working fire in residential building. FDNY on scene.', lat: 40.7150, lng: -74.0020, timestamp: new Date(Date.now() - 1000 * 60 * 15) },
  { id: 2, type: 'Accident', description: 'Multi-vehicle collision. EMS en route.', lat: 40.7250, lng: -73.9920, timestamp: new Date(Date.now() - 1000 * 60 * 5) },
];

const policeReports = [
  { id: 1, title: 'Shots Fired', details: 'Reports of 3 shots fired. Units responding.', lat: 40.7200, lng: -73.9900, timestamp: new Date(Date.now() - 1000 * 60 * 2) },
  { id: 2, title: 'Traffic Stop', details: 'Vehicle pulled over for reckless driving.', lat: 40.7300, lng: -73.9700, timestamp: new Date(Date.now() - 1000 * 60 * 30) },
];

const insecams = [
  { id: 1, name: 'Public Park View', url: 'http://77.100.121.144/mjpg/video.mjpg', lat: 40.7300, lng: -73.9800 },
  { id: 2, name: 'Downtown Intersection', url: 'http://213.143.144.178/mjpg/video.mjpg', lat: 40.7100, lng: -74.0100 },
];

// Routes
app.get('/api/dot-cameras', (req, res) => res.json(dotCameras));
app.get('/api/scanners', (req, res) => res.json(scannerFeeds));
app.get('/api/incidents', (req, res) => res.json(incidents));
app.post('/api/incidents', async (req, res) => {
  const { type, description, lat, lng } = req.body;
  const newIncident = { id: incidents.length + 1, type, description, lat, lng, timestamp: new Date() };
  incidents.push(newIncident);
  res.status(201).json(newIncident);
});
app.get('/api/police-reports', (req, res) => res.json(policeReports));
app.get('/api/insecams', (req, res) => res.json(insecams));

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
