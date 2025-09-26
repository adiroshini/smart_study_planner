// Global variables
let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    renderTasks();
    updateStats();
});

function setTodayDate() {
    document.getElementById('task-due').valueAsDate = new Date();
}

function addTask() {
    const title = document.getElementById('task-title').value.trim();
    const priority = document.getElementById('task-priority').value;

    if (!title) {
        showNotification('Please enter a task title! 📝');
        return;
    }

    const task = {
        id: Date.now(),
        title,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    updateStats();

    // Clear form
    document.getElementById('task-title').value = '';
    document.getElementById('task-priority').value = 'medium';

    showNotification('Task added successfully! 🎉');
}

function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
        task.completed = true;
        task.completedAt = new Date().toISOString();
        saveTasks();
        renderTasks();
        updateStats();
        
        showNotification('Great job! Task completed! ✅');
        createConfetti();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
    
    showNotification('Task removed! 🗑️');
}

function renderTasks() {
    const container = document.getElementById('tasks-container');

    if (tasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="emoji">🎯</span>
                <p>No tasks yet! Add your first study goal above.</p>
            </div>
        `;
        return;
    }

    // Sort tasks: incomplete first, then by priority, then by due date
    const sortedTasks = tasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed - b.completed;
        
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (a.priority !== b.priority) return priorityOrder[a.priority] - priorityOrder[b.priority];
        
        return new Date(a.dueDate) - new Date(b.dueDate);
    });

    container.innerHTML = sortedTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                    <span class="task-priority priority-${task.priority}">
                        ${getPriorityEmoji(task.priority)} ${task.priority.toUpperCase()}
                    </span>
                </div>
            </div>
            <div class="task-actions">
                ${!task.completed 
                    ? `<button class="btn btn-complete" onclick="completeTask(${task.id})">✅ Complete</button>` 
                    : '<span style="color: #2ED573; font-weight: 600;">✅ Completed!</span>'
                }
                <button class="btn btn-delete" onclick="deleteTask(${task.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    document.getElementById('task-count').textContent = totalTasks;
    document.getElementById('progress-fill').style.width = percentage + '%';
    document.getElementById('progress-text').textContent = 
        `${percentage}% Complete (${completedTasks} of ${totalTasks} tasks)`;
}

function getSubjectEmoji(subject) {
    const emojis = {
        math: '📐',
        science: '🧬',
        english: '📝',
        history: '🏛️',
        physics: '⚡',
        chemistry: '🧪'
    };
    return emojis[subject] || '📚';
}

function getPriorityEmoji(priority) {
    const emojis = {
        high: '🔥',
        medium: '📊',
        low: '🌱'
    };
    return emojis[priority] || '📌';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    
    return date.toLocalDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
    });
}

function saveTasks() {
    localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

function showNotification(message) {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notification-text');
    
    text.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function playMascotAnimation() {
    const mascot = document.querySelector('.mascot');
    mascot.style.animation = 'none';
    setTimeout(() => {
        mascot.style.animation = 'bounce 0.8s ease-in-out 3';
    }, 10);
}

function createConfetti() {
    const container = document.querySelector('.progress-section');
    const colors = ['#FF6B81', '#E6D8F7', '#4ECDC4', '#FFA502', '#2ED573'];
    
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 0.3 + 's';
            container.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 1000);
        }, i * 50);
    }
}

// Add keyboard shortcut for quick task addition
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') {
        addTask();
    }
});

// Focus on task input when page loads
window.addEventListener('load', function() {
    document.getElementById('task-title').focus();
});