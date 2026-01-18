const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      required: true,
    },
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Blog",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // for nested comment

    replies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],

    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    
  },
  { timestamps: true }
);

const Comment = mongoose.model("Comment", commentSchema);

module.exports = Comment;


//  const mongoose = require("mongoose");
// // const User = require("./userSchema");
// // const Blog = require("./blogSchema");

// const commentSchema = new mongoose.Schema({

//     comment:{
//         type:String,
//         required: true
//     },
//     blog:{
//         type: mongoose.Schema.Types.ObjectId,
//         ref:"Blog",
//     },
//     user:{
//         type: mongoose.Schema.Types.ObjectId,
//         ref:"User"
//     },
//     // for nested comment
//     replies : [
//         {
//             type : mongoose.Schema.Types.ObjectId,
//             ref : "Comment",
//         }
//     ],
//     parentComment : {
//         type : mongoose.Schema.Types.ObjectId,
//          ref : "Comment",
//          default: null,
//     },
// },
// {
//     timestamps:true
// }
// )


// const Comments = new mongoose.model("Comment",commentSchema)

// module.exports = Comments;