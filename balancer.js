import murmur from "murmurhash-js"

class HashRing{
    constructor(){
        this.nodes=[];
        this.seed=42;
    }
    addNode(address,virtualName,physicalName){
        const hash=murmur.murmur3(virtualName,this.seed)>>>0;
        const newServer=new Node(address,virtualName,physicalName,hash);
        this.nodes.push(newServer);
        this.nodes.sort((a,b)=>a.hash-b.hash);
    }
    findOwner(key){
        const hash=murmur.murmur3(key,this.seed)>>>0;
        for (const node of this.nodes){
            if (hash<=node.hash){
                return node;
            }
        }
        return this.nodes[0];
    }
    deleteNode(node){
        this.nodes=this.nodes.filter(element=>element!=node);
    }
    printRing(){
        for (const node of this.nodes){
            console.log(node.virtualName,node.address,node.hash)
        }
    }
}

class Node{
    constructor(address,virtualName,physicalName,hash){
        this.address=address;
        this.virtualName=virtualName;
        this.physicalName=physicalName;
        this.hash=hash;
        this.healthy=true;
    }
}

var hashRing=new HashRing();
for (var i=1;i<5;i++){
    const physicalName=`server${i}`;
    const address=`http://localhost:300${i}`;
    for (var j=1;j<101;j++){
        const virtualName=`server${i}#${j}`;
        hashRing.addNode(address,virtualName,physicalName);
    }
}

var distribution={
    "server1":0,
    "server2":0,
    "server3":0,
    "server4":0
}
for (var i=1;i<10001;i++){
    const server=hashRing.findOwner(`user${i}`).physicalName;
    distribution[server]+=1;
}
console.log(distribution);