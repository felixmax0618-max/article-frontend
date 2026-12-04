import { useEffect, useState } from "react";
import "./sign_in.css";
import Topbar from "../Topbar/TopBar";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const isFormFilled = email.trim() !== "" && password.trim() !== "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormFilled) return;
    //console.log("Sign in:", { email, password });
  };
  const Post_Login = () => {
    try {
      axios.post(
        "http://192.168.0.112:3000/users/login",
        {
          email: email,
          password: password
        }
      ).then((res) => {
        if (res.status === 201) {
          localStorage.setItem("TOKEN_INFORMATION", res.data.user.token)
          localStorage.setItem("NAME", jwtDecode(res.data.user.token).username)
          localStorage.setItem("ROLE", jwtDecode(res.data.user.token).role)
          navigate("/Home");
        }
      }).catch((err) => {
        //console.log("NO====>>>",err);
      });
    } catch {

    }
  }

  useEffect(() => {
    if (localStorage.getItem("TOKEN_INFORMATION") == "") {

    }
  })

  return (
    <div className="signin-page">
      <Topbar />

      <main className="auth-container">
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">
          <a href="signup" >
            Need an account?
          </a>
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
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
              onClick={Post_Login}
            >
              Sign in
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}