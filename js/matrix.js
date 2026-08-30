/**
 * Calculates the score percentage using formula:
 * Score = ((Completed To-Dos + Avoided Don't-Dos) / Total Tasks) * 100
 */
function calculateProductivityScore(todos, dontDos) {
    const totalTasks = todos.length + dontDos.length;
    if (totalTasks === 0) return null; // Unlogged / Empty state

    const completedTodos = todos.filter(t => t.completed).length;
    const avoidedDontDos = dontDos.filter(d => d.avoided).length;

    return Math.round(((completedTodos + avoidedDontDos) / totalTasks) * 100);
}

/**
 * Maps a score percentage to a CSS class name
 */
function getScoreColorClass(score) {
    if (score === null || score === undefined) return 'cell-empty';
    if (score === 100) return 'cell-100';
    if (score >= 50) return 'cell-partial-high';
    if (score >= 1) return 'cell-partial-low';
    return 'cell-0';
}

/**
 * Renders the 151-Day Grid into the DOM
 */
function renderMatrix(logsMap = {}) {
    const container = document.getElementById('matrix-grid');
    container.innerHTML = '';

    const today = new Date();

    // Render 151 cells starting 150 days ago through today
    for (let i = CONFIG.MATRIX_DAYS - 1; i >= 0; i--) {
        const dateObj = new Date();
        dateObj.setDate(today.getDate() - i);
        const dateStr = dateObj.toISOString().split('T')[0];

        const cell = document.createElement('div');
        cell.classList.add('matrix-cell');
        cell.dataset.date = dateStr;

        // Fetch existing daily score if available
        const logData = logsMap[dateStr];
        const score = logData ? logData.productivityScore : null;
        cell.classList.add(getScoreColorClass(score));

        cell.title = logData
            ? `${dateStr}: ${score}% Score`
            : `${dateStr}: No Entry`;

        cell.addEventListener('click', () => {
            document.getElementById('log-date').value = dateStr;
            if (window.loadLogIntoForm) {
                window.loadLogIntoForm(logData);
            }
        });

        container.appendChild(cell);
    }
}