
import './App.css'
import Sidebar from './Sidebar.jsx'
import ChatWindow from './ChatWindow.jsx'
import { MyContext } from './MyContext.jsx'
import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid';
import {BrowserRouter,Routes,Route,Navigate} from "react-router-dom"
import Login from "./Login.jsx"
import Register from "./Register.jsx"
import ProtectedRoute from './ProtectedRoute.jsx'

function App() {
  const [prompt,setPrompt]=useState("");
  const [reply,setReply]=useState(null);
  const [currentThread,setCurrentThread]=useState(uuidv4());
  const [newChat,setNewchat]=useState(true);
  const [prevChat,setPrevchat]=useState([]);
  const [allThread,setAllThread]=useState([]);
  const [authToken, setAuthToken] = useState(
    sessionStorage.getItem("chatlyToken") || ""
  );
  const [user,setUser]=useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const providerValues={
    prompt,setPrompt,
    reply,setReply,
    currentThread,setCurrentThread,
    newChat,setNewchat,
    prevChat,setPrevchat,
    allThread,setAllThread,
    authToken,setAuthToken,
    user,setUser
  }

  return (

    <>
    <BrowserRouter>
      <MyContext.Provider value={providerValues}>
        <Routes>
          <Route path="/" element={
              <ProtectedRoute>
                  <div className="main">
                      <div className="main">

                          <button
                              className="mobile-menu-btn"
                              onClick={() => setSidebarOpen(true)}
                          >
                              <i className="fa-solid fa-bars"></i>
                          </button>

                          {sidebarOpen && (
                              <div
                                  className="sidebar-overlay"
                                  onClick={() => setSidebarOpen(false)}
                              ></div>
                          )}

                          <Sidebar
                              isOpen={sidebarOpen}
                              onClose={() => setSidebarOpen(false)}
                          />

                          <ChatWindow />

                      </div>
                  </div>
              </ProtectedRoute>
          } />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </MyContext.Provider>
    </BrowserRouter>
      
     

   </>
  )
}

export default App
