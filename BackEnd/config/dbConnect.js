// const mongoose=require("mongoose")
// require("dotenv").config();

// async function dbConnect(){
//     try {
//         await mongoose.connect(process.env.DB_URL);
//         console.log("Db Connected")
//     } catch (error) {
//         console.log("Error during db connection")
//         console.log(error)
//     }
// }

// module.exports = dbConnect

const mongoose = require("mongoose");
const { DB_URL } = require("./dotenv.config");

async function dbConnect() {
  try {
    await mongoose.connect(DB_URL);
    console.log("Db Conected successfully");
  } catch (error) {
    console.log("error aa gaya while connecting db");
    console.log(error);
  }
}

module.exports = dbConnect;