const { verifyJWT } = require("../utils/generateToken");

const verifyUser = async (req, res, next) => {
    try {
        let token = req.headers.authorization.split(" ")[1];
        // let token = req.headers.authorization.replace("Bearer ","")

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Please sign in",
            });
        }

        try {
            let user = await verifyJWT(token);
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: "Please sign in",
                });
            }
            req.user = user.id;
            next();
        } catch (err) {}
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: "Tokken missing",
        });
    }
};

module.exports = verifyUser;
//a middleware that returns the userid if the token is valid.


// const { verifyJWT } = require ("../utils/generateTokens");

// const verifyUser = async(req,res,next) => {
//     let authHeader = req.headers.authorization;
//     let token = authHeader && authHeader.split(" ")[1];

//     if(!token){
//         return res.status(400).json({
//             success:false,
//             message:"Please Sign in"
//         })
//     }

// // async function verifyJWT(token){
//     try {
//         let user = await verifyJWT(token);
//         if(!user){
//             return res.status(200).json({
//                 succcess:false,
//                 message:"Please Sign in"
//             })
//         }

//         req.user = user.id;
//         next();

//     } catch (error) {
//         return false;   
//     }
// }
// // }

// module.exports =  verifyUser;