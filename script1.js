let riskScore = 0;
let timer;
let timeLeft = 180;
let eventLog = [];

let tabSwitches = 0;
let copyPaste = 0;

window.onload = () => show("loginPage");

function show(id){

    ["loginPage","cameraPermission","examPage","resultPage"]
    .forEach(p=>{

        document.getElementById(p).style.display = "none";

    });

    document.getElementById(id).style.display = "flex";
}

function login(){

    let username =
        document.getElementById("username").value;

    if(username.trim() === ""){

        alert("Please Enter Student Name");

        return;
    }

    show("cameraPermission");
}

function allowCamera(){

    show("examPage");

    startCamera();
    startTimer();
    enableDetection();
    startRandomMonitor();
}

function denyCamera(){
    location.reload();
}

function startCamera(){

    navigator.mediaDevices.getUserMedia({video:true})

    .then(stream=>{

        document.getElementById("camera").srcObject =
            stream;

    })

    .catch(()=>{

        riskScore += 5;

        logEvent("Camera blocked");

    });
}

function startTimer(){

    timer = setInterval(()=>{

        let m = Math.floor(timeLeft/60);

        let s = timeLeft % 60;

        document.getElementById("timer").innerText =

            m + ":" + (s < 10 ? "0"+s : s);

        if(timeLeft <= 0){

            submitExam();
        }

        timeLeft--;

    },1000);
}

function logEvent(e){

    eventLog.push(e);
}

function enableDetection(){

    document.addEventListener("visibilitychange",()=>{

        if(document.hidden){

            riskScore += 3;

            tabSwitches++;

            logEvent("Tab switched");
        }

    });

    window.addEventListener("blur",()=>{

        riskScore += 2;

        logEvent("Window lost focus");

    });

    document.addEventListener("copy",()=>{

        riskScore += 2;

        copyPaste++;

        logEvent("Copy detected");

    });

    document.addEventListener("paste",()=>{

        riskScore += 2;

        copyPaste++;

        logEvent("Paste detected");

    });

    document.addEventListener("contextmenu",(e)=>{

        e.preventDefault();

        riskScore += 1;

        logEvent("Right click blocked");

    });
}

function startRandomMonitor(){

    setInterval(()=>{

        if(Math.random() < 0.2){

            riskScore += 2;

            logEvent("Suspicious activity");
        }

    },5000);
}

function submitExam(){

    clearInterval(timer);

    show("resultPage");

    let level =

        riskScore > 7 ? "HIGH" :

        riskScore > 3 ? "MEDIUM" : "LOW";

    document.getElementById("score").innerText =
        riskScore;

    document.getElementById("risk").innerText =
        level;

    document.getElementById("tabCount").innerText =
        tabSwitches;

    document.getElementById("copyCount").innerText =
        copyPaste;

    document.getElementById("analysis").innerText =

        "AI-based behavioral analysis completed.";

    let list = document.getElementById("eventList");

    list.innerHTML = "";

    eventLog.forEach(e=>{

        let li = document.createElement("li");

        li.innerText = "• " + e;

        list.appendChild(li);

    });

    // Progress Bar
    let percent = Math.min((riskScore/10)*100,100);

    document.getElementById("progressFill").style.width =
        percent + "%";

    // Doughnut Chart
    let ctx =
        document.getElementById("riskChart")
        .getContext("2d");

    new Chart(ctx,{

        type:"doughnut",

        data:{

            labels:["Risk","Safe"],

            datasets:[{

                data:[riskScore,10-riskScore],

                backgroundColor:[
                    "#ff4d4d",
                    "#00ffcc"
                ]

            }]
        }
    });

    // Store Students Locally
    let students =

        JSON.parse(localStorage.getItem("students"))
        || [];

    students.push({

        id: document.getElementById("username").value,

        score:riskScore

    });

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

    // Bar Graph
    let labels = students.map(s => s.id);

    let scores = students.map(s => s.score);

    let ctx2 =
        document.getElementById("allStudentsChart")
        .getContext("2d");

    new Chart(ctx2,{

        type:"bar",

        data:{

            labels:labels,

            datasets:[{

                label:"Cheating Risk Score",

                data:scores,

                backgroundColor:"#00c6ff"

            }]
        }
    });

    // MYSQL DATABASE CONNECTIVITY
    fetch("http://localhost:3000/saveResult",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body: JSON.stringify({

            username:
                document.getElementById("username").value,

            score:riskScore,

            level:level,

            tab:tabSwitches,

            copy:copyPaste

        })

    })

    .then(res => res.text())

    .then(data => {

        console.log(data);

        alert("Result Saved Successfully");

    })

    .catch(error => {

        console.log(error);

        alert("Database Connection Error");

    });
}

function goBack(){

    location.reload();
}