//פאדי סעיד
//ראזי אבו אליונס
const express = require('express');
const logger = require('./logger.js')
const app=express();

app.use(logger);

const UserIsAdminCheck=(req,res,next)=>{
    const user=req.query.user;
    if(user==="admin")
            next();
    else
        if(!user||user!=="admin")
        res.status(403).send('Access Denied');
};

app.get('/',(req,res)=>{
    res.send('ברוכים הבאים לדף הבית!');
});

app.get('/admin',UserIsAdminCheck,(req,res)=>{
    res.send('ברוכים הבאים לעמוד הניהול!');
});

app.get('/public',(req,res)=>{
    res.send('זהו דף ציבורי.');
});



app.listen(3000);