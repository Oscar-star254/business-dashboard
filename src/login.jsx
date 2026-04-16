import { useState } from "react";

function Login() {

const [email,setEmail] = useState("");
const [password,setPassword] = useState("");

const login = async () => {

const res = await fetch("http://localhost:5000/auth/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({email,password})
});

const data = await res.json();

localStorage.setItem("token",data.token);

alert("Login successful");

};

return (

<div style={{padding:"40px"}}>

<h2>Login</h2>

<input
placeholder="Email"
onChange={(e)=>setEmail(e.target.value)}
/>

<br/><br/>

<input
placeholder="Password"
type="password"
onChange={(e)=>setPassword(e.target.value)}
/>

<br/><br/>

<button onClick={login}>
Login
</button>

</div>

);

}

export default Login;
