const express = require("express");
const cors = require("cors");
const dbConnect = require("./config/dbConnect");
const userRoute = require("./routes/userRoutes");
const blogRoute = require("./routes/blogRoutes");
const cloudinaryConfig = require("./config/cloudinaryConfig");
const { PORT, FRONTEND_URL } = require("./config/dotenv.config");
const app = express();

const port = PORT || 5000;
 
app.use(express.json());
app.use(cors({ origin: FRONTEND_URL }));

app.get("/", (req, res) => {
  res.send("Hello Ji Ki hal Bhai ke");
});

app.use("/api/v1", userRoute);
app.use("/api/v1", blogRoute);


dbConnect().then(() => {
  cloudinaryConfig();
  app.listen(port ,() => {
    console.log("server started");
  });
}).catch((err) => {
console.error("Server Connection failed",err);
});

// const express = require('express')
// const mongoose = require("mongoose")
// const cors = require("cors")
// const dbConnect = require("./config/dbConnect")
// const  cloudinaryConfig = require("./config/cloudinaryConfig")

// // const dotenv = require("dotenv");
// // dotenv.config();

// require("dotenv").config();

// const PORT = process.env.PORT || 5000; 

// const app = express();
// app.use(express.json())
// app.use(cors({origin: "http://localhost:5173"}))

// const userRoutes = require("./routes/userRoutes")
// const blogRoutes = require("./routes/blogRoutes")




// //better approach
// dbConnect().then(() => {
//     app.use("/api/v1", blogRoutes);
//     app.use("/api/v1", userRoutes);

//     app.listen(3000, () => {
//         console.log(`Server Started on port ${PORT}`);
//         cloudinaryConfig();
//     });
// });


// // app.use("/api/v1", userRoute);
// // app.use("/api/v1", blogRoute);

// // app.listen(port, () => {
// //   console.log("Server Started");
// //   dbConnect();
// //   cloudinaryConfig();
// // });