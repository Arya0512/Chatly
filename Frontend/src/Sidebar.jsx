
import './Sidebar.css'
import { useContext, useEffect,useState } from 'react'
import { MyContext } from './MyContext'
import { v1 as uuidv1 } from "uuid"
import chatlyLogo from "./assets/Chatly.png";

function Sidebar({isOpen,onClose}) {

    const {
        allThread,
        setAllThread,
        currentThread,
        setNewchat,
        setPrevchat,
        setPrompt,
        setReply,
        setCurrentThread,
        authToken
    } = useContext(MyContext);

    const [editingThreadId, setEditingThreadId] = useState(null);
    const [editedTitle, setEditedTitle] = useState("");
    const[activeMenu,setActiveMenu]=useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    

    const startRename = (thread) => {
    setEditingThreadId(thread.threadId);
    setEditedTitle(thread.title);
    setActiveMenu(null);
    };

    const getallthreads = async () => {
        console.log("Auth token:", authToken);

        if (!authToken) return;

        try {
            const response = await fetch(
                "https://chatly-0bm6.onrender.com/api/thread",
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch threads");
            }

            const res = await response.json();

            const filteredData = res.map(thread => ({
                threadId: thread.threadId,
                title: thread.title,
                isPinned:thread.isPinned?? false
            }));

            setAllThread(filteredData);

        } catch (err) {
            console.log(err);
        }
    }


    useEffect(() => {
        getallthreads();
    }, [currentThread, authToken]);


   const createNewChat = () => {
        setNewchat(true);
        setPrompt("");
        setReply(null);
        setCurrentThread(uuidv1());
        setPrevchat([]);
        setActiveMenu(null);
        onClose();
    };


    const changeThread = async (newThread) => {

        setCurrentThread(newThread);

        try {
            const response = await fetch(
                `https://chatly-0bm6.onrender.com/api/thread/${newThread}`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch conversation");
            }

            const res = await response.json();

            setNewchat(false);
            setPrevchat(res);
            setReply(null);

        } catch (err) {
            console.log(err);
        }
        onClose();
    }



    const deleteThread = async (threadId) => {

        try {
            const response = await fetch(
                `https://chatly-0bm6.onrender.com/api/thread/${threadId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete thread");
            }

            const res = await response.json();
            console.log(res);

            setAllThread(prev =>
                prev.filter(thread => thread.threadId !== threadId)
            );

            if (threadId === currentThread) {
                createNewChat();
            }

        } catch (err) {
            console.log(err);
        }
    }
    const saveRename = async (threadId) => {
        const title = editedTitle.trim();

        if (!title) return;

        try {
            const response = await fetch(
                `https://chatly-0bm6.onrender.com/api/thread/${threadId}/rename`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        title: title
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to rename chat");
            }

            setAllThread(prev =>
                prev.map(thread =>
                    thread.threadId === threadId
                        ? { ...thread, title: data.title }
                        : thread
                )
            );

            setEditingThreadId(null);
            setEditedTitle("");

        } catch (error) {
            console.log("Rename error:", error);
        }
    };
    const togglePin = async (threadId) => {
        const thread = allThread.find(
            (thread) => thread.threadId === threadId
        );

        const nextPinned = !thread.isPinned;

        try {
            const response = await fetch(
                `https://chatly-0bm6.onrender.com/api/thread/${threadId}/pin`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        isPinned: nextPinned
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update pin");
            }

            setAllThread((prev) =>
                prev.map((item) =>
                    item.threadId === threadId
                        ? { ...item, isPinned: data.isPinned }
                        : item
                )
            );

            setActiveMenu(null);

        } catch (error) {
            console.log("Pin error:", error);
        }
    };
    const sortedThreads = [...allThread].sort((a, b) => {
        return Number(b.isPinned) - Number(a.isPinned);
    });


    return (
        <section className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

            <button className='new-chat-btn' onClick={createNewChat}>
                <img
                    src={chatlyLogo}
                    alt="Chat Icon"
                    className='logo'
                />
                <span>
                    <i className="fa-regular fa-pen-to-square"></i>
                </span>
            </button>

            <ul className="history">

                {
                    sortedThreads.map((thread, idx) => (
                        <li
                            key={thread.threadId}
                            onClick={() => changeThread(thread.threadId)}
                            className={
                                thread.threadId === currentThread
                                    ? "highlighted"
                                    : ""
                            }
                        >
                            {editingThreadId === thread.threadId ? (
                                <input
                                    type="text"
                                    value={editedTitle}
                                    autoFocus
                                    onChange={(e) => setEditedTitle(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => {
                                        e.stopPropagation();

                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            saveRename(thread.threadId);
                                        }

                                        if (e.key === "Escape") {
                                            setEditingThreadId(null);
                                            setEditedTitle("");
                                        }
                                    }}
                                />
                            ) : (
                                <span className="chat-title">
                                    {thread.title}
                                    {thread.isPinned && (
                                        <i className="fa-solid fa-thumbtack pin-icon"></i>
                                    )}
                                </span>
                            )}
                                                        
                                <button
                                    className="three-dot-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenu(
                                            activeMenu===thread.threadId?
                                            null:thread.threadId
                                        )
                                    }}
                                >
                                    <i className="fa-solid fa-ellipsis"></i>
                                </button>
                                {activeMenu === thread.threadId && (
                                    <div className="chat-menu">

                                        <p onClick={(e)=>{
                                            e.stopPropagation();
                                            startRename(thread);
                                        }}>
                                            <i className="fa-regular fa-pen-to-square"></i>
                                            Rename
                                        </p>

                                        <p onClick={(e)=>{
                                            e.stopPropagation();
                                            togglePin(thread.threadId);
                                        }}>
                                            <i className="fa-solid fa-thumbtack"></i>
                                            {thread.isPinned?
                                                "Unpin"
                                                : "Pin chat"}
                                        </p>

                                        <p className="delete-option" onClick={(e)=>{
                                            e.stopPropagation(),
                                            setDeleteConfirm(thread.threadId);
                                            setActiveMenu(null);

                                        }}>
                                            <i className="fa-regular fa-trash-can"></i>
                                            Delete
                                        </p>

                                    </div>
                                )}
                            </li>
                    ))
                }

            </ul>

            <div className='sign'>
                <p>By Arya &hearts;</p>
            </div>
            {deleteConfirm && (
                <div className="delete-confirm-overlay">
                    <div className="delete-confirm-box">
                        <h3>Delete chat?</h3>
                        <p>This chat will be permanently deleted. This action cannot be undone.</p>

                        <div className="delete-confirm-buttons">
                            <button onClick={() => setDeleteConfirm(null)}>
                                Cancel
                            </button>

                            <button
                                className="confirm-delete-btn"
                                onClick={() => {
                                    deleteThread(deleteConfirm);
                                    setDeleteConfirm(null);
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </section>
    )
}

export default Sidebar;
