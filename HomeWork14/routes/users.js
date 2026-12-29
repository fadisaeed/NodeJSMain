const express = require('express');
const bcrypt=require('bcrypt');
const router=express.Router();
const dbSingleton=require('../dbsingleton.js');
const db=dbSingleton.getConnection();

router.post('/login',(req,res)=>{
    const {username,password}=req.body;
    if(!username||!password)
    {
        return res.status(400).json({message:"Missing Parameters!"});
    }

        const query="SELECT password,role FROM users WHERE username=?";
    db.query(query,[username],async(err,results)=>{
        if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
        if(results.length===0)
        {
            return res.status(401).json({message:"User not found"});
        }
        try
        {
        const isCorrectPassword=await bcrypt.compare(password,results[0].password);
        if(!isCorrectPassword)
        {
            return res.status(401).json({message:"Wrong password!"});
        }
        req.session.user={
            username:username,
            role:results[0].role
        };
        res.status(200).json({message:"Login Successful"});
        }
        catch(error)
        {
        return res.status(500).json({message:"Error!"});
        }
        
    });
    
});

const isLoggedin=(req,res,next)=>{
    if(req.session.user)
    {
        next();
    }
    else
    {
        res.status(401).json({message:"Not logged in!"});
    }
}

router.post('/addProduct',isLoggedin, (req,res) =>{
    const{pordId,count} = req.body;  
    if(!pordId||!count)
    {
        return res.status(400).json({message:"Missing Parameters!"});
    }
    if(!Number.isInteger(Number(pordId))||Number(pordId)<=0||!Number.isInteger(Number(count))||Number(count)<=0)
    {
        return res.status(400).json({message:"Invalid Parameters!"});
    }

        const query = "SELECT stock FROM products WHERE id=?";
        db.query(query,[pordId],(err, results)=>{
        if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
            try
        {
        if(results.length===0)
        {
           return res.status(404).json({message:"Product does not exist!"});
        }
        if(Number(count)>results[0].stock)
        {
            return res.status(400).json({message:"Not enough stock!"});
        }
        if(req.session.cart)
        {
        const ProductInCart=req.session.cart.find(item=>item.ProductID===Number(pordId));
        if(ProductInCart)
        {
            if(ProductInCart.quantity+Number(count)>results[0].stock)
            {
                return res.status(400).json({message:"Not enough stock!"});
            }
            ProductInCart.quantity+=Number(count);
        }
        else
        {
            req.session.cart.push({
                ProductID:Number(pordId),
                quantity:Number(count)
            }); 
        }
        res.status(200).json({message:"Added to cart"});
        }
        else
        {
            req.session.cart=[{
                ProductID:Number(pordId),
                quantity:Number(count)
            }]; 
            res.status(200).json({message:"Added to cart"});
        }
    }
    catch(err)
    {
        return res.status(500).json({message:"Error!"});
    }
    });

    
});

const CartCheck=(req,res,next)=>{
    if(req.session.cart&&req.session.cart.length>0)
    {
        next();
    }
    else
    {
        res.status(400).json({message:"Your cart is empty!"});
    }
}

router.get('/ShowCart',isLoggedin,CartCheck,(req,res)=>{
    const query="SELECT id,name,price FROM products WHERE id IN (?)";
    const ids=req.session.cart.map(id=>id.ProductID);
    db.query(query,[ids],(err,results)=>{
        if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
        if(results.length===0)
        {
            return res.status(404).json({message:"Products not found!"});
        }
        let cartArr=[];
        for(let i=0;i<results.length;i++)
        {
            const thisObject=req.session.cart.find(item=>item.ProductID===Number(results[i].id));
            cartArr[i]={
                ProductName:results[i].name,
                Price:results[i].price,
                Quantity:thisObject.quantity,
                SumPrice:results[i].price*thisObject.quantity
            };
        }
        res.status(200).json({cart:cartArr});
    });
});

router.put('/updateQuantity',isLoggedin,CartCheck,(req,res)=>{
    const {pordId,count}=req.body;
    if(!pordId||!count)
    {
        return res.status(400).json({message:"Missing Parameters!"});
    }
    if(!Number.isInteger(Number(pordId))||Number(pordId)<=0||!Number.isInteger(Number(count))||Number(count)<=0)
    {
        return res.status(400).json({message:"Invalid Parameters!"});
    }
    const query="SELECT stock FROM products WHERE id=?"
    db.query(query,[pordId],(err,results)=>{
         if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
        if(results.length===0)
        {
            return res.status(404).json({message:"Product does not exist!"});
        }
        if(Number(count)>results[0].stock)
        {
            return res.status(400).json({message:"Not enough stock!"});
        }
        const product=req.session.cart.find(item=>item.ProductID===Number(pordId));
        if(product===undefined)
        {
           return res.status(404).json({message:"Product does not exist in your cart!"});
        }
        product.quantity=Number(count);
        res.status(200).json({message:"Quantity updated"});
    });
});

router.delete('/deleteProduct',isLoggedin,CartCheck,(req,res)=>{
    const {pordId}=req.body;
    if(!pordId)
    {
       return res.status(400).json({message:"Missing Parameters!"});
    }
     if(!Number.isInteger(Number(pordId))||Number(pordId)<=0)
    {
        return res.status(400).json({message:"Invalid Parameters!"});
    }
    const isProductInCart=req.session.cart.findIndex(item=>item.ProductID===Number(pordId));
    if(isProductInCart===-1)
    {
        return res.status(404).json({message:"Product is not in cart!"});
    }
    req.session.cart.splice(isProductInCart,1);
    res.status(200).json({message:"Product was deleted"});
});

router.get('/cartTotal',isLoggedin,CartCheck,(req,res)=>{
const query="SELECT id,price FROM products WHERE id IN (?)";
    const ids=req.session.cart.map(id=>id.ProductID);
    db.query(query,[ids],(err,results)=>{
        if(err)
        {
            return res.status(500).json({message:"Database Error!"});
        }
        if(results.length===0)
        {
            return res.status(404).json({message:"Products not found!"});
        }
        let total=0;
        for(let i=0;i<results.length;i++)
        {
            const thisObject=req.session.cart.find(item=>item.ProductID===Number(results[i].id));
            total+=results[i].price*thisObject.quantity;
        }
        res.status(200).json({total:total});
    });
});

const RoleCheck=(req,res,next)=>{
    if(req.session.user.role==="vip")
    {
        next();
    }
    else
    {
        res.status(403).json({message:"You are not a VIP!"});
    }
}

router.get('/cartDiscount',isLoggedin,RoleCheck,CartCheck,(req,res)=>{
    const query="SELECT id,price FROM products WHERE id IN (?)";
    const ids=req.session.cart.map(id=>id.ProductID);
    db.query(query,[ids],(err,results)=>{
        if(err)
        {
            return res.status(500).json({message:"Error!"});
        }
        if(results.length===0)
        {
            return res.status(404).json({message:"Products not found!"});
        }
        let total=0;
        for(let i=0;i<results.length;i++)
        {
            const thisObject=req.session.cart.find(item=>item.ProductID===Number(results[i].id));
            total+=results[i].price*thisObject.quantity;
        }
        res.status(200).json({total:total*0.9});
    });
});

router.delete('/clearCart',isLoggedin,CartCheck,(req,res)=>{
    req.session.cart=[];
    res.status(200).json({message:"Cart cleared successfully!"});
});

router.post('/logout',isLoggedin,(req,res)=>{
    req.session.destroy(err=>{
        if(err)
            return res.status(500).json({message:"Error logout!"});
        res.status(200).json({message:"Successfully logged out!"});
    });
});


module.exports=router;