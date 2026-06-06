export const generateHtml = (test) => {
  const { title, instructions, questions = [] } = test;

  const answerKey = questions.map((q) => {
    const key = { id: q.id, type: q.type, points: q.points };
    if (q.type === 'MCQ') key.correctIndex = q.correctIndex;
    if (q.type === 'T/F') key.correctValue = q.correctValue;
    if (q.type === 'Fill' || q.type === 'Short') key.correctAnswer = q.correctAnswer?.toLowerCase().trim();
    if (q.type === 'Match') key.pairs = q.pairs;
    if (q.type === 'Order') key.items = q.items;
    return key;
  });

  const shuffleArray = (arr, seed) => {
    const a = [...arr];
    let s = Math.abs(Number(seed)) || 1;
    for (let i = a.length - 1; i > 0; i -= 1) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const esc = (str) => {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  };

  const questionHtml = questions.map((q, i) => {
    const qn = i + 1;
    const prefix = `<div class="question" data-id="${q.id}" data-type="${q.type}">
      <div class="question-title">${qn}. ${esc(q.text)}
        <span class="q-pts">${q.points} pts</span>
      </div>`;

    let body = '';
    if (q.type === 'MCQ') {
      body = `<div class="options">${q.options.map((opt, j) => `
        <label class="option mcq-option" tabindex="0">
          <input type="radio" name="q${q.id}" value="${j}">
          <span class="radio-dot"></span>
          <span>${esc(opt)}</span>
        </label>`).join('')}</div>`;
    } else if (q.type === 'T/F') {
      body = `<div class="options tf-row">
        <label class="option tf-option" tabindex="0">
          <input type="radio" name="q${q.id}" value="true">
          <span class="radio-dot"></span>
          <span>True</span>
        </label>
        <label class="option tf-option" tabindex="0">
          <input type="radio" name="q${q.id}" value="false">
          <span class="radio-dot"></span>
          <span>False</span>
        </label>
      </div>`;
    } else if (q.type === 'Fill') {
      body = `<input type="text" class="fill-input" data-id="${q.id}" placeholder="Type your answer here..." autocomplete="off">`;
    } else if (q.type === 'Short') {
      body = `<textarea class="short-input" data-id="${q.id}" placeholder="Enter short response..." rows="2"></textarea>`;
    } else if (q.type === 'Match') {
      const leftCol = q.pairs.map((p) => esc(p.left));
      const rightCol = shuffleArray(q.pairs.map((p) => esc(p.right)), q.id);
      body = `<div class="match-grid" data-id="${q.id}">
        <div class="match-col left-col">${leftCol.map((l, j) => `
          <div class="match-item match-left" data-index="${j}">${l}</div>`).join('')}
        </div>
        <div class="match-col right-col">${rightCol.map((r, j) => `
          <div class="match-item match-right" data-index="-1" data-label="${r}" draggable="true">${r}</div>`).join('')}
        </div>
      </div>
      <div class="match-pairs" data-id="${q.id}"></div>`;
    } else if (q.type === 'Order') {
      const shuffled = shuffleArray(q.items, q.id + 1);
      body = `<div class="order-list" data-id="${q.id}">${shuffled.map((item, j) => `
        <div class="order-item" draggable="true" data-label="${esc(item)}">
          <span class="order-handle">☰</span>
          <span>${esc(item)}</span>
        </div>`).join('')}
      </div>`;
    }

    return prefix + body + '\n    </div>';
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title) || 'ListenCraft Test'}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto;
      padding: 20px; background: #f5f7fb;
    }
    .container { background: #fff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    h1 { color: #3d7fff; margin-top: 0; font-size: 1.8em; }
    .instructions { background: #f0f4ff; padding: 15px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #3d7fff; }
    .question { margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #eee; }
    .question-title { font-weight: bold; font-size: 1.05em; margin-bottom: 12px; color: #111; }
    .q-pts { font-weight: normal; font-size: 0.8em; color: #7a9cc8; margin-left: 8px; }
    .options { display: flex; flex-direction: column; gap: 8px; }
    .option {
      display: flex; align-items: center; gap: 10px; padding: 12px 14px;
      background: #f8faff; border: 1.5px solid #edf2f7; border-radius: 8px;
      cursor: pointer; transition: all 0.15s; user-select: none;
    }
    .option:hover { background: #eef2ff; border-color: #c5d5f5; }
    .option input[type="radio"] { display: none; }
    .radio-dot {
      width: 20px; height: 20px; border-radius: 50%; border: 2px solid #c5d5f5;
      flex-shrink: 0; transition: all 0.15s; position: relative;
    }
    .option input[type="radio"]:checked + .radio-dot {
      border-color: #3d7fff; background: #3d7fff;
      box-shadow: inset 0 0 0 4px #fff, 0 0 0 1px #3d7fff;
    }
    .option.correct { background: #e6fffa !important; border-color: #00d68f !important; }
    .option.wrong { background: #fff0f0 !important; border-color: #ff4757 !important; }
    .option.correct .radio-dot { border-color: #00d68f; background: #00d68f; box-shadow: inset 0 0 0 4px #fff, 0 0 0 1px #00d68f; }
    .option.wrong .radio-dot { border-color: #ff4757; background: #ff4757; box-shadow: inset 0 0 0 4px #fff, 0 0 0 1px #ff4757; }
    .tf-row { flex-direction: row; gap: 12px; }
    .tf-option { flex: 1; justify-content: center; font-weight: 600; }
    .fill-input, .short-input {
      width: 100%; padding: 12px 14px; border: 1.5px solid #edf2f7;
      border-radius: 8px; font-size: 1em; font-family: inherit;
      transition: border-color 0.15s; background: #f8faff;
    }
    .fill-input:focus, .short-input:focus { outline: none; border-color: #3d7fff; }
    .fill-input.correct, .short-input.correct { border-color: #00d68f; background: #e6fffa; }
    .fill-input.wrong, .short-input.wrong { border-color: #ff4757; background: #fff0f0; }
    .match-grid { display: flex; gap: 20px; margin-top: 10px; }
    .match-col { flex: 1; display: flex; flex-direction: column; gap: 8px; }
    .match-item {
      padding: 12px; background: #f8faff; border: 1.5px solid #edf2f7;
      border-radius: 8px; text-align: center; font-weight: 500;
      transition: all 0.15s; user-select: none;
    }
    .match-left { background: #eef2ff; border-color: #c5d5f5; cursor: default; }
    .match-right { cursor: grab; }
    .match-right:active { cursor: grabbing; }
    .match-right.dragging { opacity: 0.5; }
    .match-paired { background: #e6fffa !important; border-color: #00d68f !important; }
    .order-list { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
    .order-item {
      display: flex; align-items: center; gap: 12px; padding: 12px 14px;
      background: #f8faff; border: 1.5px solid #edf2f7; border-radius: 8px;
      cursor: grab; user-select: none; transition: all 0.15s;
    }
    .order-item:active { cursor: grabbing; }
    .order-item.dragging { opacity: 0.5; }
    .order-item.drag-over { border-color: #3d7fff; background: #eef2ff; }
    .order-handle { color: #c5d5f5; font-size: 1.2em; flex-shrink: 0; }
    .result-badge {
      display: inline-block; padding: 3px 10px; border-radius: 20px;
      font-size: 0.8em; font-weight: bold; margin-left: 8px;
    }
    .result-badge.correct { background: #e6fffa; color: #00d68f; }
    .result-badge.wrong { background: #fff0f0; color: #ff4757; }
    .result-badge.partial { background: #fff8e6; color: #ffaa00; }
    #result {
      text-align: center; padding: 20px; margin-top: 20px;
      border-radius: 12px; font-size: 1.3em; font-weight: bold;
    }
    #result.pass { background: #e6fffa; color: #00d68f; }
    #result.fail { background: #fff0f0; color: #ff4757; }
    button {
      background: #3d7fff; color: white; border: none; padding: 14px 24px;
      border-radius: 10px; font-size: 1.05em; font-weight: bold;
      cursor: pointer; width: 100%; margin-top: 20px;
      transition: background 0.15s;
    }
    button:hover { background: #2563eb; }
    button:disabled { background: #a0bffa; cursor: not-allowed; }
    .hint { color: #7a9cc8; font-size: 0.85em; margin-top: 6px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${esc(title) || 'Untitled Test'}</h1>
    ${instructions ? `<div class="instructions"><strong>Instructions:</strong><br>${esc(instructions)}</div>` : ''}
    <div id="questions-container">${questionHtml}</div>
    <button id="submitBtn" onclick="gradeTest()">Submit Test</button>
    <div id="result"></div>
  </div>
  <script>
  const ANSWER_KEY = ${JSON.stringify(answerKey)};
  function gradeTest() {
    let totalPoints = 0;
    let earnedPoints = 0;
    const questions = document.querySelectorAll('.question');

    questions.forEach((qEl) => {
      const id = parseInt(qEl.dataset.id);
      const type = qEl.dataset.type;
      const key = ANSWER_KEY.find(k => k.id === id);
      if (!key) return;

      let correct = false;
      let partial = false;

      if (type === 'MCQ') {
        const selected = qEl.querySelector('input[type="radio"]:checked');
        const val = selected ? parseInt(selected.value) : -1;
        correct = val === key.correctIndex;
        qEl.querySelectorAll('.mcq-option').forEach((opt, idx) => {
          if (idx === key.correctIndex) opt.classList.add('correct');
          if (idx === val && val !== key.correctIndex) opt.classList.add('wrong');
        });
      } else if (type === 'T/F') {
        const selected = qEl.querySelector('input[type="radio"]:checked');
        const val = selected ? selected.value === 'true' : null;
        correct = val === key.correctValue;
        qEl.querySelectorAll('.tf-option').forEach((opt) => {
          const input = opt.querySelector('input');
          const optVal = input.value === 'true';
          if (optVal === key.correctValue) opt.classList.add('correct');
          if (optVal === val && val !== key.correctValue) opt.classList.add('wrong');
        });
      } else if (type === 'Fill') {
        const input = qEl.querySelector('.fill-input');
        const val = input.value.trim().toLowerCase();
        correct = val === key.correctAnswer;
        if (val !== '') {
          if (correct) input.classList.add('correct');
          else input.classList.add('wrong');
        }
      } else if (type === 'Short') {
        const input = qEl.querySelector('.short-input');
        const val = input.value.trim().toLowerCase();
        correct = val === key.correctAnswer;
        if (val !== '') {
          if (correct) input.classList.add('correct');
          else input.classList.add('wrong');
        }
      } else if (type === 'Match') {
        const matchedPairs = getMatchedPairs(qEl);
        const totalPairs = key.pairs.length;
        let correctPairs = 0;
        matchedPairs.forEach(pair => {
          const correctRight = key.pairs[pair.leftIndex].right;
          if (pair.rightLabel === correctRight) correctPairs++;
        });
        correct = correctPairs === totalPairs;
        partial = correctPairs > 0 && correctPairs < totalPairs;
      } else if (type === 'Order') {
        const items = qEl.querySelectorAll('.order-item');
        const userOrder = Array.from(items).map(el => el.dataset.label);
        correct = JSON.stringify(userOrder) === JSON.stringify(key.items);
        if (!correct) {
          let correctPositions = 0;
          userOrder.forEach((label, idx) => {
            if (idx < key.items.length && label === key.items[idx]) correctPositions++;
          });
          if (correctPositions > 0) partial = correctPositions > 0;
        }
      }

      const pts = parseInt(key.points) || 0;
      totalPoints += pts;
      if (correct) {
        earnedPoints += pts;
      } else if (partial && (type === 'Match' || type === 'Order')) {
        let ratio = 0;
        if (type === 'Match') {
          const matchedPairs = getMatchedPairs(qEl);
          const totalPairs = key.pairs.length;
          let correctPairs = 0;
          matchedPairs.forEach(pair => {
            if (pair.rightLabel === key.pairs[pair.leftIndex].right) correctPairs++;
          });
          ratio = totalPairs > 0 ? correctPairs / totalPairs : 0;
        } else if (type === 'Order') {
          const items = qEl.querySelectorAll('.order-item');
          const userOrder = Array.from(items).map(el => el.dataset.label);
          let correctPositions = 0;
          userOrder.forEach((label, idx) => {
            if (idx < key.items.length && label === key.items[idx]) correctPositions++;
          });
          ratio = key.items.length > 0 ? correctPositions / key.items.length : 0;
        }
        earnedPoints += Math.round(pts * ratio);
      }
    });

    const pct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const resultEl = document.getElementById('result');
    resultEl.className = pct >= 50 ? 'pass' : 'fail';
    resultEl.textContent = \`Result: \${earnedPoints} / \${totalPoints} points (\${pct}%)\`;
    document.getElementById('submitBtn').disabled = true;
  }

  function getMatchedPairs(qEl) {
    const pairs = [];
    const leftItems = qEl.querySelectorAll('.match-left');
    leftItems.forEach((left, li) => {
      const right = qEl.querySelector(\`.match-right[data-index="\${li}"]\`);
      if (right) {
        pairs.push({ leftIndex: li, rightLabel: right.dataset.label });
      }
    });
    return pairs;
  }

  // Match drag and drop
  document.addEventListener('DOMContentLoaded', function() {
    let dragEl = null;
    document.querySelectorAll('.match-right').forEach(el => {
      el.addEventListener('dragstart', function(e) {
        dragEl = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend', function() {
        this.classList.remove('dragging');
        dragEl = null;
      });
    });
    document.querySelectorAll('.match-left').forEach(el => {
      el.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#3d7fff';
      });
      el.addEventListener('dragleave', function() {
        this.style.borderColor = '';
      });
      el.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '';
        if (!dragEl) return;
        const leftCol = this.closest('.left-col');
        if (!leftCol) return;
        const grid = this.closest('.match-grid');
        const rightCol = grid.querySelector('.right-col');
        const leftIndex = parseInt(this.dataset.index);
        const existing = rightCol.querySelector(\`.match-right[data-index="\${leftIndex}"]\`);
        if (existing) {
          existing.dataset.index = '-1';
          existing.classList.remove('match-paired');
        }
        dragEl.dataset.index = leftIndex;
        dragEl.classList.add('match-paired');
        this.style.borderColor = '';
      });
    });
    // Order drag and drop
    let orderDragEl = null;
    document.querySelectorAll('.order-item').forEach(el => {
      el.addEventListener('dragstart', function(e) {
        orderDragEl = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend', function() {
        this.classList.remove('dragging');
        orderDragEl = null;
      });
      el.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
      });
      el.addEventListener('dragleave', function() {
        this.classList.remove('drag-over');
      });
      el.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        if (!orderDragEl || orderDragEl === this) return;
        const list = this.closest('.order-list');
        const items = Array.from(list.querySelectorAll('.order-item'));
        const fromIdx = items.indexOf(orderDragEl);
        const toIdx = items.indexOf(this);
        if (fromIdx < toIdx) {
          this.parentNode.insertBefore(orderDragEl, this.nextSibling);
        } else {
          this.parentNode.insertBefore(orderDragEl, this);
        }
      });
    });
  });
  </script>
</body>
</html>`;
};
