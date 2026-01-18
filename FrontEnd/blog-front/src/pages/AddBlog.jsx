import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import NestedList from "@editorjs/nested-list";
import Marker from "@editorjs/marker";
import Underline from "@editorjs/underline";
import Embed from "@editorjs/embed";
import ImageTool from "@editorjs/image";
import TextVariantTune from "@editorjs/text-variant-tune";
import { setIsOpen } from "../utils/commentSlice";
import { removeSelectedBlog } from "../utils/selectedBlogSlice";
import useLoader from "../hooks/useLoader";

function AddBlog() {
  const { id } = useParams();
  const editorjsRef = useRef(null);
  const [isLoading, startLoading, stopLoading] = useLoader();
  const formData = new FormData();

  //getting the token  from redux store state
  const { token } = useSelector((state) => state.user);

  //getting the blog data from redux store state
  const { title, description, image, content, draft, tags } = useSelector(
    (state) => state.selectedBlog
  );

  const [blogData, setBlogData] = useState({
    title: "",
    description: "",
    image: null,
    content: "",
    tags: [],
    draft: false,
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  async function handlePostBlog() {
    formData.append("title", blogData.title);
    formData.append("description", blogData.description);
    formData.append("image", blogData.image);
    formData.append("content", JSON.stringify(blogData.content));
    formData.append("tags", JSON.stringify(blogData.tags));
    formData.append("draft", blogData.draft);

    blogData.content.blocks.forEach((block) => {
      if (block.type === "image") {
        formData.append("images", block.data.file.image);
      }
    });

    try {
      startLoading();
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/blogs`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(res.data.message);
      navigate("/");
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      stopLoading();
    }
  }

  async function handleUpdateBlog() {
    let formData = new FormData();

    formData.append("title", blogData.title);
    formData.append("description", blogData.description);
    formData.append("image", blogData.image);

    formData.append("content", JSON.stringify(blogData.content));

    formData.append("tags", JSON.stringify(blogData.tags));
    formData.append("draft", blogData.draft);

    let existingImages = [];

    blogData.content.blocks.forEach((block) => {
      if (block.type === "image") {
        //user selected the image 
        if (block.data.file.image) {
          formData.append("images", block.data.file.image);
        } else {//the image existed already
          existingImages.push({
            url: block.data.file.url,
            imageId: block.data.file.imageId,
          });
        }
      }
    });

    formData.append("existingImages", JSON.stringify(existingImages));

    try {
      startLoading();
      const res = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/` + id,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(res.data.message);
      navigate("/");
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      stopLoading();
    }
  }

  async function fetchBlogById() {
    setBlogData({
      title: title,
      description: description,
      image: image,
      content: content,
      draft: draft,
      tags: tags,
    });
  }

  function initializeEditorjs() {
    editorjsRef.current = new EditorJS({
      holder: "editorjs",
      placeholder: "write something...",
      data: content,
      tools: {
        header: {
          class: Header,
          inlineToolbar: true,
          config: {
            placeholder: "Enter a header",
            levels: [2, 3, 4],
            defaultLevel: 3,
          },
        },
        List: {
          class: NestedList,
          config: {},
          inlineToolbar: true,
        },
        Marker: Marker,
        Underline: Underline,
        Embed: Embed,
        textVariant: TextVariantTune,
        image: {
          class: ImageTool,
          config: {
            uploader: {
              uploadByFile: async (image) => {
                return {
                  success: 1,

                  file: {
                    url: URL.createObjectURL(image),
                    image,
                  },
                };
              },
            },
          },
        },
      },
      tunes: ["textVariant"],
      onChange: async () => {
        let data = await editorjsRef.current.save();
        setBlogData((blogData) => ({ ...blogData, content: data }));
      },
    });
  }

  function handleKeyDown(e) {
    const tag = e.target.value.toLowerCase();

    if (e.code === "Space" || e.keyCode == "32") {
      e.preventDefault();
    }

    if ((e.code == "Enter" || e.keyCode == "13") && tag !== "") {
      if (blogData.tags.length >= 10) {
        e.target.value = "";
        return toast.error("You can add upto maximum 10 tags");
      }
      if (blogData.tags.includes(tag)) {
        e.target.value = "";
        return toast.error("This tag already added");
      }
      setBlogData((prev) => ({
        ...prev,
        tags: [...prev.tags, tag],
      }));
      e.target.value = "";
    }
  }

  function deleteTag(index) {
    const updatedTags = blogData.tags.filter(
      (_, tagIndex) => tagIndex !== index
    );
    setBlogData((prev) => ({ ...prev, tags: updatedTags }));
  }

  useEffect(() => {
    if (id) {
      fetchBlogById();
    }
  }, [id]);

  useEffect(() => {
    if (editorjsRef.current === null) {
      initializeEditorjs();
    }

    return () => {
      editorjsRef.current = null;
      dispatch(setIsOpen(false));
      if (
        window.location.pathname !== `/edit/${id}` &&
        window.location.pathname !== `/blog/${id}`
      ) {
        dispatch(removeSelectedBlog());
      }
    };
  }, []);

  return token == null ? (
    <Navigate to={"/signin"} />
  ) : (
    <div className=" p-5 w-full sm:w-[500px] lg:w-[1000px] mx-auto">
      <div className=" lg:flex lg:justify-between  gap-8">
        <div className=" lg:w-3/6">
          <h2 className="text-2xl font-semibold my-2">Image</h2>
          <label htmlFor="image" className=" ">
            {blogData.image ? (
              <img
                src={
                  typeof blogData.image == "string"
                    ? blogData.image
                    : URL.createObjectURL(blogData.image)
                }
                alt=""
                className="aspect-video object-cover border rounded-lg"
              />
            ) : (
              <div className=" bg-white border rounded-lg aspect-video opacity-50 flex justify-center items-center text-4xl">
                Select Image
              </div>
            )}
          </label>

          <input
            className="hidden"
            id="image"
            type="file"
            accept=".png, .jpeg, .jpg"
            onChange={(e) =>
              setBlogData((blogData) => ({
                ...blogData,
                image: e.target.files[0],
              }))
            }
          />
        </div>

        <div className=" lg:w-3/6">
          <div className="my-4">
            <h2 className="text-2xl font-semibold my-2">Title</h2>
            <input
              type="text"
              placeholder="title"
              onChange={(e) =>
                setBlogData((blogData) => ({
                  ...blogData,
                  title: e.target.value,
                }))
              }
              value={blogData.title}
              className="border focus:outline-none rounded-lg w-full p-2 placeholder:text-lg"
            />
          </div>

          <div className="my-4">
            <h2 className="text-2xl font-semibold my-2">Tags</h2>
            <input
              type="text"
              placeholder="tags"
              className="w-full p-3 rounded-lg border text-lg focus:outline-none"
              onKeyDown={handleKeyDown}
            />

            <div className="flex justify-between my-2">
              <p className="text-xs my1 opacity-60">
                *Click on Enter to add Tag
              </p>
              <p className="text-xs my1 opacity-60">
                {10 - blogData.tags.length} tags remaining
              </p>
            </div>

            <div className="flex flex-wrap">
              {blogData?.tags?.map((tag, index) => (
                <div
                  key={index}
                  className="m-2 bg-gray-200 text-black  hover:text-white hover:bg-blue-500 rounded-full px-7 py-2 flex gap-3 justify-center items-center"
                >
                  <p>{tag}</p>
                  <i
                    className="fi fi-sr-cross-circle mt-1 text-xl cursor-pointer"
                    onClick={() => deleteTag(index)}
                  ></i>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="my-4">
        <h2 className="text-2xl font-semibold my-2">Description</h2>
        <textarea
          type="text"
          placeholder="description"
          value={blogData.description}
          className=" h-[100px] resize-none w-full p-3 rounded-lg border text-lg focus:outline-none"
          onChange={(e) =>
            setBlogData((blogData) => ({
              ...blogData,
              description: e.target.value,
            }))
          }
        />
      </div>

      <div className="my-4">
        <h2 className="text-2xl font-semibold my-2">Draft</h2>
        <select
          value={blogData.draft}
          name=""
          id=""
          className="w-full p-3 rounded-lg border text-lg focus:outline-none"
          onChange={(e) =>
            setBlogData((prev) => ({
              ...prev,
              draft: e.target.value == "true" ? true : false,
            }))
          }
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      </div>

      <div className="my-4">
        <h2 className="text-2xl font-semibold my-2">Content</h2>
        <div id="editorjs" className="w-full"></div>
      </div>

      {!isLoading ? (
        <div>
          <button
            className="bg-blue-500 px-7 py-3 rounded-full  font-semibold text-white my-6 "
            onClick={id ? handleUpdateBlog : handlePostBlog}
          >
            {blogData.draft
              ? "Save as Draft"
              : (id
              ? "Update blog"
              : "Post blog")}
          </button>

          <button
            className={` mx-4 px-7 py-3 rounded-full text-white my-3 bg-black`}
            onClick={() => navigate(-1)}
          >
            Back
          </button>

        </div>
      ) : (
        <div className="flex justify-center items-center w-full h-[calc(100vh-500px)]">
          <span className="loader"></span>
        </div>
      )}
    </div>
  );
}

export default AddBlog;


// import React, { useRef } from 'react';
// import  { useEffect, useState } from 'react'
// import toast from 'react-hot-toast';
// import { useDispatch, useSelector } from 'react-redux';
// import { Navigate, useNavigate, useParams } from 'react-router-dom';
// import axios from 'axios';
// import EditorJS from '@editorjs/editorjs';
// import Header from "@editorjs/header";
// import List from "@editorjs/list";
// import NestedList from "@editorjs/nested-list";
// import CodeTool from "@editorjs/code";
// import Marker from "@editorjs/marker";
// import Underline from "@editorjs/underline";
// import Embed from "@editorjs/embed";
// import Raw from "@editorjs/embed";
// import TextVariantTune from "@editorjs/text-variant-tune";
// import ImageTool from "@editorjs/image"
// import { removeSelectedBlog } from '../../utils/selectedBlogSlice';

// const AddBlog = () => {
//   const {token} = useSelector(slice => slice.user);
//   const editorjsRef = useRef(null);
//   const {id}= useParams();
//   const {title,description,image,content} = useSelector(slice => slice.selectedBlog);
//   const formData = new FormData();

//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const [blogData, setBlogData] = useState({
//     title: '',
//     description: "",
//     image: null,
//   });

// async function handlePostBlog(e) {
//   e.preventDefault();
//   try {
//     formData.append("title", blogData.title);
//     formData.append("description", blogData.description);
   
//     formData.append("image", blogData.image);
//     formData.append("content", JSON.stringify(blogData.content));


//     blogData.content.blocks.forEach((block) =>{
//       if(block.type == "image"){
//         formData.append("images",block.data.file.image);
//       }
//     });
    

//     // if (blogData.image) {
//     //   formData.append("image", blogData.image);
//     // }

//     // console.log("Token being sent:", token);

//     const res = await axios.post(
//       `${import.meta.env.VITE_BACKEND_URL}/blogs`,
//       formData,
//       {
//         headers: {
//           "Content-Type": "multipart/form-data",
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );



//     toast.success(res.data.message);
//     navigate("/");
//   } catch (error) {
//     toast.error(error.response?.data?.message || "Error posting blog");
//   }
// }

//  async function handleUpdateBlog(e) {
//   e.preventDefault();
//   try {
//     const formData = new FormData();
//     formData.append("title", blogData.title);
//     formData.append("description", blogData.description);
//     formData.append("image", blogData.image);
//     formData.append("content", JSON.stringify(blogData.content));

//     // if (blogData.image) formData.append("image", blogData.image);

//     let existingImages = [];
//     blogData.content.blocks.forEach((block) =>{
//       if(block.type == "image" ){
//         if(block.data.file.image){
//          formData.append("images",block.data.file.image);
//       }else{
//         existingImages.push({
//           url:block.data.file.url,
//           imageId: block.data.file.imageId,
//         });
//       }
//     }
//     });

//     formData.append("existingImages",JSON.stringify(existingImages))

//     const res = await axios.patch(
//       `${import.meta.env.VITE_BACKEND_URL}/blogs/${id}`,
//       formData,
//       {
//         headers: {
//           "Content-Type": "multipart/form-data",
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );

//     toast.success(res.data.message);
//     navigate("/");
//   } catch (error) {
//     toast.error(error.response?.data?.message || "Error updating blog");
//   }
// }



//   async function fetchBlogById() {
//     try {
//         const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/blogs/${id}`);
//         const {title,description,image} = res.data.blog; 
//         setBlogData({
//           title:title,
//           description :description,
//           image : image,
//           content : content,
//         });
//     } catch (error) {
//       toast.error(error.response.data.message)
//     }
//   }
  
//   async function initializeEditorjs(){
//      editorjsRef.current = new EditorJs({
//     holder : "editorjs",
//     placeholder: "write something in here",
//     data: content,
//     tools: {
//       header : {
//         class:Header,
//         inlineToolbar : true,
//        config:{
//          placeholder : " enter a heading header",
//          levels : [2,3,4],
//          defaultLevel : 3
//        },
//       },
//       List : {
//         class : NestedList,
//         config : {

//         },
//         inlineToolbar : true
//       },
//       code : CodeTool,
//       Marker : Marker,
//       Underline : Underline,
//       Embed : Embed,
//       Raw: Raw,
//       textVariant: TextVariantTune,
//       image : {
//         class : ImageTool,
//         config : {
//           uploader: {
//             uploadByFile : async (image) => {
//               return {
//                 success: 1,
//                 file:{
//                   url : URL.createObjectURL(image),
//                   image,
//                 }
//               };
//             },
//           },
//         },
//       },
//      },
//     tunes:['textVariant'],

//     onChange : async () => {
//       let data = await editorjsRef.current.save();
//       editorjsRef.current = data ;
//       setBlogData((blogData) => ({...blogData , content :data}))
//     }
//   });
//   }


//   useEffect(() => {
//       if(id){ 
//          fetchBlogById()
//        }
//   }, [id]);

//   useEffect(()=> {
//     if(editorjsRef.current === null){
//       initializeEditorjs();
//     }

//   return () => {
//     editorjsRef.current = null;
//     dispatch(setIsOpen(false))
//       if(window.location.pathname !==  `/edit/${id}`
//           &&
//          window.location.pathname !== `/blog/${id}`
//         ){
//           dispatch(removeSelectedBlog())
//         }
    
//         }
    
//   }
//   )


//   if (!token) {
//     return <Navigate to="/signin" />;
//   }

//   return (
  
//     <form
//       className="flex flex-col gap-6 max-w-lg mx-auto mt-12 bg-blue-100 p-8 rounded-lg shadow"
//       onSubmit={id? handleUpdateBlog :handlePostBlog}
//     >
//       <div className="flex flex-col items-center gap-4">
//         <label htmlFor="" className="w-32 font-semibold text-gray-700">
//           Blogg's Title
//         </label>
//         <input
//           id="title"
//           type="text"
//           placeholder="Title"
//           className="flex-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
//           onChange={e => setBlogData(blogData => ({ ...blogData, title: e.target.value }))}
//           value={blogData.title}
//         />
//       </div>

//       <div className="flex flex-col items-center gap-4">
//         <label htmlFor="description" className="w-32 font-semibold text-gray-700">
//           Descripto
//         </label>
//         <textarea
//           id="description"
//           type="text"
//           placeholder="Description"
//           className="flex-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
//           onChange={e => setBlogData(blogData => ({ ...blogData, description: e.target.value }))}
//           value={blogData.description}
//         />
//       </div>

//       <div className="  flex flex-row items-center gap-4">
//         <h2 className='text-2xl font-semibold my-2'>Image</h2>
//         <label htmlFor="image" className="w-full font-semibold text-gray-700">
//           {blogData.image ? (<img src={typeof blogData.image === "string" ? blogData.image:
//             URL.createObjectURL(blogData.image)} alt='' className='aspect-video bg-rounded-lg object-cover ' />):(<div className=' flex items-center font-semibold justify-center bg-slate-100 bg-rounded-lg object-cover aspect-video'> upload image</div> )}
//         </label>

//         <input 
//           id="image"
//           type="file"
//           accept='.png, .jpeg , .jpg'
//           className="flex-1 hidden"
//           onChange={e => setBlogData(blogData => ({ ...blogData, image: e.target.files[0] }))}
//         />
//       </div>

//       <div className='my-4'>
//         <h2 className='text-2xl font-semibold my-2'> Content </h2>
//         <div className='min-h-[20px]' id='editorjs'></div>

//       </div>
      
//       <button
//         type="submit"
//         className="bg-blue-600 text-white rounded p-2 font-semibold hover:bg-blue-700 transition"
//       >
//         {id ? "Update Blog" : "Post Blog"}
//       </button>        
      
      


//     </form> 
   
//   );
// }

// export default AddBlog
