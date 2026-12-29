//פאדי סעיד
//ראזי אבו אליונס
const express = require('express');
const userRoutes=require('./routes/users.js');
const productsRoutes=require('./routes/products.js');
const session=require('express-session');
const app=express();

app.use(session({
    secret: 'working',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 5*60*1000
    }
}));

app.use(express.json());

app.use('/user',userRoutes);
app.use('/products',productsRoutes);

app.use((req,res)=>{
    res.status(404).json({message:"Page not found!"});
});

app.listen(3000);