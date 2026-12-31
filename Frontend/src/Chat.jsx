
import "./Chat.css"
import { useContext, useEffect, useState } from "react"
import { MyContext } from "./MyContext"
import ReactMarkdown from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import "highlight.js/styles/github-dark.css"

function Chat() {
    const { newChat, prevChat, reply } = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);

    const copyCode=async(code)=>{
        try{
            await navigator.clipboard.writeText(code);
            console.log("Code copied successfully !");

        }catch(err){
            console.log("failed to copy code:",err);
        }
    };
    const extractText = (element) => {
        if (typeof element === "string" || typeof element === "number") {
            return String(element);
        }

        if (Array.isArray(element)) {
            return element.map(extractText).join("");
        }

        if (element?.props?.children) {
            return extractText(element.props.children);
        }

        return "";
    };

    useEffect(() => {
        if (!reply) {
            setLatestReply(null);
            return;
        }

        if (!prevChat?.length) return;

        const contents = reply.split(" ");
        let idx = 0;

        setLatestReply("");

        const interval = setInterval(() => {
            setLatestReply(contents.slice(0, idx + 1).join(" "));

            idx++;

            if (idx >= contents.length) {
                clearInterval(interval);
            }
        }, 40);

        return () => clearInterval(interval);

    }, [reply, prevChat]);

    return (
        <>
            {newChat && <h1 className="start">Start a New Chat</h1>}

            <div className="chats">

                {prevChat?.slice(0, -1).map((chat, idx) => (
                    <div
                        className={chat.role === "user" ? "userDiv" : "chatlyDiv"}
                        key={idx}
                    >
                        {chat.role === "user" ? (
                            <p className="userMessage">{chat.content}</p>
                        ) : (
                            <ReactMarkdown rehypePlugins={[rehypeHighlight]}
                                components={{
                                    pre({children}){
                                        return(
                                            <div className="code-block">
                                                <div className="code-header">
                                                    <span>Code</span>

                                                    <button className="copy-btn" onClick={()=>{
                                                        const code = extractText(children);
                                                        copyCode(code);
                                                    }}>
                                                        <i className="fa-regular fa-copy"></i>
                                                            Copy code
                                                    </button>
                                                </div>
                                                <pre>{children}</pre>
                                            </div>
                                        );
                                    }
                                }}>
                                {chat.content}
                            </ReactMarkdown>
                        )}
                    </div>
                ))}

                {
                    prevChat.length > 0 && (
                        <div className="chatlyDiv" key="latest">
                            <ReactMarkdown
                                rehypePlugins={[rehypeHighlight]}
                                components={{
                                    pre({ children }) {
                                        return (
                                            <div className="code-block">
                                                <div className="code-header">
                                                    <span>Code</span>

                                                    <button
                                                        className="copy-btn"
                                                        onClick={() => {
                                                            const code = extractText(children);
                                                            copyCode(code);
                                                        }}
                                                    >
                                                        <i className="fa-regular fa-copy"></i>
                                                        Copy code
                                                    </button>
                                                </div>

                                                <pre>{children}</pre>
                                            </div>
                                        );
                                    }
                                }}
                            >
                                {latestReply === null
                                    ? prevChat[prevChat.length - 1].content
                                    : latestReply}
                            </ReactMarkdown>
                        </div>
                    )
                }
            </div>
        </>
    );
}

export default Chat;
