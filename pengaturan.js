// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the page
    initSettingsPage();
    
    // Set current admin name
    const currentAdmin = localStorage.getItem('currentAdmin') || 'Admin';
    document.getElementById('currentAdmin').textContent = currentAdmin;
    
    // Sidebar toggle functionality
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const appSidebar = document.querySelector('.app-sidebar');
    
    sidebarToggle.addEventListener('click', function() {
        appSidebar.classList.toggle('collapsed');
        document.querySelector('.app-main').classList.toggle('expanded');
    });
    
    // Logout functionality
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
    
    // Profile dropdown functionality
    const profileImg = document.querySelector('.profile-img');
    const dropdownContent = document.querySelector('.dropdown-content');
    
    profileImg.addEventListener('click', function() {
        dropdownContent.style.display = dropdownContent.style.display === 'block' ? 'none' : 'block';
    });
    
    // Close dropdown when clicking outside
    window.addEventListener('click', function(e) {
        if (!e.target.matches('.profile-img')) {
            if (dropdownContent.style.display === 'block') {
                dropdownContent.style.display = 'none';
            }
        }
    });
});

// Initialize settings page
function initSettingsPage() {
    // Load saved settings if they exist
    loadSettings();
    
    // Handle form submission
    document.getElementById('settingsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveSettings();
    });
}

// Load settings from localStorage
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('librarySettings')) || {};
    
    if (settings.studentLoanPeriod) {
        document.getElementById('studentLoanPeriod').value = settings.studentLoanPeriod;
    }
    if (settings.lecturerLoanPeriod) {
        document.getElementById('lecturerLoanPeriod').value = settings.lecturerLoanPeriod;
    }
    if (settings.studentMaxBooks) {
        document.getElementById('studentMaxBooks').value = settings.studentMaxBooks;
    }
    if (settings.lecturerMaxBooks) {
        document.getElementById('lecturerMaxBooks').value = settings.lecturerMaxBooks;
    }
    if (settings.finePerDay) {
        document.getElementById('finePerDay').value = settings.finePerDay;
    }
}

// Save settings to localStorage
function saveSettings() {
    const settings = {
        studentLoanPeriod: document.getElementById('studentLoanPeriod').value,
        lecturerLoanPeriod: document.getElementById('lecturerLoanPeriod').value,
        studentMaxBooks: document.getElementById('studentMaxBooks').value,
        lecturerMaxBooks: document.getElementById('lecturerMaxBooks').value,
        finePerDay: document.getElementById('finePerDay').value
    };
    
    localStorage.setItem('librarySettings', JSON.stringify(settings));
    
    // Show success message
    showAlert('Pengaturan berhasil disimpan!', 'success');
}

// Show alert message
function showAlert(message, type) {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    // Add to the top of the main content
    const mainContent = document.querySelector('.app-main');
    mainContent.insertBefore(alertDiv, mainContent.firstChild);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Logout function
function logout() {
    localStorage.removeItem('currentAdmin');
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'index.html';
}