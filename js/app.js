document.addEventListener('DOMContentLoaded', () => {
    // Set default form date to today
    const dateInput = document.getElementById('log-date');
    dateInput.value = new Date().toISOString().split('T')[0];

    const todosContainer = document.getElementById('todos-list');
    const dontdosContainer = document.getElementById('dontdos-list');

    // Dynamic Row Builder
    function createTrackerRow(container, placeholder, text = '', checked = false) {
        const row = document.createElement('div');
        row.className = 'dynamic-item';
        row.innerHTML = `
      <input type="checkbox" class="status-check" ${checked ? 'checked' : ''} />
      <input type="text" placeholder="${placeholder}" value="${text.replace(/"/g, '&quot;')}" required />
      <button type="button" class="btn-remove">&times;</button>
    `;

        row.querySelector('.btn-remove').addEventListener('click', () => row.remove());
        container.appendChild(row);
    }

    document.getElementById('add-todo-btn').addEventListener('click', () => {
        createTrackerRow(todosContainer, 'e.g., Read 20 pages');
    });

    document.getElementById('add-dontdo-btn').addEventListener('click', () => {
        createTrackerRow(dontdosContainer, 'e.g., Junk food after 9 PM');
    });

    // Default initial rows
    createTrackerRow(todosContainer, 'e.g., Read 20 pages');
    createTrackerRow(dontdosContainer, 'e.g., Junk food after 9 PM');

    // Local state for client-side rendering before API backend is attached
    const mockLogsStore = {};

    // Load existing log data into form
    window.loadLogIntoForm = (logData) => {
        // Clear current dynamic rows
        todosContainer.innerHTML = '';
        dontdosContainer.innerHTML = '';

        if (logData) {
            // Populate todos
            if (logData.todos && logData.todos.length > 0) {
                logData.todos.forEach(todo => {
                    createTrackerRow(todosContainer, 'e.g., Read 20 pages', todo.text, todo.completed);
                });
            } else {
                createTrackerRow(todosContainer, 'e.g., Read 20 pages');
            }

            // Populate dontDos
            if (logData.dontDos && logData.dontDos.length > 0) {
                logData.dontDos.forEach(dontDo => {
                    createTrackerRow(dontdosContainer, 'e.g., Junk food after 9 PM', dontDo.text, dontDo.avoided);
                });
            } else {
                createTrackerRow(dontdosContainer, 'e.g., Junk food after 9 PM');
            }

            // Populate reflection
            document.getElementById('reflection').value = logData.reflection || '';
        } else {
            // Reset to defaults for empty days
            createTrackerRow(todosContainer, 'e.g., Read 20 pages');
            createTrackerRow(dontdosContainer, 'e.g., Junk food after 9 PM');
            document.getElementById('reflection').value = '';
        }
    };

    // Generate sample data for the past 151 days
    function generateSampleData() {
        const today = new Date();
        const sampleTodos = [
            'Read 20 pages',
            'Exercise 30 mins',
            'Meditation',
            'Code / Study',
            'Drink 3L water'
        ];
        const sampleDontDos = [
            'Junk food after 9 PM',
            'More than 1 hour social media',
            'Procrastinate'
        ];
        const reflections = [
            "Felt very productive today! Got everything done.",
            "A bit tired in the afternoon, but pushed through.",
            "Struggled with focus today, need to do better tomorrow.",
            "Wasted too much time on social media.",
            "Excellent workout session, eating clean.",
            "Missed a few habits, but overall a decent day.",
            "Completely off-track today. Will reset tomorrow.",
            "Great focus on study today.",
            "Had a cheat meal but did my workouts.",
            "Decent day, got some reading done."
        ];

        // Seeded or deterministic skip logic to ensure some empty boxes and consistent display
        for (let i = CONFIG.MATRIX_DAYS - 1; i >= 0; i--) {
            // Keep the last 3 days empty for the user (today, yesterday, day before yesterday)
            if (i <= 2) {
                continue;
            }

            // Skip 25% of days deterministically (every 4th day) to leave empty cells
            if (i % 4 === 0) {
                continue;
            }

            const dateObj = new Date();
            dateObj.setDate(today.getDate() - i);
            const dateStr = dateObj.toISOString().split('T')[0];

            // Deterministic productivity level to show variety of colors based on day index
            const modulo = i % 10;
            let scoreLevel;
            if (modulo <= 2) {
                scoreLevel = '100';
            } else if (modulo <= 5) {
                scoreLevel = 'partial-high';
            } else if (modulo <= 7) {
                scoreLevel = 'partial-low';
            } else {
                scoreLevel = '0';
            }

            const dayTodos = [];
            const dayDontDos = [];

            // Add todos
            // Todo 1
            let todo1Completed = (scoreLevel === '100' || (scoreLevel === 'partial-high' && i % 2 === 0));
            dayTodos.push({ text: sampleTodos[0], completed: todo1Completed });

            // Todo 2
            let todo2Completed = (scoreLevel === '100' || scoreLevel === 'partial-high');
            dayTodos.push({ text: sampleTodos[1], completed: todo2Completed });

            // Todo 3
            if (i % 2 === 0) {
                let todo3Completed = (scoreLevel === '100' || (scoreLevel === 'partial-high' && i % 3 === 0));
                dayTodos.push({ text: sampleTodos[2], completed: todo3Completed });
            }

            // Add dont-dos
            // DontDo 1
            let dontDo1Avoided = (scoreLevel === '100' || (scoreLevel === 'partial-high' && i % 2 !== 0));
            dayDontDos.push({ text: sampleDontDos[0], avoided: dontDo1Avoided });

            // DontDo 2
            if (i % 3 === 0) {
                let dontDo2Avoided = (scoreLevel === '100' || scoreLevel === 'partial-high');
                dayDontDos.push({ text: sampleDontDos[1], avoided: dontDo2Avoided });
            }

            // Calculate score
            const score = calculateProductivityScore(dayTodos, dayDontDos);
            const reflection = reflections[i % reflections.length];

            mockLogsStore[dateStr] = {
                date: dateStr,
                todos: dayTodos,
                dontDos: dayDontDos,
                reflection: reflection,
                productivityScore: score
            };
        }
    }

    // Populate mock storage with sample data on startup
    generateSampleData();

    // Handle Form Submission
    document.getElementById('daily-log-form').addEventListener('submit', (e) => {
        e.preventDefault();

        const selectedDate = dateInput.value;

        const todos = Array.from(todosContainer.children).map(row => ({
            text: row.querySelector('input[type="text"]').value,
            completed: row.querySelector('input[type="checkbox"]').checked
        }));

        const dontDos = Array.from(dontdosContainer.children).map(row => ({
            text: row.querySelector('input[type="text"]').value,
            avoided: row.querySelector('input[type="checkbox"]').checked
        }));

        const reflection = document.getElementById('reflection').value;
        const score = calculateProductivityScore(todos, dontDos);

        // Save to mock storage
        mockLogsStore[selectedDate] = {
            date: selectedDate,
            todos,
            dontDos,
            reflection,
            productivityScore: score
        };

        // Re-render Matrix Grid
        renderMatrix(mockLogsStore);
        alert(`Log saved for ${selectedDate}! Daily Score: ${score}%`);
    });

    // Initial Grid Render
    renderMatrix(mockLogsStore);
});