const express=require("express");
const router=express.Router();
const User=require("../models/user.js");
const Listing=require("../models/listing.js");
const {isLoggedIn,saveRedirectUrl}=require("../middleware.js");
const wrapAsync=require("../utils/wrapAsync.js");

router.post("/:id",saveRedirectUrl,isLoggedIn,wrapAsync(async(req,res)=>{
    const {id}=req.params;
    const user=await User.findById(req.user._id);
    const index=user.favourites.findIndex(fav=> fav.toString()===id);
    if(index=== -1){
        user.favourites.push(id);
        req.flash("success","Added to favourites");
    }else{
        user.favourites.splice(index,1);
        req.flash("success","Removed from favourites");
    }
    await user.save();
    res.redirect("/listings");
}));
router.get("/:id",saveRedirectUrl,isLoggedIn,wrapAsync(async(req,res)=>{
    const {id}=req.params;
    const user=await User.findById(req.user._id);
    const index=user.favourites.findIndex(fav=> fav.toString()===id);
    if(index=== -1){
        user.favourites.push(id);
        req.flash("success","Added to favourites");
    }else{
        user.favourites.splice(index,1);
        req.flash("success","Removed from favourites");
    }
    await user.save();
    res.redirect("/listings");
}));

router.get("/",isLoggedIn,wrapAsync(async(req,res)=>{
    const user=await User.findById(req.user._id).populate("favourites");
    console.log(user.favourites);
    res.render("favourites/index.ejs",{favourites: user.favourites});
}));
module.exports=router;