import { useEffect, useState } from 'react'
import '../../App.css'
import './TopBar.css'
import { jwtDecode } from "jwt-decode";



function Topbar(props) {
  const NAV = [
    { label: "Home", active: true, address: "Home" },
    { label: "New Article", active: true, address: "Edit" },
    { label: "Settings", active: true, address: "Settings" },
  ];
  const NAV1 = [
    { label: "Home", active: true, address: "Home" },
    { label: "Sign in", active: true, address: "Signin" },
    { label: "Sign up", active: true, address: "Signup" },
  ];
  var username = "";
  useEffect(() => {

    console.log("localStorage====>>>", localStorage.getItem("TOKEN_INFORMATION"));
    // let temp = localStorage.getItem("NAME");

  }, [])

  const FormarName =() =>{
    localStorage.setItem("TEMP_NAME", "");
  }

  return (
    <>

      {/* <h2 className='sitename'>Conduit</h2>
                {   localStorage.getItem("TOKEN_INFORMATION") == undefined  ||  localStorage.getItem("TOKEN_INFORMATION") == "" || localStorage.getItem("TOKEN_INFORMATION") == ""&&
                    <a href="/SignUp" >
                        <button className='B_sign_up'>
                            Sign up
                        </button>
                    </a>
                }
                 
                
                
                {   localStorage.getItem("TOKEN_INFORMATION") == undefined  ||  localStorage.getItem("TOKEN_INFORMATION") == "" || localStorage.getItem("TOKEN_INFORMATION") == ""&& <a href="/SignIn" className="signin_link">
                    Sign in
                </a>}


                {localStorage.getItem("TOKEN_INFORMATION") == "" && <a href="/Information"><div className="user-info">
                    <div className="avatar">F</div>
                    <span>Felix Max</span>
                </div>
                </a>
                }
                {localStorage.getItem("TOKEN_INFORMATION") == "" && <a href="/settings" className="active">
                 ⚙ Settings
                </a>}
                {localStorage.getItem("TOKEN_INFORMATION") == "" && <a href="/Edit" className="active">New Article</a>}
                <a href="/Home" className="signin_link">
                    Home
                </a> */}



      <header className="navbar"> 
        <nav className="navbar-inner" style={{padding:"0vh", marginTop:"-1.5vh"}}>
          <a href="Home" className="logo">Conduit</a>
          <div className="nav-links">
            {localStorage.getItem("TOKEN_INFORMATION") != "" && NAV.map((item) => (
              <a
                key={item.label}
                href={`${item.address}`}
                className={`nav-link${item.active ? " active" : ""}`}
              >
                {item.label}
              </a>
            ))}


            {localStorage.getItem("TOKEN_INFORMATION") == "" && NAV1.map((item) => (
              <a
                key={item.label}
                href={`${item.address}`}
                className={`nav-link${item.active ? " active" : ""}`}
              >
                {item.label}
              </a>
            ))}
            {
              localStorage.getItem("TOKEN_INFORMATION") != "" && localStorage.getItem("ROLE") == "admin" && <a href='Admin'><div className="avatar" style={{ width: "10vh" }}>Admin</div></a>
            }
            {localStorage.getItem("TOKEN_INFORMATION") != "" && <a href="/Information"><div className="user-badge" onClick={FormarName}>
              <div className="avatar">F</div>
              {/* <span className="TOKEN_INFORMATION">{ localStorage.getItem("TOKEN_INFORMATION") != "" &&localStorage.getItem("NAME")}</span> */}
              {localStorage.getItem("NAME")}
            </div></a>
            }


          </div>
        </nav>
      </header>



      {/* <header className="header">
        <div className="header-container">
          <h1 className="logo">Conduit</h1>

          <nav className="nav">
            <a href="/">Home</a>
            <a href="/editor">New Article</a>
            <a href="/settings" className="active">
              ⚙ Settings
            </a>

            <div className="user-info">
              <div className="avatar">F</div>
              <span>Felix Max</span>
            </div>
          </nav>
        </div>
      </header> */}
    </>
  )
}

export default Topbar
