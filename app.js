/**
 * 4C Framework — Interactive App
 * Handles: tabs, matrix cells, task level selector,
 * prompt builder, feedback tabs, checklist, scroll animations
 */

'use strict';

// ═══════════════════════════════════════════════════
// SCROLL REVEAL (IntersectionObserver)
// ═══════════════════════════════════════════════════
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
}

// ═══════════════════════════════════════════════════
// 4C MATRIX — Expand/Collapse cells
// ═══════════════════════════════════════════════════
function initMatrix() {
    const cells = document.querySelectorAll('.matrix-cell[data-c]');

    cells.forEach((cell) => {
        const handleExpand = () => {
            const wasExpanded = cell.classList.contains('expanded');

            // Collapse all
            cells.forEach((c) => c.classList.remove('expanded'));

            // Expand clicked (toggle)
            if (!wasExpanded) {
                cell.classList.add('expanded');
            }
        };

        cell.addEventListener('click', handleExpand);
        cell.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleExpand();
            }
        });
    });
}

// ═══════════════════════════════════════════════════
// DEEP DIVE TABS
// ═══════════════════════════════════════════════════
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;

            tabBtns.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            tabPanels.forEach((panel) => {
                panel.classList.remove('active');
                if (panel.id === `tab-${target}`) {
                    panel.classList.add('active');
                }
            });
        });
    });
}

// ═══════════════════════════════════════════════════
// 5W1H TABLE — Toggle tip on click (mobile support)
// ═══════════════════════════════════════════════════
function init5W1H() {
    const rows = document.querySelectorAll('.t5w-row');
    rows.forEach((row) => {
        row.addEventListener('click', () => {
            const tip = row.querySelector('.t5w-tip');
            if (!tip) return;

            const isOpen = tip.classList.contains('open');
            // Close all
            document.querySelectorAll('.t5w-tip.open').forEach((t) => t.classList.remove('open'));
            // Toggle this
            if (!isOpen) tip.classList.add('open');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.t5w-row')) {
            document.querySelectorAll('.t5w-tip.open').forEach((t) => t.classList.remove('open'));
        }
    });
}

// ═══════════════════════════════════════════════════
// TASK LEVEL SELECTOR
// ═══════════════════════════════════════════════════
function initLevelSelector() {
    const levelBtns = document.querySelectorAll('.level-btn');
    const levelRows = document.querySelectorAll('.lm-row');

    levelBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const level = btn.dataset.level;

            levelBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            levelRows.forEach((row) => {
                row.classList.remove('active-level');
                if (row.dataset.level === level) {
                    row.classList.add('active-level');
                }
            });
        });
    });
}

// ═══════════════════════════════════════════════════
// PROMPT BUILDER
// ═══════════════════════════════════════════════════
function initPromptBuilder() {
    const form = document.getElementById('builder-form');
    if (!form) return;

    const steps = document.querySelectorAll('.builder-step');
    const stepIndicators = document.querySelectorAll('.step-indicator');
    const outputArea = document.getElementById('builder-output');
    const outputContent = document.getElementById('output-content');
    const diagnoseResult = document.getElementById('diagnose-result');
    const diagnoseBtn = document.getElementById('diagnose-prompt');
    const resetBtn = document.getElementById('reset-builder');

    let currentStep = 1;
    let builderLevel = 'normal';

    // ── Step navigation ──
    function showStep(n) {
        steps.forEach((s) => s.classList.remove('active'));
        const target = form.querySelector(`.builder-step[data-step="${n}"]`);
        if (target) target.classList.add('active');

        stepIndicators.forEach((ind) => {
            const si = parseInt(ind.dataset.step);
            ind.classList.remove('active', 'done');
            if (si < n) ind.classList.add('done');
            else if (si === n) ind.classList.add('active');
        });

        // Apply skip fields based on builder level
        applySkipFields();
        currentStep = n;
    }

    function applySkipFields() {
        const skipFields = form.querySelectorAll('.skip-field');
        skipFields.forEach((field) => {
            const skip = field.dataset.skip;
            if (skip === builderLevel || (builderLevel === 'normal' && field.dataset.skip === 'quick')) {
                field.classList.add('show');
            } else {
                field.classList.remove('show');
            }
        });
    }

    // Next buttons
    form.querySelectorAll('.step-next').forEach((btn) => {
        btn.addEventListener('click', () => {
            const current = form.querySelector('.builder-step.active');
            const stepNum = parseInt(current.dataset.step);
            showStep(stepNum + 1);
            window.scrollBy({ top: 200, behavior: 'smooth' });
        });
    });

    // Prev buttons
    form.querySelectorAll('.step-prev').forEach((btn) => {
        btn.addEventListener('click', () => {
            const current = form.querySelector('.builder-step.active');
            const stepNum = parseInt(current.dataset.step);
            showStep(stepNum - 1);
            window.scrollBy({ top: 200, behavior: 'smooth' });
        });
    });

    // Builder level
    document.querySelectorAll('.blvl-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            builderLevel = btn.dataset.builderLevel;
            document.querySelectorAll('.blvl-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            applySkipFields();
        });
    });

    // ── Generate Prompt ──
    const generateBtn = document.getElementById('generate-prompt');
    generateBtn.addEventListener('click', () => {
        const prompt = buildPrompt();
        outputContent.textContent = prompt;
        outputArea.style.display = 'block';
        diagnoseResult.style.display = 'none';
        window.scrollBy({ top: 300, behavior: 'smooth' });
    });

    // ── Copy Prompt ──
    const copyBtn = document.getElementById('copy-prompt');
    copyBtn.addEventListener('click', () => {
        const text = outputContent.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const orig = copyBtn.innerHTML;
            copyBtn.innerHTML = '✓ Đã copy!';
            copyBtn.style.color = 'var(--success)';
            setTimeout(() => {
                copyBtn.innerHTML = orig;
                copyBtn.style.color = '';
            }, 2000);
        });
    });

    // ── Diagnose ──
    diagnoseBtn.addEventListener('click', () => {
        const diagnosis = diagnosePrompt();
        diagnoseResult.innerHTML = diagnosis.html;
        diagnoseResult.className = `diagnose-result ${diagnosis.level}`;
        diagnoseResult.style.display = 'block';
    });

    // ── Reset ──
    resetBtn.addEventListener('click', () => {
        form.reset();
        outputArea.style.display = 'none';
        diagnoseResult.style.display = 'none';
        showStep(1);
    });

    // ── Helper: Build prompt ──
    function buildPrompt() {
        const parts = [];
        const level = builderLevel;

        // C1
        const who = document.getElementById('f-who')?.value.trim();
        const what = document.getElementById('f-what')?.value.trim();
        const why = document.getElementById('f-why')?.value.trim();
        const other = document.getElementById('f-other')?.value.trim();

        if (level === 'important' || (level === 'normal' && (who || what || why || other))) {
            parts.push('## C1 — Context (Bối cảnh)');
            if (who) parts.push(`- Who: ${who}`);
            if (what) parts.push(`- What: ${what}`);
            if (why) parts.push(`- Why: ${why}`);
            if (other) parts.push(`- Where/When/How: ${other}`);
        } else if (level === 'normal' && !who && !what && !why && !other) {
            // Minimal context for normal
        }

        // C2
        const verb = document.getElementById('f-verb')?.value.trim();
        const output = document.getElementById('f-output')?.value.trim();
        const outcome = document.getElementById('f-outcome')?.value.trim();

        parts.push('');
        parts.push('## C2 — Commission (Việc giao + Kỳ vọng)');
        if (verb) parts.push(`1. Động từ: ${verb}`);
        if (output) parts.push(`2. Output: ${output}`);
        if (outcome) parts.push(`3. Outcome: ${outcome}`);

        // C3
        const data = document.getElementById('f-data')?.value.trim();
        const refs = document.getElementById('f-refs')?.value.trim();

        if (level !== 'quick' && (data || refs)) {
            parts.push('');
            parts.push('## C3 — Content (Nguyên liệu)');
            if (data) parts.push(`- Dữ liệu thô: ${data}`);
            if (refs) parts.push(`- Tài liệu/Mẫu tham chiếu: ${refs}`);
        }

        // C4
        const criteriaPos = document.getElementById('f-criteria-pos')?.value.trim();
        const criteriaNeg = document.getElementById('f-criteria-neg')?.value.trim();

        if (level !== 'quick' && (criteriaPos || criteriaNeg)) {
            parts.push('');
            parts.push('## C4 — Criteria (Tiêu chí)');
            if (criteriaPos) {
                parts.push('**✅ Phải đạt:**');
                criteriaPos.split('\n').forEach((line) => {
                    if (line.trim()) parts.push(line.trim());
                });
            }
            if (criteriaNeg) {
                parts.push('');
                parts.push('**❌ Cấm phạm:**');
                criteriaNeg.split('\n').forEach((line) => {
                    if (line.trim()) parts.push(line.trim());
                });
            }
        }

        if (parts.length === 0) {
            return '⚠️ Vui lòng điền ít nhất một mục để tạo prompt.';
        }

        return parts.join('\n');
    }

    // ── Helper: Diagnose prompt ──
    function diagnosePrompt() {
        const who = document.getElementById('f-who')?.value.trim();
        const what = document.getElementById('f-what')?.value.trim();
        const why = document.getElementById('f-why')?.value.trim();
        const other = document.getElementById('f-other')?.value.trim();
        const verb = document.getElementById('f-verb')?.value.trim();
        const output = document.getElementById('f-output')?.value.trim();
        const outcome = document.getElementById('f-outcome')?.value.trim();
        const data = document.getElementById('f-data')?.value.trim();
        const refs = document.getElementById('f-refs')?.value.trim();
        const criteriaPos = document.getElementById('f-criteria-pos')?.value.trim();
        const criteriaNeg = document.getElementById('f-criteria-neg')?.value.trim();

        const issues = [];
        const suggestions = [];

        if (builderLevel === 'important') {
            if (!who && !what && !why && !other) {
                issues.push('Thiếu Context — bài quan trọng cần bối cảnh rõ ràng');
            }
            if (!verb) issues.push('Thiếu động từ chính xác ở Commission');
            if (!output) issues.push('Thiếu mô tả output — AI không biết format gì');
            if (!criteriaPos && !criteriaNeg) issues.push('Thiếu Criteria — không có thước đo feedback');
        } else if (builderLevel === 'normal') {
            if (!verb) issues.push('Thiếu động từ ở Commission — AI có thể hiểu sai task');
            if (!output) issues.push('Thiếu mô tả output — nên thêm format/độ dài');
        }

        if (verb && verb.match(/giúp tôi|làm cho tôi|cho tôi/)) {
            suggestions.push('⚠️ Động từ "giúp tôi" / "làm cho tôi" quá mơ hồ — nên dùng động từ cụ thể hơn (viết, phân tích, so sánh...)');
        }

        if (criteriaPos && !criteriaNeg) {
            suggestions.push('💡 Đã có checklist dương — nên thêm checklist âm (từ cấm, phong cách cấm)');
        }

        if (!issues.length && !suggestions.length) {
            return {
                level: 'good',
                html: '✅ <strong>Brief tốt!</strong> Đã có đủ thông tin cần thiết. Copy prompt bên trên và dán vào AI.'
            };
        }

        if (issues.length > 0) {
            return {
                level: 'bad',
                html: `<strong>⚠️ Thiếu thông tin quan trọng:</strong><br>${issues.map(i => `• ${i}`).join('<br>')}${suggestions.length ? '<br><br>' + suggestions.join('<br>') : ''}`
            };
        }

        return {
            level: 'warn',
            html: `<strong>💡 Có thể cải thiện:</strong><br>${suggestions.join('<br>')}`
        };
    }
}

// ═══════════════════════════════════════════════════
// FEEDBACK TABS
// ═══════════════════════════════════════════════════
function initFeedbackTabs() {
    const tabBtns = document.querySelectorAll('.ftab-btn');
    const tabPanels = document.querySelectorAll('.ftab-panel');

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.ftab;

            tabBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            tabPanels.forEach((panel) => {
                panel.classList.remove('active');
                if (panel.id === `ftab-${target}`) {
                    panel.classList.add('active');
                }
            });
        });
    });

    // Copy feedback prompt buttons
    document.querySelectorAll('.copy-feedback').forEach((btn) => {
        btn.addEventListener('click', () => {
            const prompt = btn.dataset.prompt;
            navigator.clipboard.writeText(prompt).then(() => {
                const orig = btn.textContent;
                btn.textContent = '✓ Đã copy!';
                setTimeout(() => { btn.textContent = orig; }, 2000);
            });
        });
    });
}

// ═══════════════════════════════════════════════════
// HUMAN ACCOUNTABILITY CHECKLIST
// ═══════════════════════════════════════════════════
function initChecklist() {
    const checkboxes = document.querySelectorAll('.cl-checkbox');
    const fillBar = document.getElementById('checklist-fill');
    const label = document.getElementById('checklist-label');
    const readyDiv = document.getElementById('cr-ready');
    const notReadyDiv = document.getElementById('cr-not-ready');

    function updateChecklist() {
        const total = checkboxes.length;
        const checked = Array.from(checkboxes).filter((cb) => cb.checked).length;
        const pct = (checked / total) * 100;

        fillBar.style.width = `${pct}%`;
        label.textContent = `${checked} / ${total} câu trả lời`;

        // Update question states
        checkboxes.forEach((cb) => {
            const q = cb.closest('.cl-question');
            if (q) {
                if (cb.checked) q.classList.add('checked');
                else q.classList.remove('checked');
            }
        });

        if (checked === total) {
            readyDiv.style.display = 'block';
            notReadyDiv.style.display = 'none';
            triggerConfetti();
        } else {
            readyDiv.style.display = 'none';
            notReadyDiv.style.display = 'block';
        }
    }

    checkboxes.forEach((cb) => {
        cb.addEventListener('change', updateChecklist);
    });

    // Special case: Q3 warning highlight
    const q3 = document.getElementById('q3');
    const q3Warning = document.getElementById('q3-warning');
    if (q3 && q3Warning) {
        q3.addEventListener('change', () => {
            if (!q3.checked) {
                q3Warning.style.animation = 'pulse-warning 2s infinite';
            } else {
                q3Warning.style.animation = 'none';
            }
        });
    }
}

// ═══════════════════════════════════════════════════
// CONFETTI
// ═══════════════════════════════════════════════════
function triggerConfetti() {
    const existing = document.querySelector('.confetti-container');
    if (existing) existing.remove();

    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    const colors = ['#7C6FFF', '#4FC3F7', '#81C784', '#FFB74D', '#F06292', '#fff'];
    const count = 60;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.animationDuration = `${2 + Math.random() * 2}s`;
        piece.style.animationDelay = `${Math.random() * 0.5}s`;
        piece.style.transform = `rotate(${Math.random() * 360}deg)`;
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.width = `${6 + Math.random() * 6}px`;
        piece.style.height = `${6 + Math.random() * 6}px`;
        container.appendChild(piece);
    }

    setTimeout(() => container.remove(), 4000);
}

// ═══════════════════════════════════════════════════
// SMOOTH SCROLL for anchor links
// ═══════════════════════════════════════════════════
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });
}

// ═══════════════════════════════════════════════════
// INIT ALL
// ═══════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initMatrix();
    initTabs();
    init5W1H();
    initLevelSelector();
    initPromptBuilder();
    initFeedbackTabs();
    initChecklist();
    initSmoothScroll();
});
