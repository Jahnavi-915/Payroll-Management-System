// client/script/login.js
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btnLogin");
  const msg = document.getElementById("msg");
  btn.addEventListener("click", async () => {
    msg.style.display = "none";
    const username = document.getElementById("username").value || "";
    const password = document.getElementById("password").value || "";

    try {
      const r = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });
      const data = await r.json();
      if (data && data.success) {
        // success -> redirect to dashboard
        window.location.href = "/dashboard.html";
      } else {
        msg.innerText = "Invalid login!";
        msg.style.display = "block";
      }
    } catch (err) {
      console.error("Login fetch error:", err);
      msg.innerText = "Server error. Check server console.";
      msg.style.display = "block";
    }
  });

  // allow Enter to submit
  ['username','password'].forEach(id=>{
    document.getElementById(id).addEventListener('keyup', (e)=> {
      if (e.key === 'Enter') btn.click();
    });
  });
});
