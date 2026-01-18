import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import store from "./utils/store.js";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
      <Toaster />
    </BrowserRouter>
  </Provider>
);


// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import {BrowserRouter} from "react-router-dom"
// import {toast,Toaster} from "react-hot-toast"
// import {Provider} from "react-redux"
// import store from '../utils/store.js'

// createRoot(document.getElementById('root')).render(

 
//     <Provider store={store}>
//      <BrowserRouter>
//        <Toaster/>
//        <App />
//      </BrowserRouter>
//    </Provider>



// )
