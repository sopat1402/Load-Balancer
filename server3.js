import express from "express";

const app=express();
const port=3003;
app.use(express.json());

app.get("/health",(req,res)=>{
    res.json({
        healthy:true
    });
})

app.get("/:key",(req,res)=>{
    const key=req.params.key;
    console.log(key);
    res.send("You're talking to server 3");
})

app.post("/:key",(req,res)=>{
    const key=req.params.key;
    console.log("Post ",key);
    res.send("You're talking to server 3");
})

app.patch("/:key",(req,res)=>{
    const key=req.params.key;
    console.log("Patch ",key);
    res.send("You're talking to server 3");
})

app.delete("/:key",(req,res)=>{
    const key=req.params.key;
    console.log("Delete ",key);
    res.send("You're talking to server 3");
})

app.listen(port,()=>{
    console.log("Server running on port ",port);
})