const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Test database
app.get("/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.send("MySQL Connected Successfully!");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Save score
app.post("/scores", async (req, res) => {
    const { player_name, attempts } = req.body;

    if (
        typeof player_name !== "string" ||
        !player_name.trim() ||
        player_name.length > 100 ||
        !Number.isInteger(attempts) ||
        attempts < 1
    ) {
        return res.status(400).json({
            message: "Invalid player name or attempts"
        });
    }

    try {
        await db.query(
            "INSERT INTO scores (player_name, attempts) VALUES (?, ?)",
            [player_name.trim(), attempts]
        );

        res.status(201).json({
            message: "Score Saved Successfully!"
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Score not saved"
        });
    }
});

// Get all scores
app.get("/scores", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM scores ORDER BY attempts ASC"
        );

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Database error"
        });
    }
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});