import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import First_page from './Components/First_page/First_page'
import SignInPage from './Components/sign_in/sign_in'
import SignUpPage from './Components/Sign_up/Sing_up'
import Setting from './Components/Setting/Setting'
import Information from './Components/Information/Information'
import  Edit  from './Components/Edit/Edit'
import Detail from './Components/Detail/Detail'
import Admin from './Components/Admin/Admin'
import './App.css'



import { BrowserRouter, Routes, Route } from "react-router-dom";


export default function App() {
  return (   

    <BrowserRouter>

      <Routes>
        <Route path="/" element={<First_page/>} />
        <Route path="/Home" element={<First_page/>} />
        <Route path="/SignIn" element={<SignInPage/>} />
        <Route path="/SignUp" element={<SignUpPage/>} />
        <Route path="/Settings" element={<Setting/>} />
        <Route path="/Information" element={<Information/>} />
        <Route path="/Edit" element={<Edit/>} />
        <Route path="/Detail/:slud" element={<Detail/>} />
        <Route path="/Admin" element={<Admin/>} />

      </Routes>
       <section id="spacer">
       <span style={{fontSize:"20px"}}>Conduit </span>
         © 2026. An interactive learning project from RealWorld OSS Project. Code licensed under MIT.
       </section>
       <br/>
       
      
    </BrowserRouter>
  );
}
