import express from "express";

const app=express();
const port=3002;
app.use(express.json());

app.get("/:key",(req,res)=>{
    const key=req.params.key;
    console.log(key);
    res.send("You're talking to server 2");
})

app.listen(port,()=>{
    console.log("Server running on port ",port);
})