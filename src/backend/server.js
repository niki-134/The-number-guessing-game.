const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Game Backend Connected Successfully!");
});

app.get("/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.send("MySQL Connected Successfully!");
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Database connection failed");
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});