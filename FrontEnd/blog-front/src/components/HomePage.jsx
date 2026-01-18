import React, { useState } from "react";
import { useSelector } from "react-redux";
import DisplayBlogs from "./DisplayBlogs";
import usePagination from "../hooks/usePagination";
import { Link } from "react-router-dom";

function HomePage() {
  const [page, setPage] = useState(1);
  const { token, id: userId } = useSelector((state) => state.user);

  const { blogs, hasMore, isLoading } = usePagination("blogs", {}, 4, page);

  return (
    <div className=" w-full  lg:w-[80%] 2xl:w-[60%] mx-auto flex  px-5 ">
      {!isLoading ? (
        <>
          <div className="w-full md:w-[65%] md:pr-10">
            {blogs.length > 0 && <DisplayBlogs blogs={blogs} />}
            {hasMore && (
              <button
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-3xl mx-auto bg-blue-500 text-white px-7 py-2"
              >
                Load more
              </button>
            )}
          </div>
          <div className=" hidden md:block w-[30%] border-l pl-10 min-h-[calc(100vh_-_70px)] ">
            <div className="">
              <h1 className="text-xl font-semibold mb-4">Recommended topics</h1>
              <div className="flex flex-wrap">
                {["React", "Node js", "Code Thread", "Mern", "Express"].map(
                  (tag, index) => (
                    <Link key={index} to={`/tag/${tag}`}>
                      <div
                        key={index}
                        className="m-1 cursor-pointer bg-gray-200 text-black  hover:text-white hover:bg-blue-500 rounded-full px-5 py-2 flex justify-center items-center"
                      >
                        <p>{tag}</p>
                      </div>
                    </Link>
                  )
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex justify-center items-center w-full h-[calc(100vh-500px)]">
          <span className="loader"></span>
        </div>
      )}
    </div>
  );
}

export default HomePage;


// import React, { useState,useEffect } from 'react'
// import axios from 'axios'
// import { Link } from 'react-router-dom'
// import { formatDate } from '../../utils/formatDate'

// const HomePage = () => {
    
//     const[blogs,setBlogs] = useState([])

//     useEffect(() => {
//       fetchBlogs()
//     }, [])

//     async function fetchBlogs(){
//         let res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/blogs`)
//         setBlogs(res.data.blogs)
//     }
    

//   return (
//     <div className=' w-[50%] mx-auto flex bg-gray-100  '>
//         {
//         blogs.map(blog => (        
//             <Link to={"/blog/" + blog.blogId}>
//         <div key={blog._id} className='flex my-1 w-full justify-between'>


//             <div className='w-[68%] flex flex-col gap-2'>
//                 <div className='flex gap-2'>
//                     <img src="" alt="" />
//                     <p>{blog.creator.name}</p>
//                 </div>

//                 <h2 className='text-2xl font-bold text-black'>{blog.title}</h2>

//                 <h4 className='line-clamp-2'>{blog.description}</h4>

//                 <div className='flex gap-5'>
//                     <p>{formatDate(blog.createdAt)}</p>
                    
//          <div className='flex  gap-7'>
  
//           <div className='cursor-pointer flex gap-2 '>
           
//           <i className="fi fi-sr-thumbs-up text-blue-600 mt-1 text-xl"></i>
          
//           <i className="fi     fi-br-social-network text-lg mt-1"></i>
           
//            <p className='mt-1 text-lg'>{blog.likes.length}</p>
//           </div>

//           <div flex mt-4 gap-7>
//          <i className=" text-lg fi fi-ts-hands-clapping"></i>
//          <p className='mt-1 text-lg'>{blog.comments.length} </p>

//           </div>
        

//             </div>

//             </div>
//             </div>

//             <div className='w-[30%]  flex'>
//             <img className='' src={blog.image} alt="blog-tb" />
//             </div>
       
//         </div>
//             </Link>
//         )
//         )
//     }
//     </div>
//   );
// }

// export default HomePage
