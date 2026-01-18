const nodemailer = require("nodemailer");
const {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_USER,
  EMAIL_PASS,
} = require("../config/dotenv.config");

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: true,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

module.exports = transporter;

// const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//     host : "smtp.gmail.com",
//     port : 465,
//     secure : true,
//     auth :{
//         user: "ns0109375@gmail.com",
//         pass : "jn7jnAPssf63QBp60",
//     },
// });

// module.exports = transporter ;