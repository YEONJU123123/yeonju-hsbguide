document.addEventListener('DOMContentLoaded', () => {
    const tocItems = document.querySelectorAll('.toc-item');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const sidebar = document.querySelector('.sidebar');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const container = document.querySelector('.tab-content-container');

    // Create overlay for mobile
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    // Tab Switching
    tocItems.forEach(item => {
        item.addEventListener('click', (e) => {
            if (e.target.tagName.toLowerCase() === 'a') return;

            tocItems.forEach(t => t.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            item.classList.add('active');

            const targetId = item.getAttribute('data-target');
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.classList.add('active');
                container.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // Close mobile sidebar
            closeSidebar();
        });
    });

    // Sub-TOC smooth scrolling
    document.querySelectorAll('.toc-sub a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                const containerRect = container.getBoundingClientRect();
                const targetRect = targetElement.getBoundingClientRect();
                const scrollTop = container.scrollTop;
                const targetPosition = targetRect.top - containerRect.top + scrollTop - 20;

                container.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }

            closeSidebar();
        });
    });

    // Mobile menu toggle
    function openSidebar() {
        sidebar.classList.add('open');
        overlay.classList.add('show');
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            if (sidebar.classList.contains('open')) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });
    }

    overlay.addEventListener('click', closeSidebar);

    // Sub-Tabs (Tab 5)
    const subTabBtns = document.querySelectorAll('.sub-tab-btn');
    const subPanes = document.querySelectorAll('.sub-pane');

    subTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            subTabBtns.forEach(b => b.classList.remove('active'));
            subPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-subtab');
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });

    // ==========================================
    // Memo & Drawing Tools Logic
    // ==========================================
    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const toggleDrawBtn = document.getElementById('toggleDrawBtn');
    const clearDrawBtn = document.getElementById('clearDrawBtn');
    const toggleMemoBtn = document.getElementById('toggleMemoBtn');
    const memoPanel = document.getElementById('memoPanel');
    const closeMemoBtn = document.getElementById('closeMemoBtn');
    const memoTextarea = document.getElementById('memoTextarea');

    // --- Drawing Logic ---
    if (canvas && ctx) {
        let isDrawing = false;
        let isDrawMode = false;
        let currentPenColor = '#2c3e50'; // Default: Dark Slate (Premium Black)

        const colorPalette = document.getElementById('colorPalette');
        const colorBtns = document.querySelectorAll('.color-btn');

        colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                colorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentPenColor = btn.getAttribute('data-color');
                ctx.strokeStyle = currentPenColor;
            });
        });

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            ctx.strokeStyle = currentPenColor;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        toggleDrawBtn.addEventListener('click', () => {
            isDrawMode = !isDrawMode;
            if (isDrawMode) {
                canvas.classList.add('active');
                toggleDrawBtn.classList.add('active-mode');
                toggleDrawBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
                clearDrawBtn.classList.remove('hidden');
                if(colorPalette) colorPalette.classList.remove('hidden');
            } else {
                canvas.classList.remove('active');
                toggleDrawBtn.classList.remove('active-mode');
                toggleDrawBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
                clearDrawBtn.classList.add('hidden');
                if(colorPalette) colorPalette.classList.add('hidden');
            }
        });

        clearDrawBtn.addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });

        function startPosition(e) {
            if (!isDrawMode) return;
            isDrawing = true;
            draw(e);
        }

        function endPosition() {
            isDrawing = false;
            ctx.beginPath();
        }

        function draw(e) {
            if (!isDrawing || !isDrawMode) return;
            e.preventDefault(); // Prevent scrolling while drawing on touch devices
            
            let clientX, clientY;
            if (e.touches && e.touches.length > 0) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else {
                clientX = e.clientX;
                clientY = e.clientY;
            }

            ctx.lineTo(clientX, clientY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(clientX, clientY);
        }

        // Mouse Events
        canvas.addEventListener('mousedown', startPosition);
        canvas.addEventListener('mouseup', endPosition);
        canvas.addEventListener('mousemove', draw);
        
        // Touch/iPad Pencil Events
        canvas.addEventListener('touchstart', startPosition, { passive: false });
        canvas.addEventListener('touchend', endPosition);
        canvas.addEventListener('touchmove', draw, { passive: false });
    }

    // --- Memo Logic ---
    if (memoPanel) {
        // Load saved memo from local storage
        const savedMemo = localStorage.getItem('trainingMemo');
        if (savedMemo) {
            memoTextarea.value = savedMemo;
        }

        // Auto-save on input
        memoTextarea.addEventListener('input', () => {
            localStorage.setItem('trainingMemo', memoTextarea.value);
        });

        toggleMemoBtn.addEventListener('click', () => {
            memoPanel.classList.add('open');
        });

        closeMemoBtn.addEventListener('click', () => {
            memoPanel.classList.remove('open');
        });
    }
});
