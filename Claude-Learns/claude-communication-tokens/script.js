
    // Read config from HTML data attributes
    const _root = document.documentElement;
    const COURSE_ID = _root.getAttribute('data-course-id') || 'course';
    const CHAPTER_NUM = parseInt(_root.getAttribute('data-chapter-num') || '0');
    const TOTAL = parseInt(_root.getAttribute('data-total-chapters') || '1');


    // Theme
    function initTheme() {
        const saved = localStorage.getItem('learn-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);
        updateThemeIcon(saved);
    }
    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('learn-theme', next);
        updateThemeIcon(next);
    }
    function updateThemeIcon(theme) {
        document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
            btn.textContent = theme === 'dark' ? '\u2600' : '\u263E';
        });
    }

    // Progress
    function getProgress() {
        const data = localStorage.getItem('learn-progress-' + COURSE_ID);
        return data ? JSON.parse(data) : {};
    }
    function saveProgress(chapterNum, completed) {
        const progress = getProgress();
        progress[chapterNum] = completed;
        localStorage.setItem('learn-progress-' + COURSE_ID, JSON.stringify(progress));
    }
    function getCompletedCount() {
        return Object.values(getProgress()).filter(v => v).length;
    }

    // Scroll progress
    function updateScrollProgress() {
        const winScroll = document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        const fill = document.getElementById('progress-fill');
        if (fill) fill.style.width = scrolled + '%';
    }

    // Check yourself
    function toggleAnswer(el) {
        const item = el.closest('.check-item');
        const answer = item.querySelector('.check-answer');
        const isOpen = item.classList.contains('revealed');
        if (isOpen) { item.classList.remove('revealed'); answer.classList.remove('open'); }
        else { item.classList.add('revealed'); answer.classList.add('open'); }
    }

    // Complete chapter
    function toggleComplete() {
        const btn = document.getElementById('complete-btn');
        const progress = getProgress();
        const isComplete = !!progress[CHAPTER_NUM];
        saveProgress(CHAPTER_NUM, !isComplete);
        if (!isComplete) {
            btn.classList.add('done');
            btn.textContent = btn.getAttribute('data-done-text');
        } else {
            btn.classList.remove('done');
            btn.textContent = btn.getAttribute('data-mark-text');
        }
        updateSidebarProgress();
    }

    // Sidebar progress
    function updateSidebarProgress() {
        const progress = getProgress();
        const completed = getCompletedCount();
        const pct = TOTAL > 0 ? Math.round((completed / TOTAL) * 100) : 0;

        const fill = document.getElementById('sidebar-progress-fill');
        const text = document.getElementById('sidebar-progress-text');
        if (fill) fill.style.width = pct + '%';
        if (text) text.textContent = completed + '/' + TOTAL;

        document.querySelectorAll('.sidebar-item[data-chapter]').forEach(item => {
            const num = parseInt(item.getAttribute('data-chapter'));
            if (progress[num]) item.classList.add('completed');
            else item.classList.remove('completed');
        });

        // Also update overview if present
        const oFill = document.getElementById('overview-fill');
        const oText = document.getElementById('overview-text');
        if (oFill) oFill.style.width = pct + '%';
        if (oText) oText.textContent = completed + ' / ' + TOTAL + ' (' + pct + '%)';

        document.querySelectorAll('.chapter-card[data-chapter]').forEach(card => {
            const num = parseInt(card.getAttribute('data-chapter'));
            const status = card.querySelector('.chapter-card-status');
            const numEl = card.querySelector('.chapter-card-num');
            if (progress[num]) {
                if (status) status.textContent = '\u2713';
                if (numEl) numEl.classList.add('completed');
            } else {
                if (status) status.textContent = '';
                if (numEl) numEl.classList.remove('completed');
            }
        });
    }

    // Mobile sidebar
    function toggleSidebar() {
        document.querySelector('.sidebar').classList.toggle('open');
        document.querySelector('.sidebar-overlay').classList.toggle('open');
    }

    // Init
    document.addEventListener('DOMContentLoaded', function() {
        initTheme();
        window.addEventListener('scroll', updateScrollProgress);

        const btn = document.getElementById('complete-btn');
        if (btn) {
            const progress = getProgress();
            if (progress[CHAPTER_NUM]) {
                btn.classList.add('done');
                btn.textContent = btn.getAttribute('data-done-text');
            }
        }

        updateSidebarProgress();
    });
    