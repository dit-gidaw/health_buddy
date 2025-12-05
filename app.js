
document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById('login-form');
    const dashboardContainer = document.querySelector('.task-list');
    const calmRoomContainer = document.querySelector('.calm-room');
    const helpContainer = document.querySelector('.help-page');
    const settingsContainer = document.querySelector('.settings-page');
    const communityPage = document.querySelector('.community-page');
    if (loginForm) {
        setupLoginPage();
    } else if (dashboardContainer) {
        setupDashboardPage();
    } else if (communityPage) {
        setupCommunityPage();
    } else if (calmRoomContainer) {
        setupCalmRoomPage();
    } else if (helpContainer) {
        setupHelpPage();
    } else if (settingsContainer) {
        setupSettingsPage();
    }
});
function getCurrentUserId() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    return user ? user.id : null;
}

function getLevelInfo(points, streak) {
    const levels = [
        { level: 1, name: 'Novice', minPoints: 0, icon: '🌱' },
        { level: 2, name: 'Beginner', minPoints: 50, icon: '🌿' },
        { level: 3, name: 'Practitioner', minPoints: 150, icon: '🍃' },
        { level: 4, name: 'Dedicated', minPoints: 300, icon: '🌳' },
        { level: 5, name: 'Wellness Seeker', minPoints: 500, icon: '💚' },
        { level: 6, name: 'Health Advocate', minPoints: 750, icon: '⭐' },
        { level: 7, name: 'Mindful Master', minPoints: 1000, icon: '✨' },
        { level: 8, name: 'Vitality Champion', minPoints: 1500, icon: '🏆' },
        { level: 9, name: 'Wellness Guardian', minPoints: 2000, icon: '👑' },
        { level: 10, name: 'Health Master', minPoints: 3000, icon: '🌟' }
    ];
    
    for (let i = levels.length - 1; i >= 0; i--) {
        if (points >= levels[i].minPoints) {
            const currentLevel = levels[i];
            const nextLevel = i < levels.length - 1 ? levels[i + 1] : null;
            const pointsToNext = nextLevel ? nextLevel.minPoints - points : 0;
            const progressPercent = nextLevel ? Math.min(((points - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100, 100) : 100;
            
            return {
                level: currentLevel.level,
                name: currentLevel.name,
                icon: currentLevel.icon,
                points: points,
                streak: streak,
                pointsToNext: pointsToNext,
                progressPercent: progressPercent,
                nextLevel: nextLevel
            };
        }
    }
    
    return {
        level: 1,
        name: 'Novice',
        icon: '🌱',
        points: points,
        streak: streak,
        pointsToNext: 50 - points,
        progressPercent: (points / 50) * 100,
        nextLevel: levels[1]
    };
}
function loadNavbar() {
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return;
    // If header already exists, update active link and profile parts instead of reinserting
    const existingHeader = document.querySelector('header.navbar');
    if (existingHeader) {
        const currentPath = window.location.pathname;
        const links = existingHeader.querySelectorAll('.nav-center nav a');
        links.forEach(a => {
            a.classList.toggle('active-link', currentPath.includes(a.getAttribute('href')));
        });
        // update avatar/name if user changed
        const currentUser = localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')) : null;
        if (currentUser) {
            const avatarEl = existingHeader.querySelector('.profile-avatar');
            const nameEl = existingHeader.querySelector('.profile-toggle span');
            if (avatarEl) avatarEl.textContent = (currentUser.username || 'P').charAt(0).toUpperCase();
            if (nameEl) nameEl.textContent = currentUser.username || 'Pengguna';
        }
        return;
    }
    const currentPath = window.location.pathname;
    const isDashboard = currentPath.includes('dashboard.html');
    const isTenang = currentPath.includes('tenang.html');
    const isHelp = currentPath.includes('bantuan.html');
    const isCommunity = currentPath.includes('community.html');
    const userId = getCurrentUserId();
    const logoutBtnId = userId ? ` id=\"logout-btn\"` : '';
    const currentUser = localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')) : null;
    const username = currentUser ? currentUser.username : 'Pengguna';
    const avatarInitial = username.charAt(0).toUpperCase();
    placeholder.innerHTML = `
        <header class="navbar">
            <div class="container">
                <a href="dashboard.html" class="logo">Health Buddy</a>
                <div class="nav-center">
                    <nav>
                        <a href="dashboard.html" class="${isDashboard ? 'active-link' : ''}">Beranda</a>
                            <a href="community.html" class="${isCommunity ? 'active-link' : ''}">Komunitas</a>
                        <a href="tenang.html" class="${isTenang ? 'active-link' : ''}">Ruang Tenang</a>
                        <a href="bantuan.html" class="${isHelp ? 'active-link' : ''}">Bantuan</a>
                    </nav>
                </div>
                <div class="nav-right">
                    <div class="theme-switch-wrapper">
                        <label class="theme-switch" for="theme-checkbox">
                            <input type="checkbox" id="theme-checkbox" />
                            <div class="slider round"></div>
                        </label>
                    </div>
                    ${userId ? `
                        <div class="profile-menu">
                            <button class="profile-toggle" id="profile-toggle-btn">
                                <div class="profile-avatar">${avatarInitial}</div>
                                <span>${username}</span>
                            </button>
                            <div class="profile-dropdown" id="profile-dropdown">
                                <div class="profile-dropdown-content">
                                    <div style="padding: 12px 16px; color: var(--accent-text); font-size: 0.9rem; border-bottom: 1px solid var(--border-color);">Akun</div>
                                    <a class="profile-item" href="profile.html">👤 Profil</a>
                                    <a class="profile-item" href="#" id="settings-link">⚙️ Pengaturan</a>
                                    <div class="profile-divider"></div>
                                    <button class="profile-item" id="logout-dropdown-btn">🚪 Keluar</button>
                                </div>
                            </div>
                        </div>
                    ` : `<button class="btn btn-secondary"${logoutBtnId}>Keluar</button>`}
                </div>
            </div>
        </header>
    `;
    if (userId) {
        const profileToggle = document.getElementById('profile-toggle-btn');
        const profileDropdown = document.getElementById('profile-dropdown');
        const logoutDropdownBtn = document.getElementById('logout-dropdown-btn');
        const settingsLink = document.getElementById('settings-link');
        const profileLink = document.querySelector('.profile-item[href="profile.html"]');
        
        if (profileToggle && profileDropdown) {
            profileToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                profileDropdown.classList.toggle('active');
            });
            document.addEventListener('click', (e) => {
                if (!profileToggle.contains(e.target) && !profileDropdown.contains(e.target)) {
                    profileDropdown.classList.remove('active');
                }
            });
        }
        if (logoutDropdownBtn) {
            logoutDropdownBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            });
        }
        if (settingsLink) {
            settingsLink.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'settings.html';
            });
        }
        if (profileLink) {
            profileLink.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Profile link clicked');
                if (profileDropdown) {
                    profileDropdown.classList.remove('active');
                }
                setTimeout(() => {
                    window.location.href = 'profile.html';
                }, 100);
            });
        }
    }
    const themeToggle = document.getElementById('theme-checkbox');
    const savedTheme = localStorage.getItem('theme');
    if (themeToggle) {
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark-mode');
            themeToggle.checked = true;
        }
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) {
                document.documentElement.classList.add('dark-mode');
                localStorage.setItem('theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark-mode');
                localStorage.setItem('theme', 'light');
            }
        });
    }
}
function setupLoginPage() {
    if (localStorage.getItem('currentUser')) {
        window.location.href = 'dashboard.html';
        return;
    }
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterBtn = document.getElementById('show-register');
    const showLoginBtn = document.getElementById('show-login');
    const loginError = document.getElementById('login-error');
    const registerError = document.getElementById('register-error');
    showRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    });
    showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    });
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.style.display = 'none';
        const username = document.getElementById('login-username').value;
        const pass = document.getElementById('login-password').value;
        // Try backend API first (if available), otherwise fallback to localStorage
        try {
            if (window.apiPing && await window.apiPing()) {
                const resp = await window.apiLogin(username, pass);
                const user = resp.user || resp;
                const token = resp.token;
                if (token) localStorage.setItem('authToken', token);
                localStorage.setItem('currentUser', JSON.stringify(user));
                window.location.href = 'dashboard.html';
                return;
            }
        } catch (err) {
            console.warn('API login failed, falling back to localStorage:', err.message);
        }

        const users = JSON.parse(localStorage.getItem('healthBuddyUsers')) || [];
        const user = users.find(u => u.username === username && u.password === pass);
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'dashboard.html';
        } else {
            loginError.textContent = 'Username atau password salah!';
            loginError.style.display = 'block';
        }
    });
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        registerError.style.display = 'none';
        const username = document.getElementById('register-username').value;
        const pass = document.getElementById('register-password').value;
        // Try backend API first (if available)
        try {
            if (window.apiPing && await window.apiPing()) {
                const resp = await window.apiRegister(username, pass);
                const created = resp.user || resp;
                const token = resp.token;
                if (token) localStorage.setItem('authToken', token);
                localStorage.setItem('currentUser', JSON.stringify(created));
                window.location.href = 'dashboard.html';
                return;
            }
        } catch (err) {
            console.warn('API register failed, falling back to localStorage:', err.message);
        }

        const users = JSON.parse(localStorage.getItem('healthBuddyUsers')) || [];
        if (users.find(u => u.username === username)) {
            registerError.textContent = 'Username sudah digunakan!';
            registerError.style.display = 'block';
            return;
        }
        const newUser = {
            id: Date.now(),
            username: username,
            password: pass,
            points: 0,
            streak: 0,
            lastLoginDate: null
        };
        users.push(newUser);
        localStorage.setItem('healthBuddyUsers', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        window.location.href = 'dashboard.html';
    });
}
function setupDashboardPage() {
    const currentUserJSON = localStorage.getItem('currentUser');
    if (!currentUserJSON) {
        window.location.href = 'index.html';
        return;
    }
    let currentUser = JSON.parse(currentUserJSON);
    loadNavbar();
    loadFooter();
    const heroGreeting = document.getElementById('hero-greeting');
    const welcomeMessage = document.getElementById('welcome-message');
    const pointsDisplay = document.getElementById('total-points');
    const streakDisplay = document.getElementById('current-streak');
    const levelDisplay = document.getElementById('user-level');
    const levelProgressBar = document.getElementById('level-progress-bar');
    const taskCheckboxes = document.querySelectorAll('.task-card input[type="checkbox"]');
    const moodButtons = document.querySelectorAll('.mood-btn');
    const moodMessage = document.getElementById('mood-message');
    if (heroGreeting) {
        const firstName = currentUser.username.split(' ')[0];
        heroGreeting.textContent = `Hai, ${firstName}!`;
    }
    const today = new Date().toISOString().split('T')[0];
    const moodKey = `mood_${currentUser.id}_${today}`;
    const currentMood = localStorage.getItem(moodKey);
    function getEmoji(mood) {
        switch (mood) {
            case 'sad': return '😟 Sedih';
            case 'neutral': return '😐 Biasa Saja';
            case 'happy': return '😊 Senang';
            case 'great': return '😄 Sangat Bahagia';
            default: return '';
        }
    }
    function checkMoodStatus(mood) {
        if (mood) {
            moodMessage.textContent = `Mood kamu hari ini sudah terekam: ${getEmoji(mood)}`;
            moodButtons.forEach(btn => {
                btn.disabled = true;
                if (btn.dataset.mood === mood) {
                    btn.classList.add('active');
                }
            });
        } else {
            moodMessage.textContent = `Ayo, rekam mood kamu untuk hari ini!`;
            moodButtons.forEach(btn => {
                btn.disabled = false;
                btn.classList.remove('active');
            });
        }
    }
    moodButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.disabled) return;
            const selectedMood = button.dataset.mood;
            localStorage.setItem(moodKey, selectedMood);
            checkMoodStatus(selectedMood);
            currentUser.points += 5;
            saveCurrentUser(currentUser);
            pointsDisplay.textContent = currentUser.points;
            
            const levelInfo = getLevelInfo(currentUser.points, currentUser.streak);
            if (levelDisplay) {
                levelDisplay.innerHTML = `
                    <div class="level-badge">${levelInfo.icon} ${levelInfo.name}</div>
                    <div class="level-number">Level ${levelInfo.level}</div>
                `;
            }
            if (levelProgressBar) {
                levelProgressBar.innerHTML = `
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${levelInfo.progressPercent}%"></div>
                    </div>
                    <div class="progress-text">
                        ${levelInfo.pointsToNext > 0 ? `${levelInfo.pointsToNext} poin lagi ke Level ${levelInfo.level + 1}` : 'Level Maksimal! 🌟'}
                    </div>
                `;
            }
            
            showToast(`Mood terekam: ${getEmoji(selectedMood)} — +5 Poin`, {type: 'success'});
        });
    });
    if (moodMessage) {
        checkMoodStatus(currentMood);
    }
    function loadDashboard() {
        const streakResult = updateStreak(currentUser, today);
        currentUser = streakResult.user;
        if (welcomeMessage) welcomeMessage.textContent = `Hai, ${currentUser.username}!`;
        if (pointsDisplay) pointsDisplay.textContent = currentUser.points;
        if (streakDisplay) streakDisplay.textContent = `🔥 ${currentUser.streak}`;
        
        const levelInfo = getLevelInfo(currentUser.points, currentUser.streak);
        if (levelDisplay) {
            levelDisplay.innerHTML = `
                <div class="level-badge">${levelInfo.icon} ${levelInfo.name}</div>
                <div class="level-number">Level ${levelInfo.level}</div>
            `;
        }
        if (levelProgressBar) {
            levelProgressBar.innerHTML = `
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${levelInfo.progressPercent}%"></div>
                </div>
                <div class="progress-text">
                    ${levelInfo.pointsToNext > 0 ? `${levelInfo.pointsToNext} poin lagi ke Level ${levelInfo.level + 1}` : 'Level Maksimal! 🌟'}
                </div>
            `;
        }
        
        if (streakResult.increased) {
            showCelebrateModal(`Streak bertambah! 🔥 ${currentUser.streak}`, `Keren, streak-mu sekarang ${currentUser.streak} hari. Tetap konsisten!`);
        }
        const dailyTasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}_${today}`)) || {};
        taskCheckboxes.forEach(checkbox => {
            const taskName = checkbox.dataset.task;
            if (dailyTasks[taskName]) {
                checkbox.checked = true;
                checkbox.disabled = true;
            } else {
                checkbox.checked = false;
                checkbox.disabled = false;
            }
        });
        saveCurrentUser(currentUser);
    }
    function updateStreak(user, todayDate) {
        const lastLogin = user.lastLoginDate;
        const result = { user: {...user}, increased: false };
        if (lastLogin === todayDate) {
            return result;
        }
        const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
                            .toISOString().split('T')[0];
        if (lastLogin === yesterday) {
            result.user.streak = (result.user.streak || 0) + 1;
            result.increased = true;
        } else {
            result.user.streak = 1;
            result.increased = true;
        }
        result.user.lastLoginDate = todayDate;
        return result;
    }
    taskCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                const taskName = checkbox.dataset.task;
                const pointsGained = parseInt(checkbox.dataset.poin, 10);
                checkbox.disabled = true;
                currentUser.points += pointsGained;
                let dailyTasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}_${today}`)) || {};
                dailyTasks[taskName] = true;
                localStorage.setItem(`tasks_${currentUser.id}_${today}`, JSON.stringify(dailyTasks));
                pointsDisplay.textContent = currentUser.points;
                
                const levelInfo = getLevelInfo(currentUser.points, currentUser.streak);
                if (levelDisplay) {
                    levelDisplay.innerHTML = `
                        <div class="level-badge">${levelInfo.icon} ${levelInfo.name}</div>
                        <div class="level-number">Level ${levelInfo.level}</div>
                    `;
                }
                if (levelProgressBar) {
                    levelProgressBar.innerHTML = `
                        <div class="progress-track">
                            <div class="progress-fill" style="width: ${levelInfo.progressPercent}%"></div>
                        </div>
                        <div class="progress-text">
                            ${levelInfo.pointsToNext > 0 ? `${levelInfo.pointsToNext} poin lagi ke Level ${levelInfo.level + 1}` : 'Level Maksimal! 🌟'}
                        </div>
                    `;
                }
                
                saveCurrentUser(currentUser);
                showToast(`Tugas selesai: ${taskName.replace(/[-_]/g, ' ')} — +${pointsGained} Poin`, {type: 'success'});
                checkAllTasksDone(dailyTasks);
            }
        });
    });
    function checkAllTasksDone(dailyTasks) {
        const allDone = Object.keys(dailyTasks).length === taskCheckboxes.length;
        if (allDone) {
            const bonusPoin = 50;
            currentUser.points += bonusPoin;
            pointsDisplay.textContent = currentUser.points;
            saveCurrentUser(currentUser);
            setTimeout(() => {
                showToast(`Keren! Semua tugas selesai — Bonus +${bonusPoin} Poin! 🎉`, {type: 'celebrate', duration: 5000});
            }, 300);
        }
    }
    function saveCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        let users = JSON.parse(localStorage.getItem('healthBuddyUsers')) || [];
        const userIndex = users.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
            users[userIndex] = user;
            localStorage.setItem('healthBuddyUsers', JSON.stringify(users));
        }
        // Try to sync to backend if available
        (async () => {
            try {
                if (window.apiPing && await window.apiPing()) {
                    await window.apiUpdateUser(user.id, user);
                }
            } catch (err) {
                // silently ignore sync errors
                console.warn('Failed to sync user to API:', err.message);
            }
        })();
    }
    loadDashboard();
}
function setupCalmRoomPage() {
    loadNavbar();
    loadFooter();
    const currentUserJSON = localStorage.getItem('currentUser');
    if (!currentUserJSON) {
        window.location.href = 'index.html';
        return;
    }
    let currentUser = JSON.parse(currentUserJSON);
    
    // BREATHING CONFIGURATION
    const breathingTechniques = {
        box: {
            name: '4-4-4 Box Breathing',
            inhale: 4000,
            hold: 4000,
            exhale: 4000,
            cycles: 3,
            description: 'Teknik pernapasan kotak ini dirancang untuk menenangkan pikiran dan mengurangi stres. Ikuti visualisasi lingkaran di bawah.'
        },
        sleep: {
            name: '4-7-8 Pernapasan Tidur',
            inhale: 4000,
            hold: 7000,
            exhale: 8000,
            cycles: 4,
            description: 'Teknik pernapasan 4-7-8 yang terbukti membantu tidur lebih dalam dan nyenyak.'
        },
        energy: {
            name: 'Pernapasan Energi',
            inhale: 2000,
            hold: 1000,
            exhale: 2000,
            cycles: 5,
            description: 'Pernapasan cepat untuk meningkatkan energi dan semangat Anda sepanjang hari.'
        }
    };
    
    let currentTechnique = 'box';
    let breathingActive = false;
    let breathingTimer = 0;
    let breathingIntervalId = null;
    let currentCycle = 0;
    
    const breathingVisual = document.getElementById('breathing-visual');
    const breathingText = document.getElementById('breathing-text');
    const breathingTimerDisplay = document.getElementById('breathing-timer');
    const startBreathingBtn = document.getElementById('start-breathing-btn');
    const stopBreathingBtn = document.getElementById('stop-breathing-btn');
    const breathingRewardDiv = document.getElementById('breathing-reward');
    const rewardTextPara = document.getElementById('reward-text');
    const cycleCountSpan = document.getElementById('cycle-count');
    const totalCyclesSpan = document.getElementById('total-cycles');
    const breathingDurationSpan = document.getElementById('breathing-duration');
    const breathingDescriptionPara = document.getElementById('breathing-description');
    const breathingTechniqueTitleH2 = document.getElementById('breathing-technique-title');
    const audioPlayer = document.getElementById('background-audio');
    
    // UPDATE UI KETIKA TECHNIQUE DIPILIH
    document.querySelectorAll('.technique-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (breathingActive) {
                showToast('Hentikan latihan terlebih dahulu sebelum mengganti teknik', {type: 'info'});
                return;
            }
            document.querySelectorAll('.technique-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTechnique = btn.dataset.technique;
            const tech = breathingTechniques[currentTechnique];
            breathingTechniqueTitleH2.textContent = tech.name;
            breathingDescriptionPara.textContent = tech.description;
            totalCyclesSpan.textContent = tech.cycles;
            const duration = ((tech.inhale + tech.hold + tech.exhale) * tech.cycles) / 1000 / 60;
            breathingDurationSpan.textContent = (Math.ceil(duration * 10) / 10).toFixed(1) + '-' + (Math.ceil((duration + 1) * 10) / 10).toFixed(1);
            cycleCountSpan.textContent = '0';
            breathingText.textContent = 'Siap Mulai';
            breathingTimerDisplay.textContent = '0:00';
            breathingRewardDiv.style.display = 'none';
        });
    });
    
    function updateTimer() {
        const minutes = Math.floor(breathingTimer / 60);
        const seconds = breathingTimer % 60;
        breathingTimerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    function startBreathingCycle() {
        if (!breathingActive) return;
        
        const tech = breathingTechniques[currentTechnique];
        let phaseTime = 0;
        
        breathingText.textContent = 'Tarik Napas';
        breathingVisual.classList.add('breathing-visual');
        
        setTimeout(() => {
            if (!breathingActive) return;
            breathingText.textContent = 'Tahan';
        }, tech.inhale);
        
        setTimeout(() => {
            if (!breathingActive) return;
            breathingText.textContent = 'Buang Napas';
        }, tech.inhale + tech.hold);
        
        setTimeout(() => {
            if (!breathingActive) return;
            currentCycle++;
            cycleCountSpan.textContent = currentCycle;
            
            if (currentCycle < tech.cycles) {
                startBreathingCycle();
            } else {
                completeBreathingSession();
            }
        }, tech.inhale + tech.hold + tech.exhale);
    }
    
    function completeBreathingSession() {
        breathingActive = false;
        breathingText.textContent = 'Selesai!';
        clearInterval(breathingIntervalId);
        
        startBreathingBtn.style.display = 'inline-block';
        stopBreathingBtn.style.display = 'none';
        
        const sessionDurationSeconds = breathingTimer;
        const minDuration = 120; // 2 menit
        
        if (sessionDurationSeconds >= minDuration) {
            currentUser.points += 5;
            const levelInfo = getLevelInfo(currentUser.points, currentUser.streak);
            updatePointsDisplay(currentUser, levelInfo);
            saveCurrentUser(currentUser);
            
            rewardTextPara.innerHTML = `
                <strong>Keren!</strong> Anda telah menyelesaikan latihan pernapasan selama ${Math.floor(sessionDurationSeconds / 60)}:${(sessionDurationSeconds % 60).toString().padStart(2, '0')}.<br>
                <strong>+5 Poin</strong> telah ditambahkan ke akun Anda! Level: ${levelInfo.name} (${levelInfo.points}/${levelInfo.nextLevel ? levelInfo.nextLevel.minPoints : 'Maksimal'})
            `;
            breathingRewardDiv.style.display = 'block';
            showToast('Latihan selesai! +5 Poin ditambahkan', {type: 'success'});
        } else {
            rewardTextPara.innerHTML = `
                <strong>Hampir!!</strong> Latihan pernapasan minimal 2 menit untuk mendapatkan poin. Anda telah berlatih ${Math.floor(sessionDurationSeconds / 60)}:${(sessionDurationSeconds % 60).toString().padStart(2, '0')}.<br>
                Coba lagi dan lakukan minimal 2 menit untuk +5 Poin!
            `;
            breathingRewardDiv.style.display = 'block';
        }
    }
    
    startBreathingBtn.addEventListener('click', () => {
        breathingActive = true;
        breathingTimer = 0;
        currentCycle = 0;
        cycleCountSpan.textContent = '0';
        breathingRewardDiv.style.display = 'none';
        
        startBreathingBtn.style.display = 'none';
        stopBreathingBtn.style.display = 'inline-block';
        
        breathingIntervalId = setInterval(() => {
            breathingTimer++;
            updateTimer();
        }, 1000);
        
        startBreathingCycle();
    });
    
    stopBreathingBtn.addEventListener('click', () => {
        breathingActive = false;
        clearInterval(breathingIntervalId);
        breathingText.textContent = 'Berhenti';
        startBreathingBtn.style.display = 'inline-block';
        stopBreathingBtn.style.display = 'none';
        showToast('Latihan berhenti. Coba lagi untuk mendapatkan poin!', {type: 'info'});
    });
    
    function updatePointsDisplay(user, levelInfo) {
        const pointsDisplay = document.getElementById('total-points');
        const levelDisplay = document.getElementById('user-level');
        const levelProgressBar = document.getElementById('level-progress-bar');
        
        if (pointsDisplay) pointsDisplay.textContent = user.points;
        if (levelDisplay) {
            levelDisplay.innerHTML = `
                <div class="level-badge">${levelInfo.icon} ${levelInfo.name}</div>
                <div class="level-number">Level ${levelInfo.level}</div>
            `;
        }
        if (levelProgressBar) {
            levelProgressBar.innerHTML = `
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${levelInfo.progressPercent}%"></div>
                </div>
                <div class="progress-text">
                    ${levelInfo.pointsToNext > 0 ? `${levelInfo.pointsToNext} poin lagi ke Level ${levelInfo.level + 1}` : 'Level Maksimal! 🌟'}
                </div>
            `;
        }
    }
    
    function saveCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        let users = JSON.parse(localStorage.getItem('healthBuddyUsers')) || [];
        const userIndex = users.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
            users[userIndex] = user;
            localStorage.setItem('healthBuddyUsers', JSON.stringify(users));
        }
    }
    
    // AUDIO SETUP
    if (audioPlayer) {
        audioPlayer.loop = true;
        audioPlayer.addEventListener('error', function() {
            const errorMsg = document.getElementById('audio-error-msg');
            if (errorMsg) {
                errorMsg.style.display = 'block';
            }
            console.error('Audio failed to load:', audioPlayer.error);
        });
        const controlsWrapper = document.createElement('div');
        controlsWrapper.className = 'audio-controls';
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'audio-toggle-btn';
        toggleBtn.className = 'btn btn-secondary';
        toggleBtn.type = 'button';
        toggleBtn.textContent = '▶ Play audio';
        toggleBtn.setAttribute('aria-pressed', 'false');
        controlsWrapper.appendChild(toggleBtn);
        const audioContainer = audioPlayer.closest('.audio-player-container');
        if (audioContainer) {
            audioContainer.appendChild(controlsWrapper);
        }
        audioPlayer.addEventListener('play', () => {
            toggleBtn.textContent = '⏸ Pause audio';
            toggleBtn.setAttribute('aria-pressed', 'true');
        });
        audioPlayer.addEventListener('pause', () => {
            toggleBtn.textContent = '▶ Play audio';
            toggleBtn.setAttribute('aria-pressed', 'false');
        });
        toggleBtn.addEventListener('click', async () => {
            if (audioPlayer.paused) {
                try {
                    const playPromise = audioPlayer.play();
                    if (playPromise !== undefined) {
                        await playPromise;
                    }
                } catch (err) {
                    console.error('Playback error:', err);
                    showToast('Tidak bisa memainkan audio. Periksa apakah file ada.', {type: 'info', duration: 4000});
                }
            } else {
                audioPlayer.pause();
            }
        });
        const tryAutoPlay = async () => {
            try {
                const playPromise = audioPlayer.play();
                if (playPromise !== undefined) {
                    await playPromise;
                    toggleBtn.textContent = '⏸ Pause audio';
                    toggleBtn.setAttribute('aria-pressed', 'true');
                }
            } catch (e) {
                console.info('Autoplay blocked by browser (normal behavior)');
            }
        };
        const autoPlayOnce = function() {
            tryAutoPlay();
            document.removeEventListener('click', autoPlayOnce);
        };
        document.addEventListener('click', autoPlayOnce);
    }
}
function setupHelpPage() {
    loadNavbar();
    loadFooter();
    if (!localStorage.getItem('currentUser')) {
        window.location.href = 'index.html';
        return;
    }
    console.log("Halaman Bantuan dimuat.");
}
function showToast(message, options = {}) {
    const { duration = 3000, type = 'info' } = options;
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    if (type === 'celebrate') {
        showCelebrateModal(message);
        return;
    }
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<div class="toast-message">${message}</div>`;
    container.appendChild(toast);
    requestAnimationFrame(() => {
        toast.classList.add('visible');
    });
    const hide = () => {
        toast.classList.remove('visible');
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 350);
    };
    let finalDuration = duration;
    if (!options.duration) {
        if (type === 'info' || type === 'success') finalDuration = 3500;
        else finalDuration = 3500;
    }
    if (finalDuration > 0) {
        setTimeout(hide, finalDuration);
    }
    toast.addEventListener('click', hide);
    return toast;
}
function showCelebrateModal(title = 'Selamat!', subtitle = '') {
    let overlay = document.getElementById('celebrate-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'celebrate-overlay';
        overlay.className = 'celebrate-overlay';
        overlay.innerHTML = `
            <div class="celebrate-card" role="dialog" aria-modal="true">
                <div class="celebrate-header">
                    <img src="./assets/celebrate.png" alt="Celebrate illustration" class="celebrate-illustration">
                    <div style="flex:1">
                        <div class="celebrate-title">${title}</div>
                        <div class="celebrate-sub">${subtitle}</div>
                    </div>
                </div>
                <div class="celebrate-actions">
                    <button class="celebrate-btn share" id="celebrate-share">Share progress</button>
                    <button class="celebrate-btn ok" id="celebrate-ok">Oke</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        const okBtn = overlay.querySelector('#celebrate-ok');
        const shareBtn = overlay.querySelector('#celebrate-share');
        okBtn.addEventListener('click', () => {
            overlay.classList.remove('active');
            setTimeout(() => { overlay.remove(); }, 300);
        });
        shareBtn.addEventListener('click', async () => {
            const text = `${title} — ${subtitle}`;
            if (navigator.share) {
                try {
                    await navigator.share({ title: 'Health Buddy', text });
                } catch (e) {
                    console.warn('Share canceled', e);
                }
            } else {
                try {
                    await navigator.clipboard.writeText(text);
                    showToast('Progress copied to clipboard!', {type: 'info', duration: 3000});
                } catch (err) {
                    showToast('Tidak dapat membagikan progress.', {type: 'info', duration: 3000});
                }
            }
        });
    }
    requestAnimationFrame(() => { overlay.classList.add('active'); });
}
function initAccordion() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const accordionItem = header.parentElement;
            const accordionContent = accordionItem.querySelector('.accordion-content');
            const accordionIcon = header.querySelector('.accordion-icon');
            document.querySelectorAll('.accordion-item').forEach(item => {
                if (item !== accordionItem) {
                    item.classList.remove('active');
                    item.querySelector('.accordion-content').style.maxHeight = null;
                    item.querySelector('.accordion-icon').textContent = '+';
                }
            });
            accordionItem.classList.toggle('active');
            if (accordionItem.classList.contains('active')) {
                accordionContent.style.maxHeight = accordionContent.scrollHeight + 'px';
                accordionIcon.textContent = '−';
            } else {
                accordionContent.style.maxHeight = null;
                accordionIcon.textContent = '+';
            }
        });
    });
}
document.addEventListener('DOMContentLoaded', initAccordion);
function loadFooter() {
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (!footerPlaceholder) return;
    footerPlaceholder.innerHTML = `
        <footer class="footer">
            <div class="container">
                <div class="footer-content">
                    <div class="footer-section">
                        <h4>Health Buddy</h4>
                        <p>Aplikasi kesehatan mental dan fisik untuk meningkatkan kualitas hidup Anda setiap hari.</p>
                    </div>
                    <div class="footer-section">
                        <h5>Navigasi</h5>
                        <ul>
                            <li><a href="dashboard.html">Beranda</a></li>
                            <li><a href="tenang.html">Ruang Tenang</a></li>
                            <li><a href="bantuan.html">Bantuan</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h5>Kontak</h5>
                        <ul>
                            <li>📧 <a href="mailto:support@healthbuddy.com">support@healthbuddy.com</a></li>
                            <li>🌐 www.healthbuddy.com</li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2025 Health Buddy. Dibuat oleh Raditya Bintang Pratama</p>
                </div>
            </div>
        </footer>
    `;
}
function setupSettingsPage() {
    loadNavbar();
    loadFooter();
}
function setupCommunityPage() {
    loadNavbar();
    loadFooter();
    const currentUserJSON = localStorage.getItem('currentUser');
    if (!currentUserJSON) {
        window.location.href = 'index.html';
        return;
    }
    let currentUser = JSON.parse(currentUserJSON);
    const userId = currentUser.id;
    const username = currentUser.username;
    const postsKey = 'communityPosts';
    const forumPostsContainer = document.getElementById('forum-posts');
    const newPostForm = document.getElementById('new-post-form');
    const postContentInput = document.getElementById('post-content');
    const postCategorySelect = document.getElementById('post-category');
    
    const categoryLabels = {
        '': 'Umum',
        'mental': 'Kesehatan Mental',
        'healthy': 'Tugas Sehat',
        'achievement': 'Pencapaian',
        'qa': 'Tanya Jawab',
        'calm': 'Ruang Tenang'
    };
    
    const categoryColors = {
        '': '#9E9E9E',
        'mental': '#2196F3',
        'healthy': '#4CAF50',
        'achievement': '#FF9800',
        'qa': '#9C27B0',
        'calm': '#00BCD4'
    };
    
    function getLevelName(points) {
        const levels = [
            { level: 1, name: 'Novice', minPoints: 0, icon: '🌱' },
            { level: 2, name: 'Beginner', minPoints: 50, icon: '🌿' },
            { level: 3, name: 'Practitioner', minPoints: 150, icon: '🍃' },
            { level: 4, name: 'Dedicated', minPoints: 300, icon: '🌳' },
            { level: 5, name: 'Wellness Seeker', minPoints: 500, icon: '💚' },
            { level: 6, name: 'Health Advocate', minPoints: 750, icon: '⭐' },
            { level: 7, name: 'Mindful Master', minPoints: 1000, icon: '✨' },
            { level: 8, name: 'Vitality Champion', minPoints: 1500, icon: '🏆' },
            { level: 9, name: 'Wellness Guardian', minPoints: 2000, icon: '👑' },
            { level: 10, name: 'Health Master', minPoints: 3000, icon: '🌟' }
        ];
        
        for (let i = levels.length - 1; i >= 0; i--) {
            if (points >= levels[i].minPoints) {
                return `${levels[i].icon} ${levels[i].name}`;
            }
        }
        return '🌱 Novice';
    }
    
    function loadPosts() {
        const posts = JSON.parse(localStorage.getItem(postsKey)) || [];
        if (forumPostsContainer) {
            if (posts.length === 0) {
                forumPostsContainer.innerHTML = '<p>Belum ada post komunitas. Jadilah yang pertama!</p>';
                return;
            }
            forumPostsContainer.innerHTML = posts.map((post, index) => {
                const postUser = JSON.parse(localStorage.getItem('healthBuddyUsers')).find(u => u.id === post.userId) || {};
                const userLevel = getLevelName(postUser.points || 0);
                const categoryColor = categoryColors[post.category] || '#9E9E9E';
                const categoryLabel = categoryLabels[post.category] || 'Umum';
                const postDate = new Date(post.date).toLocaleString('id-ID', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                return `
                    <div class="forum-post">
                        <div class="post-header">
                            <div class="post-info">
                                <div class="post-author-level">
                                    <div class="post-author">${post.author}</div>
                                    <div class="post-level">${userLevel}</div>
                                </div>
                                <div class="post-date">${postDate}</div>
                            </div>
                            <div class="post-category" style="background-color: ${categoryColor}">
                                # ${categoryLabel}
                            </div>
                        </div>
                        <div class="post-content">${post.content}</div>
                        <div class="post-engagement">
                            <div class="engagement-stat">
                                <span class="stat-icon">❤️</span>
                                <span class="stat-count">${post.likes || 0}</span>
                            </div>
                            <div class="engagement-stat">
                                <span class="stat-icon">💬</span>
                                <span class="stat-count">${post.comments || 0}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
    
    if (newPostForm && postContentInput) {
        newPostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const content = postContentInput.value.trim();
            if (!content) {
                showToast('Isi konten post terlebih dahulu!', {type: 'info'});
                return;
            }
            
            const category = postCategorySelect ? postCategorySelect.value : '';
            const posts = JSON.parse(localStorage.getItem(postsKey)) || [];
            
            const newPost = {
                author: username,
                userId: userId,
                content: content,
                category: category,
                date: new Date().toISOString(),
                likes: 0,
                comments: 0
            };
            
            posts.unshift(newPost);
            localStorage.setItem(postsKey, JSON.stringify(posts));
            postContentInput.value = '';
            if (postCategorySelect) postCategorySelect.value = '';
            
            // REWARD: Berikan 5 poin untuk membuat post
            currentUser.points += 5;
            const levelInfo = getLevelInfo(currentUser.points, currentUser.streak);
            saveCurrentUser(currentUser);
            
            loadPosts();
            showToast('Post berhasil dikirim! +5 Poin untuk kontribusi Anda', {type: 'success'});
        });
    }
    
    function saveCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        let users = JSON.parse(localStorage.getItem('healthBuddyUsers')) || [];
        const userIndex = users.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
            users[userIndex] = user;
            localStorage.setItem('healthBuddyUsers', JSON.stringify(users));
        }
    }
    
    loadPosts();
}