const express = require('express');
const router=express.Router();
const dbSingleton=require('../dbsingleton.js');
const db=dbSingleton.getConnection();
router.get('/',(req,res)=>{
    const query="SELECT * FROM products";
    db.query(query,(err,results)=>{
        if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
        res.status(200).json({products:results});
    });
});

module.exports=router;