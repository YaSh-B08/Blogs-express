const Blog = require("../models/blogSchema");
const Comment = require("../models/commentSchema");
const User = require("../models/userSchema");
const ShortUniqueId = require("short-unique-id");
const { randomUUID } = new ShortUniqueId({ length: 10 });
const {
  uploadImage,
  deleteImagefromCloudinary,
} = require("../utils/uploadImage");

// safe controllers

async function createBlog(req, res) {
  try {
    const creator = req.user;

    const { title, description } = req.body;
    const draft = (req.body.draft == "false" ? false : true);
    const { image, images } = req.files;

    const content = JSON.parse(req.body.content);
    const tags = JSON.parse(req.body.tags);

    if (!title) {
      return res.status(400).json({
        message: "Please fill title field",
      });
    }

    if (!description) {
      return res.status(400).json({
        message: "Please fill description field",
      });
    }

    if (!content) {
      return res.status(400).json({
        message: "Please add some content",
      });
    }

    //cloudinary wali prikriya shuru karo

    let imageIndex = 0;

    for (let i = 0; i < content.blocks.length; i++) {
      const block = content.blocks[i];
      if (block.type === "image") {
        const { secure_url, public_id } = await uploadImage(
          `data:image/jpeg;base64,${images[imageIndex].buffer.toString(
            "base64"
          )}`
        );

        block.data.file = {
          url: secure_url,
          imageId: public_id,
        };

        imageIndex++;
      }
    }

    const { secure_url, public_id } = await uploadImage(
      `data:image/jpeg;base64,${image[0].buffer.toString("base64")}`
    );

    const blogId =
      title.toLowerCase().split(" ").join("-") + "-" + randomUUID();
    // const blogId = title.toLowerCase().replace(/ +/g, '-')

    const blog = await Blog.create({
      description,
      title,
      draft,
      creator,
      image: secure_url,
      imageId: public_id,
      blogId,
      content,
      tags,
    });

    await User.findByIdAndUpdate(creator, { $push: { blogs: blog._id } });

    if (draft) {
      return res.status(200).json({
        message: "Blog Saved as Draft. You can public it from your profile",
        blog,
      });
    }

    return res.status(200).json({
      message: "Blog created Successfully",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function getBlogs(req, res) {
  try {
    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;

    const blogs = await Blog.find({ draft: false })
      .populate({
        path: "creator",
        select: "-password",
      })
      .populate({
        path: "likes",
        select: "email name",
      })
      .sort({ createdAt: -1 })// newest first
      .skip(skip)
      .limit(limit);

    const totalBlogs = await Blog.countDocuments({ draft: false });

    return res.status(200).json({
      message: "Blogs fetched Successfully",
      blogs,
      hasMore: skip + limit < totalBlogs,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function getBlog(req, res) {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findOne({ blogId })
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email username profilePic",
        },
      })
      .populate({
        path: "creator",
        select: "name email followers username profilePic",
      })
      .lean();

    async function populateReplies(comments) {
      for (const comment of comments) {
        let populatedComment = await Comment.findById(comment._id)
          .populate({
            path: "replies",
            populate: {
              path: "user",
              select: "name email username profilePic",
            },
          })
          .lean();

        comment.replies = populatedComment.replies;

        if (comment.replies && comment.replies.length > 0) {
          await populateReplies(comment.replies);
        }
      }
      return comments;
    }

    blog.comments = await populateReplies(blog.comments);

    if (!blog) {
      return res.status(404).json({
        message: "Blog Not found",
      });
    }
    return res.status(200).json({
      message: "Blog fetched Successfully",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function updateBlog(req, res) {
  try {
    const creator = req.user;

    const { id } = req.params;

    const { title, description } = req.body;

    const draft = (req.body.draft == "false" ? false : true);

    const content = JSON.parse(req.body.content);
    const tags = JSON.parse(req.body.tags);
    const existingImages = JSON.parse(req.body.existingImages);

    const blog = await Blog.findOne({ blogId: id });

    if (!blog) {
      return res.status(500).json({
        message: "Blog is not found",
      });
    }

    if (!(creator == blog.creator)) {
      return res.status(500).json({
        message: "You are not authorized for this action",
      });
    }

    let imagesToDelete = blog.content.blocks
      .filter((block) => block.type == "image")
      .filter(
        (block) => !existingImages.find(({ url }) => url == block.data.file.url)
      )
      .map((block) => block.data.file.imageId);

    if (imagesToDelete.length > 0) {
      await Promise.all(
        imagesToDelete.map((id) => deleteImagefromCloudinary(id))
      );
    }

    if (req.files.images) {
      let imageIndex = 0;

      for (let i = 0; i < content.blocks.length; i++) {
        const block = content.blocks[i];
        if (block.type === "image" && block.data.file.image) {
          const { secure_url, public_id } = await uploadImage(
            `data:image/jpeg;base64,${req.files.images[
              imageIndex
            ].buffer.toString("base64")}`
          );

          block.data.file = {
            url: secure_url,
            imageId: public_id,
          };

          imageIndex++;
        }
      }
    }

    // const updatedBlog = await Blog.updateOne(
    //   { _id: id },
    //   {
    //     title,
    //     description,
    //     draft,
    //   }
    // );

    if (req?.files?.image) {
      await deleteImagefromCloudinary(blog.imageId);
      const { secure_url, public_id } = await uploadImage(
        `data:image/jpeg;base64,${req?.files?.image[0]?.buffer?.toString(
          "base64"
        )}`
      );
      blog.image = secure_url;
      blog.imageId = public_id;
    }

    blog.title = title || blog.title;
    blog.description = description || blog.description;
    blog.draft = draft;
    blog.content = content || blog.content;
    blog.tags = tags || blog.tags;

    await blog.save();

    if (draft) {
      return res.status(200).json({
        message:
          "Blog Saved as Draft. You can again public it from your profile page",
        blog,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function deleteBlog(req, res) {
  try {
    const creator = req.user;
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(500).json({
        message: "Blog is not found",
      });
    }

    if (creator != blog.creator) {
      return res.status(500).json({
        message: "You are not authorized for this action",
      });
    }

    await deleteImagefromCloudinary(blog.imageId);

    await Blog.findByIdAndDelete(id);
    await User.findByIdAndUpdate(creator, { $pull: { blogs: id } });

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function likeBlog(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(500).json({
        message: "Blog is not found",
      });
    }

    if (!blog.likes.includes(user)) {
      await Blog.findByIdAndUpdate(id, { $push: { likes: user } });
      await User.findByIdAndUpdate(user, { $push: { likeBlogs: id } });
      return res.status(200).json({
        success: true,
        message: "Blog Liked successfully",
        isLiked: true,
      });
    } else {
      await Blog.findByIdAndUpdate(id, { $pull: { likes: user } });
      await User.findByIdAndUpdate(user, { $pull: { likeBlogs: id } });
      return res.status(200).json({
        success: true,
        message: "Blog DisLiked successfully",
        isLiked: false,
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function saveBlog(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(500).json({
        message: "Blog is not found",
      });
    }

    if (!blog.totalSaves.includes(user)) {
      await Blog.findByIdAndUpdate(id, { $set: { totalSaves: user } });
      await User.findByIdAndUpdate(user, { $set: { saveBlogs: id } });
      return res.status(200).json({
        success: true,
        message: "Blog has been saved",
        isLiked: true,
      });
    } else {
      await Blog.findByIdAndUpdate(id, { $unset: { totalSaves: user } });
      await User.findByIdAndUpdate(user, { $unset: { saveBlogs: id } });
      return res.status(200).json({
        success: true,
        message: "Blog Unsaved",
        isLiked: false,
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function searchBlogs(req, res) {
  try {
    const { search, tag } = req.query;

    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;

    //mongoDb query 
    let query;

    if (tag) {
      query = { tags: tag };
    } else {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      };
    }

    const blogs = await Blog.find(query, { draft: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "creator",
        select: "name email followers username profilePic",
      });
    if (blogs.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Make sure all words are spelled correctly.Try different keywords . Try more general keywords",
        hasMore: false,
      });
    }

    const totalBlogs = await Blog.countDocuments(query, { draft: false });

    return res.status(200).json({
      success: true,
      blogs,
      hasMore: skip + limit < totalBlogs,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

module.exports = {
  createBlog,
  deleteBlog,
  getBlog,
  getBlogs,
  updateBlog,
  likeBlog,
  saveBlog,
  searchBlogs,
};







// const Blogs = require("../models/blogSchema");
// const User = require("../models/userSchema");
// const Comments = require("../models/commentSchema");
// const { verifyJWT } = require("../utils/generateTokens");
// const {
//   uploadImageToCloudinary,
//   deleteImageFromCloudinary,
// } = require("../utils/imageActions");
// const fs = require("fs");
// const {ShortUniqueId} = require("short-unique-id");
// const path = require("path");


// async function createBlog(req, res) {
//   try {
//   const creator = req.user;
//   const { title, description, draft } = req.body;
//   // const image = req.file;
//   const {image, images} = req.files;
//   const content = JSON.parse(req.body.content);
  
//   let imageIndex =0;
//   for(let i = 0; i<content.blocks.length; i++){
//     const block = content.blocks[imageIndex];
//     if(block.type === "image"){
//       const {secure_url,public_id} = await uploadImageToCloudinary(
//         `data:image/jpeg;;base64,${images[imageIndex].buffer.toString('base64')}`
//       );

//       block.data.file ={
//         url:secure_url,
//         imageId : public_id,
//       };
//       imageIndex++ ;
//     }
//   }

//   const { secure_url ,public_id } = await uploadImageToCloudinary(
//     `data:image/jpeg;;base64,${image[0].buffer.toString('base64')}`
//   );



 
//     // if(!req.body.token){
//     //     return res.status(200).json({
//     //         succcess:false,
//     //         message:"Please Sign in"
//     //     })
//     // }


//     if (!title) {
//       return res.status(400).json({
//         success: false,
//         message: "Please enter the title",
//       });
//     }

//     if (!description) {
//       return res.status(400).json({
//         success: false,
//         message: "Please enter the description",
//       });
//     }

//     if (!content) {
//       return res.status(400).json({
//         success: false,
//         message: "Please add some content",
//       });
//     }

//     const findUser = await User.findById(creator);
//     if (!findUser) {
//       return res.status(400).json({
//         success: false,
//         message: "No user is present",
//         error: "User not found",
//       });
//     }





//     // const blogId = title.toLowerCase().replaceAll(" ","-");
//     const uid = new ShortUniqueId({ length: 10 });
//     const blogId = title.toLowerCase().split(" ").join("-") + "-" + uid();
    


//     // const blogId = title.toLowerCase().replace(/ +/g, '-');z

//     let newBlog = await Blogs.create({
//       title,
//       description,
//       draft,
//       creator,
//       image:secure_url,
//       imageId: public_id,
//       blogId
//     });

//     await User.findByIdAndUpdate(creator, { $push: { blogs: newBlog._id } });
//     return res.status(200).json({
//       success: true,
//       message: "Blog Created",
//       blog: newBlog,
//     });
//   } catch (error) {
//      console.log(error); 
//     res.status(500).json({
//       success: false,
//       message: "Error in router.post try",
//       error: error.message,
//     });
//   }
// }

// async function getBlog(req, res) {
//   try {
//     const blogs = await Blogs.find({ draft: false }).populate({
//       path: "comments",
//       populate: {
//         path: "user",
//         select: "name email",
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Blog List",
//       blogs: blogs,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Error in router.get try",
//       error: error.message,
//     });
//   }
// }

// async function getBlogById(req, res) {
//   try {
//     const {blogId} = req.params;
//     const blog = await Blogs.findOne({blogId})
//     .populate({
//       path: "comments",
//       populate: [
//         {
//         path: "user",
//         select: "name email",
//       },
//       {
//         path : "replies",
//         populate : {
//           path : "user",
//           select: "name email"
//         }
//       }
//     ]
//     }).populate({
//       path:"creator",
//       select : "name email"
//     }).lean();

//     async function populateReplies(comments){
//       for (const comment of comments){
//         let populatedComment = await Comment.findById(comment._id).populate({
//           path : "replies",
//           populate :{
//             path : "user",
//             select : " name email",
//           },
//         })
//         .lean();
//         comment.replies = populatedComment.replies;

//       if(comment.replies && comment.replies.length > 0){
//         await populateReplies(comment.replies)
//       }
//       }
//       return comment;
//     }

//     blog.comments = await populateReplies(blog.comments);

//     if (!blog) {
//       return res.status(404).json({
//         success: false,
//         message: "Blog not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Blog fetched",
//       blog: blog,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error in router.get try",
//       error: error.message,
//     });
//   }
// }

// async function deleteBlog(req, res) {
//   try {
//     const creator = req.user;

//     const { id } = req.params;

//     // Find the user by ID and exclude the password field
//     const user = await User.findById(creator).select("-password");
//     const blog = await Blogs.findById(id);

//     if (!blog) {
//       return res.status(400).json({
//         success: false,
//         message: "Blog does not exist.",
//       });
//     }

//     // Check if the user is the creator of the blog
//     if (!blog.creator.equals(creator)) {
//       return res.status(400).json({
//         success: false,
//         message: "You are not the creator of this blog",
//       });
//     }

//     await Blogs.findByIdAndDelete(id);
//     await deleteImageFromCloudinary(blog.imageId);

//     // Remove the blog ID from the user's blogs array
//     await User.findByIdAndUpdate(creator, { $pull: { blogs: id } });

//     return res.status(200).json({
//       success: true,
//       message: "Blog Deleted!",
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error in router.delete try",
//       error: error.message,
//     });
//   }
// }

// async function patchBlog(req, res) {
//   try {
//     const creator = req.user;
//     const { title, description, draft } = req.body;
//     const { id } = req.params;
//     const image = req.files; 
//     const content = JSON.parse(req.body.content);
//     const existingImages = JSON.parse(req.body.existingImages);


//     // Find the user by ID and exclude the password field
//     const user = await User.findById(creator).select("-password");
//     const blog = await Blogs.findOne({blogId : id});


    

//     if (!blog) {
//       return res.status(400).json({
//         success: false,
//         message: "Blog does not exist.",
//       });
//     }

//     // Check if the user is the creator of the blog
//     if (!blog.creator.equals(creator)) {
//       return res.status(400).json({
//         success: false,
//         message: "You are not the creator of this blog",
//       });
//     }

//     let imagesToDelete = blog.content.blocks.filter((block) => block.type == "image").filter((block) => !existingImages.fnd(({url}) => url =block.data.file.url)).map((block) => block.data.file.imageId);

//     if(imagesToDelete.length >0){
//       await Promise.all(
//         imagesToDelete.map((id) => deleteImageFromCloudinary(id))
//       )
//     }

//     if(req.files.images){
//       let imageIndex =0;
//     for(let i = 0; i<content.blocks.length; i++){
//     const block = content.blocks[imageIndex];
//     if(block.type === "image" && block.data.files.image){
//       const {secure_url,public_id} = await uploadImageToCloudinary(
//         `data:image/jpeg;;base64,${images[imageIndex].buffer.toString('base64')}`
//       );

//       block.data.file ={
//         url:secure_url,
//         imageId : public_id,
//       };
//       imageIndex++ ;
//     }
//   }
//     }    

//     if(req?.files?.image){
//       await deleteImageFromCloudinary(blog.image);
//       const {secure_url,public_id} = await uploadImageToCloudinary(`data:image/jpeg;;base64,${req?.files?.image[0].buffer?.toString('base64')}`);

//       blog.image = secure_url;
//       blog.imageId = public_id;
//     }
//     blog.title = title || blog.title;
//     blog.description = description || blog.description;
//     blog.draft = draft || blog.draft;
//     blog.content = content || blog.content;
    

//     const updatedBlog = await blog.save();

//     return res.status(200).json({
//       success: true,
//       message: "Blog Updated!",
//       blog: updatedBlog,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error in router.patch try",
//       error: error.message,
//     });
//   }
// }

// async function likeBlog(req, res) {
//   try {
//     const creator = req.user;
//     const { id } = req.params;

//     const blog = await Blogs.findById(id);

//     if (!blog) {
//       return res.status(400).json({
//         success: false,
//         message: "Blog does not exist.",
//       });
//     }

//     if (!blog.likes.includes(creator)) {
//       await Blogs.findByIdAndUpdate(id, { $push: { likes: creator } });
//       return res.status(200).json({
//         success: true,
//         message: "Liked",
//         isLiked : true,
//       });
//     } else {
//       await Blogs.findByIdAndUpdate(id, { $pull: { likes: creator } });
//       return res.status(200).json({
//         success: true,
//         message: "Unliked",
//         isLiked : false,
//       });
//     }
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error in router.like try",
//       error: error.message,
//     });
//   }
// }


// module.exports = {
//   createBlog,
//   getBlog,
//   getBlogById,
//   deleteBlog,
//   patchBlog,
//   likeBlog,
// };


