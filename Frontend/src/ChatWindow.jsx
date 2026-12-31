
import './ChatWindow.css'
import Chat from "./Chat.jsx"
import { MyContext } from './MyContext.jsx'
import { useState, useContext,useEffect } from 'react'
import { RingLoader } from "react-spinners";
import { useNavigate } from 'react-router-dom';


function ChatWindow() {
    const navigate=useNavigate();

    const {
        prompt,
        setPrompt,
        reply,
        setReply,
        currentThread,
        setAllThread,
        setCurrentThread,
        prevChat,
        setPrevchat,
        setNewchat,
        authToken,setAuthToken,
        setUser,user
    } = useContext(MyContext);

    const [loading, setLoading] = useState(false);
    const [showProfile, setShowProfile] = useState(false);


    const getReply = async () => {

        if (!prompt.trim() || loading) return;

        if (!authToken) {
            console.log("Please login first");
            return;
        }

        const userMessage = prompt.trim();

        setLoading(true);
        setNewchat(false);

        const option = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`
            },
            body: JSON.stringify({
                message: userMessage,
                threadId: currentThread
            })
        };

        try {

            const response = await fetch(
                "https://chatly-0bm6.onrender.com/api/chat",
                option
            );

            const res = await response.json();

            if (!response.ok) {
                throw new Error(res.error || res.message || "Failed to get response");
            }

            console.log(res);

            setReply(res.reply);

            setPrevchat(prevChat => [
                ...prevChat,
                {
                    role: "user",
                    content: userMessage
                },
                {
                    role: "assistant",
                    content: res.reply
                }
            ]);

            setPrompt("");

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }
    };
    const handleLogout = () => {
    
        sessionStorage.removeItem("chatlyToken");
        setAuthToken("");
    
        setAllThread([]);
        setPrevchat([]);
        setPrompt("");
        setReply(null);

        setShowProfile(false);
        setUser(null);
        setNewchat(true)


        navigate("/login");
    };
    const getUser=async()=>{
        try{
            const response=await fetch("https://chatly-0bm6.onrender.com/api/auth/me",{
                    method:"GET",
                    headers:{
                        Authorization:`Bearer ${authToken}`
                    }
                })
            
            if(!response.ok){
                throw new Error("failed to fetch user")
            }
            const data=await response.json();
            console.log("User Data:", data);
            setUser(data.user)
        } catch (err) {
        console.log(err);
    }
};
    useEffect(() => {
        if (authToken) {
            getUser();
        }
    }, [authToken]);

    return (
        <div className='chat-window'>

            <div className='navbar'>
                <span>
                    Chatly <i className="fa-solid fa-chevron-down"></i>
                </span>

                <div className='userIconDiv'>

                    <span
                        className='userIcon'
                        onClick={() => setShowProfile(!showProfile)}
                    >
                        <i className="fa-solid fa-user"></i>
                    </span>

                    {showProfile && (
                        <div className="profile-menu">

                            <div className="profile-header">
                                <div className="profile-avatar">
                                    <i className="fa-solid fa-user"></i>
                                </div>

                                <div className="profile-info">
                                    <h4>{user?.name || "User"}</h4>
                                    <p>{user?.email || ""}</p>
                                </div>
                            </div>

                            <div className="profile-divider"></div>

                            <div className="profile-option">
                                <i className="fa-solid fa-gear"></i>
                                <span>Settings</span>
                            </div>

                            <div className="profile-option">
                                <i className="fa-solid fa-crown"></i>
                                <span>Upgrade</span>
                            </div>

                            <div className="profile-divider"></div>

                            <div
                                className="profile-option logout-option"
                                onClick={handleLogout}
                            >
                                <i className="fa-solid fa-right-from-bracket"></i>
                                <span>Logout</span>
                            </div>

                        </div>
                    )}

                </div>
            </div>

            <Chat />

            <RingLoader color="#8B5CF6" loading={loading} />

            <div className='chatInput'>

                <div className='inputBox'>

                    <input
                        placeholder='Ask anything'
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') getReply();
                        }}
                    />

                    <div id="submit" onClick={getReply}>
                        <i className="fa-solid fa-paper-plane"></i>
                    </div>

                </div>

                <p className='info'>
                    Chatly can make mistakes. Check important info. See Cookie Preferences
                </p>

            </div>

        </div>
    )
}

export default ChatWindow;
