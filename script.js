document.addEventListener("DOMContentLoaded", () => {
  const splash = document.getElementById("splash");
  const app = document.getElementById("app");
  const taskInput = document.getElementById("taskInput");
  const addTaskBtn = document.getElementById("addTaskBtn");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const taskList = document.getElementById("taskList");
  const taskCounter = document.getElementById("taskCounter");
  const progressBar = document.getElementById("progress-bar");
  const datetime = document.getElementById("datetime");
  const motivation = document.getElementById("motivation");
  const filterBtns = document.querySelectorAll(".filters button");

  // Frases motivacionales
  const frases = [
    "Hoy puedes con todo 💪",
    "Un paso a la vez 🚀",
    "La disciplina vence al talento ✨",
    "Cree en ti y hazlo posible 🔥",
    "La constancia te lleva lejos 🌟"
  ];

  // Sonido
  const ding = new Audio("https://www.soundjay.com/buttons/sounds/button-09.mp3");

  // Estado
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let currentFilter = "all";

  // Splash
  setTimeout(() => {
    splash.style.display = "none";
    app.classList.remove("hidden");
  }, 4000);

  // Fecha y hora
  function updateDateTime() {
    const now = new Date();
    datetime.textContent = now.toLocaleString("es-ES", {
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }
  setInterval(updateDateTime, 1000);
  updateDateTime();

  // Frase motivacional aleatoria
  motivation.textContent = frases[Math.floor(Math.random() * frases.length)];

  // Renderizar tareas
  function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(t => {
      if (currentFilter === "pending") return !t.done;
      if (currentFilter === "done") return t.done;
      return true;
    });

    filteredTasks.forEach((task, index) => {
      const li = document.createElement("li");
      if (task.done) li.classList.add("done");

      const span = document.createElement("span");
      span.textContent = task.text;

      // Marcar como hecha
      span.addEventListener("click", () => {
        task.done = !task.done;
        if (task.done) ding.play();
        saveTasks();
        renderTasks();
      });

      // Editar con doble clic
      span.addEventListener("dblclick", () => {
        const newText = prompt("Editar tarea:", task.text);
        if (newText) {
          task.text = newText.trim();
          saveTasks();
          renderTasks();
        }
      });

      const delBtn = document.createElement("button");
      delBtn.textContent = "❌";
      delBtn.addEventListener("click", () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });

      li.appendChild(span);
      li.appendChild(delBtn);
      taskList.appendChild(li);
    });

    updateCounter();
    updateProgress();
  }

  // Agregar tarea
  function addTask() {
    const text = taskInput.value.trim();
    if (text === "") return;
    tasks.push({ text, done: false });
    saveTasks();
    taskInput.value = "";
    renderTasks();
  }

  // Guardar en localStorage
  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  // Contador
  function updateCounter() {
    const done = tasks.filter(t => t.done).length;
    const pending = tasks.length - done;
    taskCounter.textContent = `Pendientes: ${pending} | Completadas: ${done}`;
  }

  // Progress bar
  function updateProgress() {
    const done = tasks.filter(t => t.done).length;
    const total = tasks.length;
    const percent = total > 0 ? (done / total) * 100 : 0;
    progressBar.style.width = percent + "%";
  }

  // Eventos
  addTaskBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keydown", e => {
    if (e.key === "Enter") addTask();
  });

  clearAllBtn.addEventListener("click", () => {
    if (confirm("¿Eliminar todas las tareas?")) {
      tasks = [];
      saveTasks();
      renderTasks();
    }
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  // Inicializar
  renderTasks();
});


function drawClock() {
  const canvas = document.getElementById("clock");
  if (!canvas) return; 
  const ctx = canvas.getContext("2d");
  const radius = canvas.height / 2;
  ctx.translate(radius, radius);

  function drawFace() {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.95, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "#333";
    ctx.fill();
  }

  function drawNumbers() {
    ctx.font = radius * 0.15 + "px arial";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    for (let num = 1; num <= 12; num++) {
      let ang = (num * Math.PI) / 6;
      ctx.rotate(ang);
      ctx.translate(0, -radius * 0.8);
      ctx.rotate(-ang);
      ctx.fillText(num.toString(), 0, 0);
      ctx.rotate(ang);
      ctx.translate(0, radius * 0.8);
      ctx.rotate(-ang);
    }
  }

  function drawTime() {
    const now = new Date();
    let hour = now.getHours();
    let minute = now.getMinutes();
    let second = now.getSeconds();

    // Hora
    hour = hour % 12;
    hour = (hour * Math.PI) / 6 +
           (minute * Math.PI) / (6 * 60) +
           (second * Math.PI) / (360 * 60);
    drawHand(hour, radius * 0.5, 6);

    // Minutos
    let minuteAngle = (minute * Math.PI) / 30 + (second * Math.PI) / (30 * 60);
    drawHand(minuteAngle, radius * 0.8, 4);

    // Segundos
    let secondAngle = (second * Math.PI) / 30;
    drawHand(secondAngle, radius * 0.9, 2, "red");
  }

  function drawHand(pos, length, width, color = "#000") {
    ctx.beginPath();
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.moveTo(0, 0);
    ctx.rotate(pos);
    ctx.lineTo(0, -length);
    ctx.stroke();
    ctx.rotate(-pos);
  }

  function updateClock() {
    ctx.clearRect(-radius, -radius, canvas.width, canvas.height);
    drawFace();
    drawNumbers();
    drawTime();
  }

  setInterval(updateClock, 1000);
}

drawClock();
