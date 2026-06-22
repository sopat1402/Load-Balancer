import murmur from "murmurhash-js";
import express from "express";
import {createProxyMiddleware} from "http-proxy-middleware";

const app=express();
app.use(express.json());


class HashRing{
    constructor(){
        this.nodes=[];
        this.seed=42;
        this.health=new Map();
    }
    addNode(address,virtualName,physicalName){
        const hash=murmur.murmur3(virtualName,this.seed)>>>0;
        const newServer=new Node(address,virtualName,physicalName,hash);
        this.nodes.push(newServer);
        this.nodes.sort((a,b)=>a.hash-b.hash);
    }
    findOwner(key){
        const hash=murmur.murmur3(key,this.seed)>>>0;
        var ownerIndex=-1;
        for (var i=0;i<this.nodes.length;i++){
            if (hash<=this.nodes[i].hash){
                ownerIndex=i;
                break;
            }
        }
        ownerIndex===-1?ownerIndex=0:null;
        if (this.health.get(this.nodes[ownerIndex].address)){
            return this.nodes[ownerIndex];
        }
        else{
            for (var i=0;i<this.nodes.length;i++){
                const node=this.nodes[(ownerIndex+i)%this.nodes.length];
                if (this.health.get(node.address)){
                    return node;
                }
            }
        }
        return null;
    }
    deleteNode(node){
        this.nodes=this.nodes.filter(element=>element!=node);
    }
    printRing(){
        for (const node of this.nodes){
            console.log(node.virtualName,node.address,node.hash)
        }
    }
    async healthCheck(){
        for (const [server,status] of this.health){
            try{
                const response=await fetch(server+"/health");
                this.health.set(server,response.ok);
            }catch{
                this.health.set(server,false);
            }
        }
    }
}

class Node{
    constructor(address,virtualName,physicalName,hash){
        this.address=address;
        this.virtualName=virtualName;
        this.physicalName=physicalName;
        this.hash=hash;
    }
}

var hashRing=new HashRing();

hashRing.health=new Map([
    ["http://localhost:3001",true],
    ["http://localhost:3002",true],
    ["http://localhost:3003",true]
]);

for (var i=1;i<4;i++){
    const physicalName=`server${i}`;
    const address=`http://localhost:300${i}`;
    for (var j=1;j<101;j++){
        const virtualName=`server${i}#${j}`;
        hashRing.addNode(address,virtualName,physicalName);
    }
}

const getEndpoint=(key)=>{
    return hashRing.findOwner(key).address;
}

setInterval(()=>hashRing.healthCheck(),60000);

app.get("/favicon.ico",(req,res)=>{    //Annoying favicon.ico kept getting sent
    res.status(204).end();
})

app.use("/:key",createProxyMiddleware({
    changeOrigin:true,
    target:"http://localhost:3000",
    router: (req)=>{
        const key=req.params.key;
        if (key){
            return getEndpoint(key)+`/${key}`;
        }
        return "http://localhost:3000"
    }
}))

app.listen(3000,()=>{
    console.log("Server running on port 3000");
})