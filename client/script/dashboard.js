
async function loadSummary(){
  try{
    const r = await fetch("/summary"); const s = await r.json();
    document.getElementById("s_employees").textContent = s.employees;
    document.getElementById("s_attendance").textContent = s.attendance;
    document.getElementById("s_payroll").textContent = s.payroll;
  }catch(e){}
}
document.getElementById("logout").addEventListener("click", ()=> location.href="login.html");
loadSummary();
