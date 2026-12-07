//פאדי סעיד
//ראזי אבו אליונס
const express = require('express');
const app = express();
const port = 3000;
const logger=require('./logger');
const products=require('./products.json');
const users=require('./users.json');
const fs=require('fs');
const NotFoundHTML=fs.readFileSync(`C:/Users/fadis/OneDrive/Desktop/nodejs-homework/NodeJSMain/HomeWork12_statiMiddleware/middlewareStaticTask1-main/assets/404.html`,`utf-8`);
app.use(logger);
app.use(express.static('assets'));

app.get('/products',(req,res)=>{
  res.send(products);
});
app.get('/products/:id',(req,res)=>{
  const productById=req.params.id;
  const productFound=products.find(product=>product.id==productById);  
  if(productFound!==undefined)
  res.send(productFound);
  else
    res.status(404).send("Product not found");
});

app.get('/users',(req,res)=>{
  const age=req.query.age;
  console.log(age);
  
  if(age)
  {
    const AboveAge=users.filter(user=>user.age>Number(age));
    res.json(AboveAge);
  }
  else
  {
    res.json(users);
  }
});

app.use((req,res)=>{
  res.status(404).send(NotFoundHTML);
});
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
