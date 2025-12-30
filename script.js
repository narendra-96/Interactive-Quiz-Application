const examDuration = 300; // 5 minutes
const passPercentage = 60;

let quizData = [];
let currentTest = "";
let timer;
let timeLeft = examDuration;

const historyTable = document.getElementById("historyTable");

/* QUESTION BANK */
const questionBank = {
    python: [
        { q: "Python is a ?", o: ["Programming Language","Markup Language","OS","DB"], a: "Programming Language" },
        { q: "Python file extension?", o: [".py",".java",".js",".html"], a: ".py" },
        { q: "Keyword to define function?", o: ["def","func","define","function"], a: "def" },
        { q: "Which is mutable?", o: ["List","Tuple","String","Int"], a: "List" },
        { q: "Output of print(type(5))?", o: ["int","str","float","bool"], a: "int" },
        { q: "Which loop is used for sequence?", o: ["for","while","do","loop"], a: "for" },
        { q: "Which keyword stops loop?", o: ["break","stop","exit","end"], a: "break" },
        { q: "Which symbol is comment?", o: ["#","//","<!-- -->","**"], a: "#" },
        { q: "Which is Python framework?", o: ["Django","React","Spring","Angular"], a: "Django" },
        { q: "Which function gets input?", o: ["input()","scan()","read()","get()"], a: "input()" }
    ],
    java: [
        { q: "Java is ?", o: ["Object Oriented","Procedural","Markup","Script"], a: "Object Oriented" },
        { q: "Java file extension?", o: [".java",".class",".js",".py"], a: ".java" },
        { q: "JVM stands for?", o: ["Java Virtual Machine","Java Visual Model","Joint VM","None"], a: "Java Virtual Machine" },
        { q: "Which keyword creates object?", o: ["new","create","object","alloc"], a: "new" },
        { q: "Which is not primitive?", o: ["String","int","char","boolean"], a: "String" },
        { q: "Which method starts program?", o: ["main","start","run","init"], a: "main" },
        { q: "Java supports?", o: ["Inheritance","Pointers","Multiple main","None"], a: "Inheritance" },
        { q: "Which package is default?", o: ["java.lang","java.util","java.io","java.net"], a: "java.lang" },
        { q: "Which keyword inherits class?", o: ["extends","implements","inherits","super"], a: "extends" },
        { q: "Java runs on?", o: ["JVM","Compiler","OS","CPU"], a: "JVM" }
    ],
    web: [
        { q: "HTML stands for?", o: ["Hyper Text Markup Language","High Text ML","Hyper Tool","None"], a: "Hyper Text Markup Language" },
        { q: "CSS is used for?", o: ["Styling","Logic","DB","Server"], a: "Styling" },
        { q: "JS is used for?", o: ["Scripting","Markup","Design","DB"], a: "Scripting" },
        { q: "HTML tag for link?", o: ["<a>","<link>","<href>","<url>"], a: "<a>" },
        { q: "CSS property for color?", o: ["color","text-color","font-color","bg"], a: "color" },
        { q: "JS variable keyword?", o: ["var","int","string","float"], a: "var" },
        { q: "HTML tag for image?", o: ["<img>","<image>","<pic>","<src>"], a: "<img>" },
        { q: "Which is JS framework?", o: ["React","Django","Spring","Flask"], a: "React" },
        { q: "Which is CSS unit?", o: ["px","kg","sec","byte"], a: "px" },
        { q: "Which tag is list?", o: ["<ul>","<div>","<p>","<span>"], a: "<ul>" }
    ]
};

questionBank.mixed = [
    ...questionBank.python,
    ...questionBank.java,
    ...questionBank.web
];

/* Shuffle */
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

/* Camera Check */
async function checkCamera() {
    try {
        await navigator.mediaDevices.getUserMedia({ video: true });
        return true;
    } catch {
        alert("Camera access is required to start the exam.");
        return false;
    }
}

/* Start Exam */
async function startExam() {
    const name = document.getElementById("name").value;
    const type = document.getElementById("testType").value;
    const level = document.getElementById("level").value;

    if (!name || !type || !level) {
        alert("Fill all details");
        return;
    }

    if (!(await checkCamera())) return;

    currentTest = type;
    quizData = [...questionBank[type]];
    shuffle(quizData);

    document.getElementById("submitBtn").disabled = false;
    document.getElementById("result").innerHTML = "";
    document.getElementById("quiz").innerHTML = "";

    loadQuiz();
    startTimer();
}

/* Load Quiz */
function loadQuiz() {
    const quiz = document.getElementById("quiz");
    quiz.innerHTML = "";

    quizData.forEach((q, i) => {
        shuffle(q.o);
        quiz.innerHTML += `<p>${i + 1}. ${q.q}</p>`;
        q.o.forEach(opt => {
            quiz.innerHTML += `
                <label>
                    <input type="radio" name="q${i}" value="${opt}"> ${opt}
                </label>`;
        });
    });
}

/* Timer */
function startTimer() {
    clearInterval(timer);
    timeLeft = examDuration;

    timer = setInterval(() => {
        timeLeft--;
        document.getElementById("timer").innerText = `Time Left: ${timeLeft}s`;
        if (timeLeft <= 0) submitQuiz();
    }, 1000);
}

/* Submit Exam */
function submitQuiz() {
    clearInterval(timer);
    let score = 0;

    quizData.forEach((q, i) => {
        const inputs = document.querySelectorAll(`input[name="q${i}"]`);
        let selectedValue = null;

        inputs.forEach(input => {
            if (input.checked) selectedValue = input.value;
        });

        inputs.forEach(input => {
            if (input.value === q.a) {
                input.parentElement.style.color = "green";
                input.parentElement.style.fontWeight = "bold";
            } else if (input.checked) {
                input.parentElement.style.color = "red";
            }
            input.disabled = true;
        });

        if (selectedValue === q.a) score++;
    });

    const percent = Math.round((score / quizData.length) * 100);
    const result = percent >= passPercentage ? "PASS" : "FAIL";

    document.getElementById("result").innerHTML =
        `Score: ${score}<br>Percentage: ${percent}%<br>Result: <b>${result}</b>`;

    saveHistory(score, percent);

    document.getElementById("submitBtn").disabled = true;
    document.getElementById("review").style.display = "block";
    document.getElementById("reviewBtn").style.display = "block";
}

/* Save History */
function saveHistory(score, percent) {
    const row = historyTable.insertRow();
    row.innerHTML = `
        <td>${name.value}</td>
        <td>${currentTest}</td>
        <td>${score}</td>
        <td>${percent}</td>
        <td>${new Date().toLocaleDateString()}</td>
    `;
}

/* Review */
function saveReview() {
    alert("Thank you for the review. You may close the browser.");
}

/* Admin Reset */
function adminReset() {
    if (prompt("Admin password") === "admin123") {
        historyTable.innerHTML =
            "<tr><th>Name</th><th>Exam</th><th>Score</th><th>%</th><th>Date</th></tr>";
        alert("History cleared");
    }
}
