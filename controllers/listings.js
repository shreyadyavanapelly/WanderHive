const Listing=require("../models/listing.js");

module.exports.index=async(req,res,next)=>{
     try{
    let {search,priceRange}=req.query;
    let query={};
    if(search && search.trim(0 !=="")){
        search=search.trim();
        query.$or=[
            {title:{$regex:search,$options:"i"}},
            {location:{$regex:search,$options:"i"}}
        ];
    }
    if(priceRange){
        query.price={};
        if(priceRange==="0-1000"){
            query.price={$gte:0,$lte:1000};
        }else if(priceRange==="1000-3000"){
query.price={$gte:1000,$lte:3000};
        }else if(priceRange==="3000-5000"){
query.price={$gte:3000,$lte:5000};
        }else if(priceRange==="5000-10000"){
query.price={$gte:5000,$lte:10000};
        }else{
query.price={$gte:10000};
        }
    }
    const listings=await(Listing.find(query));
    let favouriteIds=[];
    if(req.user){
        favouriteIds=req.user.favourites.map(id=> id.toString());
    }
    return res.render("listings/index.ejs",{favouriteIds,listings,search,priceRange});
}catch(err){
    return next(err);
}
};

module.exports.renderNewForm=(req,res)=>{
   return res.render("listings/new.ejs");
};

module.exports.showListing=async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author"},}).populate("owner");
    if(!listing){
        req.flash("error","Listing you requested for doesnt exist");
       return res.redirect("/listings");
    }
   return res.render("listings/show.ejs",{listing});
};

module.exports.postListing=async(req,res)=>{
    if(!req.file){
        req.flash("error","Image upload failed");
        return res.redirect("/listings/new");
    }
    let url=req.file.path;
    let filename=req.file.filename;
    const newListing=new Listing(req.body.listing);
    newListing.owner=req.user._id;
    newListing.image={url,filename};
    await newListing.save();
    req.flash("success","New Listing created");
   return  res.redirect("/listings");
};

module.exports.renderEditForm=async(req,res)=>{
    let {id}=req.params;
    const listing= await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for doesnt exist");
       return res.redirect("/listings");
    }
    let originalurl=listing.image.url;
    originalurl=originalurl.replace("/upload/","/upload/c_fit,h_300,w_250");
    return res.render("listings/edit.ejs",{listing,originalurl});
};

module.exports.updateListing=async(req,res)=>{
    let {id}=req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing});
    if(typeof req.file !=="undefined"){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
    }
    req.flash("success","Listing edited");
   return res.redirect(`/listings/${id}`);
};

module.exports.deleteListing=async(req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted");
    return res.redirect("/listings");
};