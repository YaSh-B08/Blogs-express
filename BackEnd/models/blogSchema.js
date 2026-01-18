const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    content: {
      type: Object,
      required: true,
    },
    blogId: {
      type: String,
      required: true,
      unique: true,
    },

      //This is the URL (web link) of the blog’s image.
      // You use this to show the image on your website.
    image: {
      type: String,
      required: true,
    },

        //This is the unique ID of the image in your storage service (like Cloudinary).
        // You use this to delete or update the image in your storage.
    imageId: {
      type: String,
      required: true,
    },
    draft: {
      type: Boolean,
      default: false,
    },

    //stores the blogs creator's id
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // stores the id of the user's who have liked the blog
    //  type ---> array of ObjectIds (special MongoDB object references)
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // stores the id of the users who have commented on this blog
    // type ---> array of ObjectIds (special MongoDB object references)//
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],

    // stores the id of the users who have saved this blog
    // type --->> arrays of objectId
    totalSaves: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // stores the tags for a blog
    tags: {
      type: [String],
    },
  },
  { timestamps: true }
);

const Blog = mongoose.model("Blog", blogSchema);

module.exports = Blog;


// const mongoose =require("mongoose");
// const User = require("./userSchema");


// const blogSchema = new mongoose.Schema({
//     title:{
//         type:String,
//         trim:true,
//         required:true
//     },
//     description:{
//         type:String,
//         required:true
//     },
//     content:{
//         type: Object,
//         required : true,
//     },
//     draft:{
//         type:Boolean,
//         default:false
//     },
//     creator:{
//         type: mongoose.Schema.Types.ObjectId,
//         ref:"User",
//         required:true
//     },
//     likes:[
//         {
//         type:mongoose.Schema.Types.ObjectId,
//         ref:"User",
//         default:[]
//     }],
//     comments:[
//         {
//         type:mongoose.Schema.Types.ObjectId,
//         ref:"Comment",
//         default:[]
//         },
//     ],
//     image:{
//         type:String,
//         required:true,
//     },
//     imageId:{
//         type:String,
//         required:true,
//     },
//     blogId : {
//         type: String,
//         unique : true,
//         required:true,
//     },

// },
//     {timestamps:true}

// );

// const Blog = mongoose.model("Blog",blogSchema)
// module.exports = Blog