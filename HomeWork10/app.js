//פאדי סעיד
//ראזי אבו אליונס

const express = require('express');
const fs = require('fs');
const htmlFile2=fs.readFileSync(`C:/Users/fadis/OneDrive/Desktop/nodejs-homework/NodeJSMain/HomeWork10/index2.html`);
const htmlFile=fs.readFileSync(`C:/Users/fadis/OneDrive/Desktop/nodejs-homework/NodeJSMain/HomeWork10/index.html`);
const app=express();


const MiddleWare1=(req,res,next)=>{
    req.html="<p>Hello1</p>"
    next();
};

const MiddleWare2=(req,res,next)=>{
    req.html+="<p>Hello2</p>"
    next();
};

app.use('/users',MiddleWare1,MiddleWare2,(req,res)=>{
    req.html+=htmlFile;
    res.send(req.html)
});

app.use(MiddleWare1,MiddleWare2,(req,res)=>{
    req.html+=htmlFile2;
    res.send(req.html)
});




app.listen(3000);