const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./JS/DB.js");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

// Página principal (login)
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "frostfixpro.html"));
});

// ----------- LOGIN -----------
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Faltan datos" });
    }

    db.query(
        "CALL sp_LoginUsuario(?, ?)",
        [username, password],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            const data = results[0];

            if (!data || data.length === 0) {
                return res.status(401).json({ error: "Credenciales incorrectas" });
            }

            return res.json({
                success: true,
                usuario: data[0]
            });
        }
    );
});

// ----------- REGISTRO -----------
app.post("/register", (req, res) => {
    const { nombre, login, password } = req.body;

    if (!nombre || !login || !password) {
        return res.status(400).json({ error: "Faltan datos" });
    }

    const sql = "INSERT INTO usuarios (nombre, login, password) VALUES (?, ?, ?)";

    db.query(sql, [nombre, login, password], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.sqlMessage });
        }

        return res.json({ success: true });
    });
});

// Iniciar servidor
app.listen(2005, () => {
    console.log("Servidor corriendo en http://localhost:2005");
});
