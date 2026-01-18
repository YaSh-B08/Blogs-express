const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/dotenv.config");
require("dotenv").config();

async function generateJWT(payload) {
  let token = await jwt.sign(payload, JWT_SECRET, {expiresIn});
  return token;
}

async function verifyJWT(token) {
  try {
    let data = await jwt.verify(token, JWT_SECRET);
    return data;
  } catch (err) {
    return false;
  }
}

async function decodeJWT(token) {
  let decoded = await jwt.decode(token);
  return decoded;
}

module.exports = { generateJWT, verifyJWT, decodeJWT };


// const jwt = require('jsonwebtoken');
// require("dotenv").config();

// async function generateJWT(payload) {
//     let token = await jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:"1h"});
//     return token;
// }

// async function verifyJWT(token){
//     try {
//         let data = await jwt.verify(token,process.env.JWT_SECRET);
//         return data;
//     } catch (error) {
//         return false;
        
//     }
// }

// async function decodedJWT(token){
//     const decoded = await jwt.decode(token);
//     return decoded;
// }

// module.exports = {generateJWT,verifyJWT,decodedJWT};  