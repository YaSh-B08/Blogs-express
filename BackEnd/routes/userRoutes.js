const express = require("express");

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  login,
  googleAuth,
  verifyEmail,
  followUser,
  changeSavedLikedBlog
} = require("../controllers/userController");
const verifyUser = require("../middlewares/auth");
const upload = require("../utils/multer");

const route = express.Router();

route.post("/signup", createUser);
route.post("/signin", login);

route.get("/users", getAllUsers);

route.get("/users/:username", getUserById);

route.patch("/users/:id", verifyUser, upload.single("profilePic"), updateUser);

route.delete("/users/:id", verifyUser, deleteUser);

// verify email/token

route.get("/verify-email/:verificationToken", verifyEmail);

//google auth route
route.post("/google-auth", googleAuth);

// follow /unfollow
route.patch("/follow/:id", verifyUser, followUser);

route.patch("/change-saved-liked-blog-visibility" , verifyUser , changeSavedLikedBlog)

module.exports = route;


// const express = require("express");
// // const mongoose = require("mongoose");
// const router = express.Router();
// const Users = require("../models/userSchema");
// const {getUser,getUserById,createUser,deleteUser,logInUser,patchUser,verifyToken} = require("../controllers/userController");


// // Get all users
// router.get("/users", getUser);

// // Get a specific user by ID
// router.get("/users/:id", getUserById);

// // Create a new user
// router.post("/signup", createUser);

// router.post("/signin", logInUser);

// // Delete a user by ID
// router.delete("/users/:id",deleteUser);

// // Update a user by ID
// router.patch("/users/:id", patchUser);

// //verify email/token
// router.get("/verify-email/:verificationToken",verifyToken)

// module.exports = router;
