const express = require('express');
const oracledb = require('oracledb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
    user: "system",
    password: "root",
    connectString: "localhost:1521/xe"
};

// 1. SIGNUP
app.post('/api/signup', async (req, res) => {
    let conn;
    try {
        const { name, email, password } = req.body;
        conn = await oracledb.getConnection(dbConfig);
        await conn.execute(
            `INSERT INTO penny_users (full_name, email, password) VALUES (:1, :2, :3)`,
            [name, email, password],
            { autoCommit: true }
        );
        res.status(201).json({ message: "User Created" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});

// 2. LOGIN
app.post('/api/login', async (req, res) => {
    let conn;
    try {
        const { email, password } = req.body;
        conn = await oracledb.getConnection(dbConfig);
        const result = await conn.execute(
            `SELECT full_name, email FROM penny_users WHERE email = :1 AND password = :2`,
            [email, password],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        if (result.rows.length > 0) res.json(result.rows[0]);
        else res.status(401).json({ error: "Invalid credentials" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});

// 3. GET TRANSACTIONS (Sorted by Date)
app.get('/api/transactions', async (req, res) => {
    let conn;
    try {
        const { email } = req.query;
        conn = await oracledb.getConnection(dbConfig);
        const result = await conn.execute(
            `SELECT transaction_id, description, trans_type, category, amount, 
             TO_CHAR(transaction_date, 'YYYY-MM-DD') AS TRANSACTION_DATE 
             FROM penny_transactions 
             WHERE user_email = :1 
             ORDER BY transaction_date DESC`,
            [email],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});

// 4. ADD TRANSACTION (With Date)
app.post('/api/transactions', async (req, res) => {
    let conn;
    try {
        const { email, desc, type, cat, amt, date } = req.body;
        conn = await oracledb.getConnection(dbConfig);
        await conn.execute(
            `INSERT INTO penny_transactions 
             (user_email, description, trans_type, category, amount, transaction_date)
             VALUES (:1, :2, :3, :4, :5, TO_DATE(:6, 'YYYY-MM-DD'))`,
            [email, desc, type, cat, amt, date],
            { autoCommit: true }
        );
        res.status(201).json({ message: "Saved" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});

// 5. DELETE
app.delete('/api/transactions/:id', async (req, res) => {
    let conn;
    try {
        conn = await oracledb.getConnection(dbConfig);
        await conn.execute(`DELETE FROM penny_transactions WHERE transaction_id = :1`, [req.params.id], { autoCommit: true });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});
// Add this above app.listen
app.delete('/api/transactions/user/:email', async (req, res) => {
    let conn;
    try {
        conn = await oracledb.getConnection(dbConfig);
        await conn.execute(
            `DELETE FROM penny_transactions WHERE user_email = :1`,
            [req.params.email],
            { autoCommit: true }
        );
        res.json({ message: "Cleared" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    } finally {
        if (conn) await conn.close();
    }
});
app.listen(3000, () => console.log("Server running on http://localhost:3000"));