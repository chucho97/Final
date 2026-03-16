// app.js
const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

// --- Conectar o crear base de datos ---
const db = new Database("productos.db");

// --- Crear tabla productos si no existe ---
db.prepare(`
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  stock INTEGER,
  precio REAL
)
`).run();

// --- Insertar productos iniciales si la tabla está vacía ---
const count = db.prepare("SELECT COUNT(*) AS total FROM productos").get();
if(count.total === 0){
  const insert = db.prepare("INSERT INTO productos (nombre, stock, precio) VALUES (?, ?, ?)");
  insert.run("Teclado", 10, 5000);
  insert.run("Mouse", 20, 3000);
  insert.run("Monitor", 5, 40000);
}

// --- Endpoints de la API ---

// 1. GET /productos → devuelve todos los productos ordenados por id
app.get("/productos", (req, res) => {
  const productos = db.prepare("SELECT id, nombre, stock, precio FROM productos ORDER BY id ASC").all();
  res.json(productos);
});

// 2. GET /productos/:id → devuelve producto por ID
app.get("/productos/:id", (req, res) => {
  const producto = db.prepare("SELECT id, nombre, stock, precio FROM productos WHERE id = ?").get(req.params.id);
  if(!producto) return res.json({ mensaje: "Producto no encontrado" });
  res.json(producto);
});

// --- Iniciar servidor ---
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});