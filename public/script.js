// DOM elements
const inputSql = document.getElementById('inputSql');
const outputSql = document.getElementById('outputSql');
const inputLineNumbers = document.getElementById('inputLineNumbers');
const outputLineNumbers = document.getElementById('outputLineNumbers');
const formatBtn = document.getElementById('formatBtn');
const clearBtn = document.getElementById('clearBtn');
const sampleBtn = document.getElementById('sampleBtn');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const dialectSelect = document.getElementById('dialect');
const caseSelect = document.getElementById('case');
const indentSelect = document.getElementById('indent');
const themeSelect = document.getElementById('theme');
const notification = document.getElementById('notification');
const themeToggle = document.getElementById('themeToggle');
const themeToggleIcon = document.getElementById('themeToggleIcon');

// Sample SQL queries
const sampleQueries = [
    `SELECT u.id, u.name, u.email, COUNT(o.id) as order_count, SUM(o.total) as total_spent
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at >= '2023-01-01' AND u.status = 'active'
GROUP BY u.id, u.name, u.email
HAVING COUNT(o.id) > 0
ORDER BY total_spent DESC
LIMIT 10;`,

    `WITH monthly_sales AS (
    SELECT 
        DATE_TRUNC('month', order_date) as month,
        product_category,
        SUM(amount) as total_sales,
        COUNT(*) as order_count
    FROM sales_data
    WHERE order_date >= CURRENT_DATE - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', order_date), product_category
),
ranked_sales AS (
    SELECT 
        *,
        ROW_NUMBER() OVER (PARTITION BY month ORDER BY total_sales DESC) as rank
    FROM monthly_sales
)
SELECT 
    month,
    product_category,
    total_sales,
    order_count,
    ROUND(total_sales / SUM(total_sales) OVER (PARTITION BY month) * 100, 2) as percentage
FROM ranked_sales
WHERE rank <= 5
ORDER BY month DESC, total_sales DESC;`,

    `INSERT INTO products (name, category, price, description, created_at)
VALUES 
    ('Premium Widget', 'Electronics', 99.99, 'High-quality electronic widget with advanced features', NOW()),
    ('Organic Coffee', 'Beverages', 15.50, 'Fair trade organic coffee beans from Colombia', NOW()),
    ('Smart Watch', 'Electronics', 299.99, 'Feature-rich smartwatch with health monitoring', NOW())
ON DUPLICATE KEY UPDATE
    price = VALUES(price),
    description = VALUES(description),
    updated_at = NOW();`
];

let currentSampleIndex = 0;

// Event listeners
formatBtn.addEventListener('click', formatSql);
clearBtn.addEventListener('click', clearInput);
sampleBtn.addEventListener('click', loadSample);
copyBtn.addEventListener('click', copyToClipboard);
downloadBtn.addEventListener('click', downloadFile);

// Auto-format on Enter key (Ctrl+Enter)
inputSql.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        formatSql();
    }
});

// Auto-resize textarea and update line numbers
inputSql.addEventListener('input', () => {
    autoResize();
    updateLineNumbers(inputSql, inputLineNumbers);
});

// Sync scroll between input and line numbers (debounced)
let scrollTimeout;
inputSql.addEventListener('scroll', () => {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        if (inputLineNumbers) {
            inputLineNumbers.style.transform = `translateY(-${inputSql.scrollTop}px)`;
        }
    }, 16); // ~60fps
});

// Sync scroll between output and line numbers (debounced)
outputSql.addEventListener('scroll', () => {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        if (outputLineNumbers) {
            outputLineNumbers.style.transform = `translateY(-${outputSql.scrollTop}px)`;
        }
    }, 16); // ~60fps
});

// Update line numbers when window resizes
window.addEventListener('resize', () => {
    updateLineNumbers(inputSql, inputLineNumbers);
    updateLineNumbers(outputSql, outputLineNumbers);
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('sqlBeautifierTheme') || 'dark';
    setTheme(savedTheme);
    
    // Update copyright year
    updateCopyrightYear();
    
    autoResize();
    updateLineNumbers(inputSql, inputLineNumbers);
    showNotification('Welcome to SQL Beautifier! Paste your SQL query and click Format SQL.', 'success');
});

// Update copyright year
function updateCopyrightYear() {
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// Theme switching function
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sqlBeautifierTheme', theme);
    // Update icon
    if (theme === 'dark') {
        themeToggleIcon.textContent = '🌙';
    } else {
        themeToggleIcon.textContent = '☀️';
    }
    // Update syntax highlighting for the new theme
    if (outputSql.querySelector('code').textContent && 
        outputSql.querySelector('code').textContent !== 'Your formatted SQL will appear here...') {
        Prism.highlightElement(outputSql.querySelector('code'));
    }
}

// Theme toggle event listener
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    showNotification(`Switched to ${newTheme} theme`, 'success');
});

// Main formatting function
async function formatSql() {
    const sql = inputSql.value.trim();
    
    if (!sql) {
        showNotification('Please enter a SQL query to format.', 'error');
        return;
    }

    // Show loading state
    formatBtn.classList.add('loading');
    formatBtn.disabled = true;
    formatBtn.innerHTML = '<span class="btn-icon">⏳</span> Formatting...';

    try {
        const response = await fetch('/api/format', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sql: sql,
                dialect: dialectSelect.value,
                uppercase: caseSelect.value === 'upper',
                indent: indentSelect.value,
                linesBetweenQueries: 2
            })
        });

        const data = await response.json();

        if (response.ok) {
            displayFormattedSql(data.formatted);
            showNotification('SQL formatted successfully!', 'success');
        } else {
            throw new Error(data.error || 'Failed to format SQL');
        }
    } catch (error) {
        console.error('Formatting error:', error);
        showNotification(`Error: ${error.message}`, 'error');
        displayFormattedSql('Error formatting SQL query. Please check your syntax.');
    } finally {
        // Reset loading state
        formatBtn.classList.remove('loading');
        formatBtn.disabled = false;
        formatBtn.innerHTML = '<span class="btn-icon">🎨</span> Format SQL';
    }
}

// Display formatted SQL with syntax highlighting
function displayFormattedSql(sql) {
    const codeElement = outputSql.querySelector('code');
    codeElement.textContent = sql;
    
    // Apply syntax highlighting
    Prism.highlightElement(codeElement);
    
    // Update line numbers for output
    updateLineNumbers(outputSql, outputLineNumbers);
    
    // Scroll to top of output
    outputSql.scrollTop = 0;
}

// Update line numbers
function updateLineNumbers(element, lineNumbersElement) {
    if (!element || !lineNumbersElement) return;
    
    const text = element.value || element.textContent || '';
    const lines = text.split('\n');
    const lineCount = Math.max(lines.length, 1); // Ensure at least 1 line
    
    let lineNumbers = '';
    for (let i = 1; i <= lineCount; i++) {
        lineNumbers += i + '\n';
    }
    
    // Use textContent for better performance
    lineNumbersElement.textContent = lineNumbers;
    
    // Set the height to match the content
    const elementHeight = element.scrollHeight;
    if (elementHeight > 0) {
        lineNumbersElement.style.minHeight = elementHeight + 'px';
    }
    
    // Simple visibility check
    lineNumbersElement.style.visibility = 'visible';
    lineNumbersElement.style.opacity = '1';
}

// Clear input
function clearInput() {
    inputSql.value = '';
    outputSql.querySelector('code').textContent = 'Your formatted SQL will appear here...';
    autoResize();
    updateLineNumbers(inputSql, inputLineNumbers);
    updateLineNumbers(outputSql, outputLineNumbers);
    showNotification('Input cleared.', 'success');
}

// Load sample query
function loadSample() {
    const sample = sampleQueries[currentSampleIndex];
    inputSql.value = sample;
    currentSampleIndex = (currentSampleIndex + 1) % sampleQueries.length;
    autoResize();
    updateLineNumbers(inputSql, inputLineNumbers);
    showNotification('Sample query loaded.', 'success');
}

// Copy to clipboard
async function copyToClipboard() {
    const codeElement = outputSql.querySelector('code');
    const text = codeElement.textContent;
    
    if (text === 'Your formatted SQL will appear here...') {
        showNotification('No formatted SQL to copy.', 'error');
        return;
    }

    try {
        await navigator.clipboard.writeText(text);
        showNotification('SQL copied to clipboard!', 'success');
    } catch (error) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('SQL copied to clipboard!', 'success');
    }
}

// Download as file
function downloadFile() {
    const codeElement = outputSql.querySelector('code');
    const text = codeElement.textContent;
    
    if (text === 'Your formatted SQL will appear here...') {
        showNotification('No formatted SQL to download.', 'error');
        return;
    }

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `formatted_query_${new Date().toISOString().slice(0, 10)}.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('SQL downloaded as file!', 'success');
}

// Auto-resize textarea
function autoResize() {
    inputSql.style.height = 'auto';
    inputSql.style.height = Math.max(400, inputSql.scrollHeight) + 'px';
}

// Show notification
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S to format
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        formatSql();
    }
    
    // Ctrl/Cmd + L to clear
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        clearInput();
    }
    
    // Ctrl/Cmd + D to load sample
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        loadSample();
    }
});

// Add some helpful tips
const tips = [
    '💡 Tip: Use Ctrl+Enter to format your SQL quickly',
    '💡 Tip: Use Ctrl+S to format, Ctrl+L to clear, Ctrl+D for sample',
    '💡 Tip: Choose the correct SQL dialect for better formatting',
    '💡 Tip: You can copy the formatted SQL to your clipboard'
];

let tipIndex = 0;
setInterval(() => {
    if (inputSql.value === '') {
        const tip = tips[tipIndex];
        inputSql.placeholder = tip;
        tipIndex = (tipIndex + 1) % tips.length;
    }
}, 5000); 