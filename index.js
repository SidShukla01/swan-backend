import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

// Path to users.json
const usersFile = path.join(process.cwd(), "users.json");

// Utility to read users
const getUsers = () => {
  if (!fs.existsSync(usersFile)) {
    // Create default super-admin if file doesn't exist
    const defaultUser = [
      { username: "Siddharth", password: "sid@2005", role: "super-admin",
        username: "Swastik",password:"1234",role:"admin"
       },
    ];
    fs.writeFileSync(usersFile, JSON.stringify(defaultUser, null, 2));
    return defaultUser;
  }
  const data = fs.readFileSync(usersFile, "utf-8");
  return JSON.parse(data);
};

// Utility to save users
const saveUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
};

// ---------------- Login Route ----------------
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = getUsers();
  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  res.json({ token: "mock-token", user });
});

// ---------------- User Management ----------------
app.get("/users", (req, res) => {
  res.json(getUsers());
});

app.post("/users", (req, res) => {
  const users = getUsers();
  users.push(req.body);
  saveUsers(users);
  res.json({ message: "User added" });
});

app.delete("/users/:username", (req, res) => {
  let users = getUsers();
  users = users.filter((u) => u.username !== req.params.username);
  saveUsers(users);
  res.json({ message: "User deleted" });
});

// ---------------- Live SWAN Data ----------------
app.get("/live-data/:iit", (req, res) => {
  const { iit } = req.params;

  const labels = Array.from({ length: 10 }, (_, i) => `T${i + 1}`);
  const signalStrength = labels.map(() => Math.floor(Math.random() * 50) - 90);
  const frequency = labels.map(() => (1200 + Math.random() * 800).toFixed(2));
  const azimuth = labels.map(() => (Math.random() * 360).toFixed(1));
  const elevation = labels.map(() => (Math.random() * 90).toFixed(1));
  const temperature = labels.map(() => (20 + Math.random() * 10).toFixed(1));
  const humidity = labels.map(() => (40 + Math.random() * 40).toFixed(1));
  const nodeHealth = labels.map(() => (70 + Math.random() * 30).toFixed(0));

  res.json({
    iit,
    labels,
    signalStrength,
    frequency,
    azimuth,
    elevation,
    temperature,
    humidity,
    nodeHealth,
  });
});

// ---------------- Recorded SWAN Data ----------------
app.get("/recorded-data", (req, res) => {
  const { date, iit } = req.query;

  if (!date) return res.status(400).json({ message: "Date required" });

  const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);

  const signalGraph = labels.map(() => Math.floor(Math.random() * 50) - 90);
  const frequencyGraph = labels.map(() => (1200 + Math.random() * 800).toFixed(2));
  const azimuthGraph = labels.map(() => (Math.random() * 360).toFixed(1));
  const elevationGraph = labels.map(() => (Math.random() * 90).toFixed(1));
  const temperatureGraph = labels.map(() => (20 + Math.random() * 10).toFixed(1));
  const humidityGraph = labels.map(() => (40 + Math.random() * 40).toFixed(1));
  const nodeHealthGraph = labels.map(() => (70 + Math.random() * 30).toFixed(0));

  const avgSignal = (signalGraph.reduce((a, b) => a + b, 0) / signalGraph.length).toFixed(1);
  const avgFrequency = (frequencyGraph.reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / frequencyGraph.length).toFixed(2);
  const avgTemperature = (temperatureGraph.reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / temperatureGraph.length).toFixed(1);

  res.json({
    iit,
    date,
    labels,
    signalGraph,
    frequencyGraph,
    azimuthGraph,
    elevationGraph,
    temperatureGraph,
    humidityGraph,
    nodeHealthGraph,
    avgSignal,
    avgFrequency,
    avgTemperature,
  });
});

// ---------------- Start Server ----------------
app.listen(5000, () => console.log("✅ Backend running on port 5000"));
