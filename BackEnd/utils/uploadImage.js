const cloudinary = require("cloudinary").v2;

async function uploadImage(imagePath) {
  try {
    const result = await cloudinary.uploader.upload(imagePath, {
      folder: "blog app",
    });

    return result;
  } catch (error) {
    console.log(error);
  }
}

async function deleteImagefromCloudinary(imageId) {
  try {
    await cloudinary.uploader.destroy(imageId);
  } catch (error) {
    console.log(error);
  }
}

module.exports = { uploadImage, deleteImagefromCloudinary };


// const cloudinaryConfig = require("../config/cloudinaryConfig");

// const cloudinary = require("cloudinary").v2;

// async function uploadImageToCloudinary(imagePath){
//     try{

       
    
//         const result = await cloudinary.uploader.upload(imagePath,{
//             folder:"blog app"}
//         )

//         return result;
//     }
//     catch(error){
//         console.log(error);
//     }
// }

// async function deleteImageFromCloudinary(imageId) {
//     try {
//         await cloudinary.uploader.destroy(imageId);
//     } catch (error) {
//         console.log(error)
//     }
// }

// module.exports = {uploadImageToCloudinary,deleteImageFromCloudinary}