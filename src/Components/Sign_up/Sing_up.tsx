import { useState } from "react";
import "./Sign_up.css";
import axios from "axios";
import Topbar from "../Topbar/TopBar";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function SignUpPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const isFormFilled =
    username.trim() !== "" && email.trim() !== "" && password.trim() !== "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormFilled) return;
    //console.log("Sign up:", { username, email, password });
  };

  const Post_Sign_up = () => {
    try {
      axios.post(
        "http://192.168.0.112:3000/users/signup",
        {
          username: username,
          email: email,
          password: password
        }
      ).then((res) => {
        if (res.status === 201) {

          localStorage.setItem("TOKEN_INFORMATION", res.data.token);
          localStorage.setItem("NAME", res.data.name);

          navigate("/Home");
        }
      }).catch((err) => {
        //console.log("NO====>>>",err);
      });
    } catch {

    }
  }

  return (
    <>
    <Topbar />
    <div className="signup-page">
      
      
      <main className="auth-container" >
        <h1 className="auth-title">Sign up</h1>
        <p className="auth-subtitle">
          <a href="signin" >
            Have an account?
          </a>
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={!isFormFilled}
              className={`submit-btn ${isFormFilled ? "is-ready" : ""}`}
              onClick={Post_Sign_up}
            >
              Sign up
            </button>
          </div>
        </form>
      </main>
    </div>
    </>
  );
}