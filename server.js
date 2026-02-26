const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "sanjeev", // <-- put your password
    database: "penny"
});

db.connect(err => {
    if (err) {
        console.error("DB Connection Failed:", err);
    } else {
        console.log("Connected to MySQL");
    }
});

/* =============================
   REGISTER
============================= */
app.post("/register", (req, res) => {
    const { email, password } = req.body;

    db.query(
        "INSERT INTO users (email, password) VALUES (?, ?)",
        [email, password],
        (err) => {
            if (err) {
                return res.json({ success: false });
            }
            res.json({ success: true });
        }
    );
});

/* =============================
   LOGIN
============================= */
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, results) => {
            if (err) return res.json({ success: false });

            if (results.length > 0) {
                res.json({ success: true, user: results[0] });
            } else {
                res.json({ success: false });
            }
        }
    );
});

/* =============================
   ADD TRANSACTION
============================= */
app.post("/add-transaction",(req,res)=>{

    const { user_id,type,amount,description,category } = req.body;

    db.query(
        "INSERT INTO transactions (user_id,type,amount,description,category) VALUES (?,?,?,?,?)",
        [user_id,type,amount,description,category],
        err=>{
            if(err) return res.json({success:false});
            res.json({success:true});
        }
    );

});

/* =============================
   GET TRANSACTIONS
============================= */
app.get("/transactions/:user_id", (req, res) => {
    const user_id = req.params.user_id;

    db.query(
        "SELECT * FROM transactions WHERE user_id=? ORDER BY created_at DESC",
        [user_id],
        (err, results) => {
            if (err) return res.json([]);
            res.json(results);
        }
    );
});

/* =============================
   DELETE SINGLE TRANSACTION
============================= */
app.delete("/delete-transaction/:id", (req,res)=>{

    const id = req.params.id;

    db.query(
        "DELETE FROM transactions WHERE id=?",
        [id],
        (err)=>{
            if(err) return res.json({success:false});
            res.json({success:true});
        }
    );
});

/* =============================
   DELETE ALL
============================= */
app.delete("/delete-all/:user_id", (req, res) => {
    const user_id = req.params.user_id;

    db.query(
        "DELETE FROM transactions WHERE user_id=?",
        [user_id],
        (err) => {
            if (err) return res.json({ success: false });
            res.json({ success: true });
        }
    );
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});