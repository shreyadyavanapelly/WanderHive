const Listing=require("../models/listing.js");
const Review=require("../models/review.js");


module.exports.createReview=async(req,res)=>{
    let {id}=req.params;
   const listing=await Listing.findById(req.params.id);
   let newReview=new Review(req.body.review);
   newReview.author=req.user._id;
   listing.reviews.push(newReview);
   await newReview.save();
   await listing.save();
   res.redirect(`/listings/${id}`);
};

module.exports.deleteReview=async(req,res)=>{
    let {id,reviewid}=req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewid}});
    await Review.findByIdAndDelete(reviewid);
    res.redirect(`/listings/${id}`);
};