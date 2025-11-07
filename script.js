const goalInput = document.getElementById('goalInput');
const goalProgress = document.getElementById('goalProgress');
const addGoalBtn = document.getElementById('addGoalBtn');
const goalList = document.getElementById('goalList');
const motivationEl = document.getElementById('motivation');
const chartCtx = document.getElementById('goalChart').getContext('2d');

let goals = JSON.parse(localStorage.getItem('goals')) || [];
let goalChart;

const motivationPhrases = [
  "Harakat qil, bugun kech emas!",
  "Sabr-toqat bilan har bir maqsadga yet!",
  "Kichik qadamlar ham katta natija beradi.",
  "Har kun bir oz yaxshilanish.",
  "Siz bunga qodirsiz!"
];

const neonColors = [
  'rgba(0,255,255,0.8)',
  'rgba(255,0,255,0.8)',
  'rgba(0,255,0,0.8)',
  'rgba(255,255,0,0.8)',
  'rgba(255,100,0,0.8)'
];

function renderGoals() {
  goalList.innerHTML = '';
  goals.forEach((goal, index) => {
    const div = document.createElement('div');
    div.className = 'goal-item';
    div.innerHTML = `
      <div>
        <strong>${goal.name} - ${goal.progress}%</strong>
        <button onclick="deleteGoal(${index})">✖️</button>
      </div>
      <div class="sub-goals" id="sub-${index}">
        ${(goal.subGoals || []).map(sub => `<div>• ${sub}</div>`).join('')}
        <button onclick="showSubGoalInput(${index})">+ Reja qo‘shish</button>
        <div id="input-${index}" style="margin-top:5px;"></div>
      </div>
    `;
    goalList.appendChild(div);
  });
  renderChart();
}

function renderChart() {
  const labels = goals.map(g => g.name);
  const data = goals.map(g => g.progress);
  const backgroundColors = labels.map((_, i) => neonColors[i % neonColors.length]);

  if (goalChart) goalChart.destroy();

  goalChart = new Chart(chartCtx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        label: 'Maqsad progressi',
        data,
        backgroundColor: backgroundColors,
        borderWidth: 3,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      animation: { animateScale: true, animateRotate: true },
      plugins: { legend: { labels: { color: '#0ff' } } }
    }
  });

  animateNeonChart(goalChart, backgroundColors);
}

function animateNeonChart(chart, colors) {
  let step = 0;
  function pulse() {
    step += 0.05;
    chart.data.datasets[0].backgroundColor = colors.map(c => {
      const base = c.match(/rgba\((\d+),(\d+),(\d+),/);
      const r = base[1], g = base[2], b = base[3];
      const alpha = 0.6 + 0.4 * Math.abs(Math.sin(step));
      return `rgba(${r},${g},${b},${alpha})`;
    });
    chart.update();
    requestAnimationFrame(pulse);
  }
  pulse();
}

function addGoal() {
  const name = goalInput.value.trim();
  const progress = parseInt(goalProgress.value);

  if (!name || isNaN(progress) || progress < 0 || progress > 100) {
    alert('Iltimos, to‘g‘ri maqsad va progress kiriting!');
    return;
  }

  goals.push({ name, progress, subGoals: [] });
  localStorage.setItem('goals', JSON.stringify(goals));
  goalInput.value = '';
  goalProgress.value = '';
  renderGoals();
}

function deleteGoal(index) {
  goals.splice(index, 1);
  localStorage.setItem('goals', JSON.stringify(goals));
  renderGoals();
}

function showSubGoalInput(goalIndex) {
  const inputDiv = document.getElementById(`input-${goalIndex}`);
  inputDiv.innerHTML = `
    <input type="text" id="subInput-${goalIndex}" placeholder="Yangi reja yoki maqsad" />
    <button onclick="addSubGoal(${goalIndex})">Qo‘shish</button>
  `;
}

function addSubGoal(goalIndex) {
  const input = document.getElementById(`subInput-${goalIndex}`);
  const value = input.value.trim();
  if (!value) return;

  if (!goals[goalIndex].subGoals) goals[goalIndex].subGoals = [];
  goals[goalIndex].subGoals.push(value);

  localStorage.setItem('goals', JSON.stringify(goals));
  renderGoals();
}

function showMotivation() {
  const random = motivationPhrases[Math.floor(Math.random() * motivationPhrases.length)];
  motivationEl.textContent = random;
}

addGoalBtn.addEventListener('click', addGoal);
showMotivation();
renderGoals();
