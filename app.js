require('dotenv').config();
const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/Express error.js");
const listing=require("./routes/listing.js");
const reviews=require("./routes/review.js");
const session=require("express-session");
const MongoStore=require("connect-mongo");
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const users=require("./routes/user.js");
const favourites=require("./routes/favourites.js");

const dburl=process.env.ATLASDB_URL;



async function main(){
    await mongoose.connect(dburl);
}
main()
.then(()=>{
    console.log("connected to database");
})
.catch((err)=>{
    console.log(err);
});
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

app.listen(3000,()=>{
    console.log("server is listening to port 3000");
});

const store = MongoStore.create({
  client: mongoose.connection.getClient(),
});

store.on("error", (err) => {
  console.error("MongoStore error:", err);
});

app.use(session({
  store,
  name: "session",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false, 
  cookie: {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));




app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.curruser=req.user;
    res.locals.search=req.query.search || "";
    res.locals.priceRange=req.query.priceRange || "";
    next();
});


app.use("/listings", listing);
app.use("/listings/:id/reviews", reviews);
app.use("/", users);
app.use("/favourites", favourites);

app.get("/",(req,res)=>{
  res.redirect("/listings");
})
app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});


app.use((err, req, res, next) => {
  const { status = 500, message = "Something went wrong" } = err;
  res.status(status).render("error.ejs", { message });
});