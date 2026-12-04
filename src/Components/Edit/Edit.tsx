// import React, { useState } from "react";
// import "./Edit.css"
// import Topbar from "../Topbar/TopBar";
// import axios from "axios";

// const NAV = [
//   { label: "Home", active: false },
//   { label: "New Article", active: true },
//   { label: "Settings", active: false },
// ];

// function TagPill({ tag, onRemove }) {
//   return (
//     <span className="tag-pill">
//       {tag}
//       <button
//         onClick={onRemove}
//         className="tag-remove"
//         aria-label={`${tag} Delete tag`}
//       >
//         ×
//       </button>
//     </span>
//   );
// }

// export default function App() {
//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [body, setBody] = useState("");
//   const [tagInput, setTagInput] = useState("");
//   const [tags, setTags] = useState([]);
//   const [published, setPublished] = useState(false);

//   const addTag = () => {
//     const t = tagInput.trim().replace(/,+$/, "");
//     if (t && !tags.includes(t)) setTags([...tags, t]);
//     setTagInput("");
//   };

//   const handlePublish = () => {
//     if (!title.trim()) return;
//     setPublished(true);
//     setTimeout(() => setPublished(false), 2500);


//      axios.post(
//         "http://192.168.0.112:3000/articles",
//         {
//           // article: {
//           //   title: title,
//           //   description: description,
//           //   body: body,
//           //   tagList:tags
//           // }


//             article: { title:title, description: description, body: body, tagList: tags },
//           },
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//           },

//         }


//       ).then((res) =>{
//         if(res.status === 201){
//           localStorage.setItem("TOKEN_INFORMATION",res.data.token);
//           alert('Settings have been successfully updated!');

//         }
//       }).catch((err) =>{
//         //console.log("NO====>>>",err);
//       });
//   };

//   return (
//     <>

//       <div className="page">
//         {/* Navbar */}
//         {/* <header className="navbar">
//           <nav className="navbar-inner">
//             <a href="#" className="logo">Conduit</a>
//             <div className="nav-links">
//               {NAV.map((item) => (
//                 <a
//                   key={item.label}
//                   href="#"
//                   className={`nav-link${item.active ? " active" : ""}`}
//                 >
//                   {item.label}
//                 </a>
//               ))}
//               <div className="user-badge">
//                 <div className="avatar">F</div>
//                 <span className="username">Felix Max</span>
//               </div>
//             </div>
//           </nav>
//         </header> */}
//         <Topbar state="1"/>

//         {/* Editor */}
//         <main className="editor">
//           <div className="editor-card">
//             <div className="editor-form">
//               <input
//                 className="input title"
//                 placeholder="Article Title"
//                 value={title}
//                 onChange={(e) => setTitle(e.target.value)}
//               />
//               <input
//                 className="input"
//                 placeholder="What's this article about?"
//                 value={description}
//                 onChange={(e) => setDescription(e.target.value)}
//               />
//               <textarea
//                 className="textarea"
//                 placeholder="Write your article (in markdown)"
//                 value={body}
//                 onChange={(e) => setBody(e.target.value)}
//               />

//               {/* Tags */}
//               <div className="tag-box">
//                 {tags.map((tag) => (
//                   <TagPill
//                     key={tag}
//                     tag={tag}
//                     onRemove={() => setTags(tags.filter((t) => t !== tag))}
//                   />
//                 ))}
//                 <input
//                   className="tag-input"
//                   placeholder="Enter tags"
//                   value={tagInput}
//                   onChange={(e) => setTagInput(e.target.value)}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter" || e.key === ",") {
//                       e.preventDefault();
//                       addTag();
//                     } else if (e.key === "Backspace" && !tagInput && tags.length) {
//                       setTags(tags.slice(0, -1));
//                     }
//                   }}
//                   onBlur={addTag}
//                 />
//               </div>

//               {/* Actions */}
//               <div className="actions">

//                 <button
//                   onClick={handlePublish}
//                   disabled={!title.trim()}
//                   className="publish-btn"
//                 >
//                   {published ? "OK" : "Publish Article"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>
//     </>
//   );
// }


import React, { useState, useCallback } from "react";
import "./Edit.css";
import Topbar from "../Topbar/TopBar";
import Notification from "../Notification/Notification";
import axios from "axios";

function TagPill({ tag, onRemove }) {
  return (
    <span className="tag-pill">
      {tag}
      <button
        type="button"
        onClick={onRemove}
        className="tag-remove"
        aria-label={`${tag} Delete tag`}
      >
        ×
      </button>
    </span>
  );
}

export default function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [body, setBody] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [published, setPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
  });

  const showToast = useCallback((type, title, message = "") => {
    setToast({ open: true, type, title, message });
  }, []);

  const closeToast = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }));
  }, []);

  const addTag = () => {
    const t = tagInput.trim().replace(/,+$/, "");
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  const handlePublish = () => {
    if (!title.trim() || isPublishing) return;

    setIsPublishing(true);
    const token = localStorage.getItem("TOKEN_INFORMATION");

    axios
      .post(
        "http://192.168.0.112:3000/articles",
        {
          article: {
            title,
            description,
            body,
            tagList: tags,
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      )
      .then((res) => {
        if (res.status === 200 || res.status === 201) {
          if (res.data?.token) {
            localStorage.setItem("TOKEN_INFORMATION", res.data.token);
          }
          setPublished(true);
          setTimeout(() => setPublished(false), 2500);
          showToast(
            "success",
            "Article Published",
            "Your article has been published successfully."
          );
        } else {
          showToast(
            "warning",
            "Unexpected Response",
            `Server responded with status ${res.status}.`
          );
        }
      })
      .catch((err) => {
        showToast(
          "error",
          "Publish Failed",
          err.response?.data?.message ||
          err.message ||
          "Failed to publish article."
        );
      })
      .finally(() => {
        setIsPublishing(false);
      });
  };

  return (
    <>
      <div className="page">
        <Topbar state="1" />

        {/* Editor */}
        <main className="editor">
          <div className="editor-card">
            <div className="editor-form">
              <input
                className="input title"
                placeholder="Article Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <input
                className="input"
                placeholder="What's this article about?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <textarea
                className="textarea"
                placeholder="Write your article (in markdown)"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />

              {/* Tags */}
              <div className="tag-box">
                {tags.map((tag) => (
                  <TagPill
                    key={tag}
                    tag={tag}
                    onRemove={() => setTags(tags.filter((t) => t !== tag))}
                  />
                ))}
                <input
                  className="tag-input"
                  placeholder="Enter tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag();
                    } else if (e.key === "Backspace" && !tagInput && tags.length) {
                      setTags(tags.slice(0, -1));
                    }
                  }}
                  onBlur={addTag}
                />
              </div>

              {/* Actions */}
              <div className="actions">
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={!title.trim() || isPublishing}
                  className="publish-btn"
                >
                  {isPublishing ? "Publishing..." : published ? "OK" : "Publish Article"}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Notification
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={3200}
        onClose={closeToast}
      />
    </>
  );
}