const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "pass123",
    database: "cheatguard"
});

db.connect((err) => {

    if(err){
        console.log(err);
    }
    else{
        console.log("MySQL Connected");
    }

});

app.post("/saveResult",(req,res)=>{

    const {username,score,level,tab,copy} = req.body;

    const sql =
    "INSERT INTO results(username,risk_score,risk_level,tab_switches,copy_paste) VALUES(?,?,?,?,?)";

    db.query(
        sql,
        [username,score,level,tab,copy],

        (err,result)=>{

            if(err){
                console.log(err);
                res.send("Error");
            }
            else{
                console.log("Data Inserted");
                res.send("Saved");
            }

        }
    );

});

app.listen(3000,()=>{
    console.log("Server Running on Port 3000");
});