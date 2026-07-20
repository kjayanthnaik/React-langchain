// import { useState } from "react";

// function Ragchain() {
//   const [question, setQuestion] = useState("");
//   const [answer, setAnswer] = useState("");

//   const askQuestion = async () => {

//     const response = await fetch("http://127.0.0.1:8000/chat", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         question: question,
//         session_id: "user3",
//       }),
//     });

//     const data = await response.json();
//     console.log(data);

//     setAnswer(data.answer);
//   };

//   return (
//     <div style={{ padding: 40 }}>
//       <h1>RAG Chat App</h1>

//       <textarea
//         rows={5}
//         value={question}
//         onChange={(e) => setQuestion(e.target.value)}
//         placeholder="Ask something..."
//       />

//       <br /><br />

//       <button onClick={askQuestion}>
//         Ask
//       </button>

//       <h3>Answer:</h3>

//       <div style={{ whiteSpace: "pre-wrap" }}>
//         {answer}
//       </div>
//     </div>
//   );
// }

// export default Ragchain;
import { useEffect, useState } from "react";

function Ragchain() {
  const [question, setQuestion] = useState("");
  const [label, setLabel] = useState("");

  const [answer, setAnswer] = useState("");

  // const [sessionId, setSessionId] = useState(
  //   "e11b8b9e-3d03-4a5d-862d-9ca0104cc671",
  // );
  const [sessionId, setSessionId] = useState("");

  const [sessions, setSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [pdfFile, setPdfFile] = useState(null);
  // --------------------------------
  const uploadPdf = async () => {
    if (!pdfFile) {
      alert("Please select a PDF");
      return;
    }

    const formData = new FormData();
    formData.append("file", pdfFile);

    const response = await fetch("http://127.0.0.1:8000/upload-pdf", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    alert(data.message);
  };
  const createNewChat = async () => {
    const response = await fetch("http://127.0.0.1:8000/new-chat", {
      method: "POST",
    });

    const data = await response.json();

    setSessionId(data.session_id);

    setMessages([]);

    loadSessions();
  };

  const loadSessions = async () => {
    const response = await fetch("http://127.0.0.1:8000/sessions");

    const data = await response.json();

    setSessions(data);
  };
  // const loadHistory = async () => {
  //   const response = await fetch(`http://127.0.0.1:8000/history/${sessionId}`);

  //   const data = await response.json();

  //   console.log(data);

  //   setMessages(data);
  // };
  const loadSession = async (selectedSessionId) => {
    setSessionId(selectedSessionId);

    const response = await fetch(
      `http://127.0.0.1:8000/history/${selectedSessionId}`,
    );

    const data = await response.json();

    setMessages(data);
  };
  const deleteSession = async (selectedSessionId) => {
    await fetch(`http://127.0.0.1:8000/session/${selectedSessionId}`, {
      method: "DELETE",
    });

    if (sessionId === selectedSessionId) {
      setSessionId("");
      setMessages([]);
    }

    loadSessions();
  };
  const askQuestion = async () => {
    const response = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        question: question,
        session_id: sessionId,
      }),
    });

    const data = await response.json();

    console.log(data);

    setAnswer(data.answer);
    // await loadHistory();
    await loadSession(sessionId);
  };
  //   useEffect(() => {
  //   loadHistory();
  // }, []);
  console.log(sessionId, sessions);

  useEffect(() => {
    loadSessions();
  }, []);
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "Arial",
      }}
    >
      {/* SIDEBAR */}

      <div
        style={{
          width: "250px",
          borderRight: "1px solid #ccc",
          padding: "20px",
        }}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setPdfFile(e.target.files[0])}
        />

        <br />
        <br />

        <button
          onClick={uploadPdf}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Upload PDF
        </button>

        <br />
        <br />
        <button
          onClick={createNewChat}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
            cursor: "pointer",
          }}
        >
          + New Chat
        </button>

        <h3>Chats</h3>

        {sessions.map((session, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px",
              border: "1px solid #ddd",
              marginBottom: "10px",
              borderRadius: "5px",
            }}
          >
            <span
              onClick={() => loadSession(session)}
              style={{ cursor: "pointer", flex: 1 }}
            >
              Chat {index + 1}
            </span>

            <button
              onClick={() => deleteSession(session)}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
              }}
            >
              🗑️
            </button>
          </div>
        ))}
      </div>

      {/* MAIN CHAT AREA */}

      <div
        style={{
          flex: 1,
          padding: "40px",
          overflowY: "auto",
        }}
      >
        {/* CHAT HISTORY */}
        <h1>RAG Chat App</h1>
        <h3>Conversation</h3>

        <div
          style={{
            whiteSpace: "pre-wrap",
          }}
        >
          {messages.map((msg, index) => (
            <div
              key={index}
              style={{
                marginBottom: "20px",
                padding: "15px",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            >
              <b>{msg.role === "human" ? "You" : "AI"}</b>

              <div
                style={{
                  marginTop: "10px",
                }}
              >
                {msg.content}
              </div>
            </div>
          ))}
        </div>
        <hr
          style={{
            margin: "30px 0",
          }}
        />

        <p>Current Session:</p>

        <div
          style={{
            marginBottom: "20px",
            color: "gray",
          }}
        >
          {sessionId}
        </div>

        {/* QUESTION INPUT */}

        <textarea
          rows={5}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something..."
          style={{
            width: "100%",
            padding: "10px",
          }}
        />

        <br />
        <br />

        <button
          onClick={askQuestion}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Ask
        </button>
      </div>
    </div>
  );
}

export default Ragchain;
