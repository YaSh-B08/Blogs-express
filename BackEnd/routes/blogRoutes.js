const express = require("express");

const {
  createBlog,
  getBlogs,
  getBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  saveBlog,
  searchBlogs,
} = require("../controllers/blogController");

//middleware
const verifyUser = require("../middlewares/auth");

const {
  addComment,
  deleteComment,
  editComment,
  likeComment,
  addNestedComment,
} = require("../controllers/commentController");
const upload = require("../utils/multer");

const route = express.Router();

//blogs
// route.post(
//   "/blogs",
//   verifyUser,
//   upload.fields([{ name: "image" }, { name: "images" }]),
//   createBlog
// );

route.post(
  "/blogs",
  verifyUser,
  upload.fields([{ name: "image", maxCount: 1 }, { name: "images" }]),
  createBlog
);

route.get("/blogs", getBlogs);

route.get("/blogs/:blogId", getBlog);

route.patch(
  "/blogs/:id",
  verifyUser,
  upload.fields([{ name: "image", maxCount: 1 }, { name: "images" }]),
  updateBlog
);

route.delete("/blogs/:id", verifyUser, deleteBlog);

//like
route.post("/blogs/like/:id", verifyUser, likeBlog);

//comment
route.post("/blogs/comment/:id", verifyUser, addComment);
route.delete("/blogs/comment/:id", verifyUser, deleteComment);
route.patch("/blogs/edit-comment/:id", verifyUser, editComment);
route.patch("/blogs/like-comment/:id", verifyUser, likeComment); 

// for nested comment
route.post("/comment/:parentCommentId/:id", verifyUser, addNestedComment);

route.get("/search-blogs", searchBlogs)


// save blog / bookmark blog
route.patch("/save-blog/:id", verifyUser, saveBlog);

module.exports = route;



// const express = require("express")
// // const mongoose=require("mongoose")
// const router=express.Router()
// const Blogs = require("../models/blogSchema")
// const {createBlog,getBlog,deleteBlog,patchBlog,likeBlog,getBlogById} = require("../controllers/blogController")
// const{addComment,delComment,editComment,likeComment, addNestedComment}=require("../controllers/commentController")
// const verifyUser = require("../middleware/auth")
// const upload = require("../utils/multer")



// //blog routes
// router.get("/blogs",getBlog)
// router.get("/blogs/:blogId",getBlogById)
// router.post("/blogs",verifyUser,
//     upload.fields([{name : "image",maxCount:1 },{name:"images"}]),
// createBlog)
// router.delete("/blogs/:blogId",verifyUser,deleteBlog)
// router.patch("/blogs/:id",verifyUser,
//     upload.fields([{name : "image",maxCount:1 },{name:"images"}]),
//     patchBlog)


// //like blog
// router.post("/blogs/like/:id",verifyUser,likeBlog)

// //for nested comments
// router.post("/comment/:parentCommentId/:id",verifyUser,addNestedComment)

// //comment routes
// router.post("/blogs/comment/:id",verifyUser,addComment)
// router.delete("/blogs/comment/:id",verifyUser,delComment)
// router.patch("/blogs/edit-comment/:id",verifyUser, editComment)
// router.patch("/blogs/like-comment/:id",verifyUser, likeComment)


// module.exports=router

