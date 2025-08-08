// auth.js - Final Authentication Script

document.addEventListener('DOMContentLoaded', function () {
  // Inisialisasi akun admin jika belum ada
  if (!localStorage.getItem('admins')) {
    const defaultAdmins = [
      {
        id: 'admin-1',
        name: 'Administrator',
        username: 'admin',
        email: 'admin@polinef.ac.id',
        password: 'admin123',
        photo: 'images/default-user.jpg',
        lastLogin: new Date().toISOString()
      },
      {
        id: 'admin-2',
        name: 'Rohmat',
        username: 'rohmat',
        email: 'rohmat@polinef.ac.id',
        password: 'rohmat123',
        photo: 'images/default-user.jpg',
        lastLogin: null
      }
    ];
    localStorage.setItem('admins', JSON.stringify(defaultAdmins));
  }

  // Tangani form login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;
      const notification = document.getElementById('loginNotification');

      const admins = JSON.parse(localStorage.getItem('admins')) || [];
      const admin = admins.find(acc => acc.username === username && acc.password === password);

      if (admin) {
        // Simpan session login
        sessionStorage.setItem('currentAdmin', JSON.stringify(admin));

        notification.textContent = 'Login berhasil! Mengalihkan...';
        notification.className = 'notification success';

        // Update lastLogin
        admin.lastLogin = new Date().toISOString();
        localStorage.setItem('admins', JSON.stringify(admins));

        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 1000);
      } else {
        notification.textContent = 'Username atau password salah!';
        notification.className = 'notification error';
      }
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      sessionStorage.removeItem('currentAdmin');
      window.location.href = '../index.html';
    });
  }

  // Tampilkan nama & foto admin di header
  const currentAdminElement = document.getElementById('currentAdmin');
  const currentProfileImg = document.getElementById('currentProfileImg');
  if (currentAdminElement) {
    const currentAdmin = JSON.parse(sessionStorage.getItem('currentAdmin'));
    if (currentAdmin) {
      currentAdminElement.textContent = currentAdmin.name;
      if (currentProfileImg) {
        currentProfileImg.src = currentAdmin.photo || 'images/default-user.jpg';
      }
    } else {
      window.location.href = '../index.html';
    }
  }
});

// Toggle password visibility
function togglePassword() {
  const passwordInput = document.getElementById('password');
  const toggleIcon = document.querySelector('.toggle-password i');

  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    toggleIcon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    passwordInput.type = 'password';
    toggleIcon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}
