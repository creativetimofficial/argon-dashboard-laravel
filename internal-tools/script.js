document.addEventListener('DOMContentLoaded', () => {
    const regexInput = document.getElementById('regex-input');
    const testStringInput = document.getElementById('test-string');
    const highlights = document.querySelector('.highlights');
    const backdrop = document.querySelector('.backdrop');
    const errorMessage = document.getElementById('error-message');
    const copyBtn = document.getElementById('copy-btn');
    const cheatsheetItems = document.querySelectorAll('#cheatsheet-list li');

    // Sync scroll
    const handleScroll = () => {
        backdrop.scrollTop = testStringInput.scrollTop;
        backdrop.scrollLeft = testStringInput.scrollLeft;
    };

    testStringInput.addEventListener('scroll', handleScroll);

    // Escape HTML to prevent injection in highlights
    const escapeHtml = (text) => {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    // Apply highlights
    const applyHighlights = () => {
        const text = testStringInput.value;
        const pattern = regexInput.value;

        // Handle empty cases
        if (!text) {
            highlights.innerHTML = '';
            return;
        }

        if (!pattern) {
            highlights.innerHTML = escapeHtml(text);
            errorMessage.textContent = '';
            return;
        }

        try {
            // We are using 'g' flag implicitly as per UI ("/" input "/g")
            const regex = new RegExp(pattern, 'g');
            errorMessage.textContent = ''; // Clear error

            let resultHtml = '';
            let lastIndex = 0;
            let match;

            // Simple highlighting logic
            // We need to handle overlapping matches or zero-length matches carefully if we were building a full engine,
            // but for a basic highlighter, looping through matches works.
            // Note: exec() with 'g' advances lastIndex.

            // However, replace() is often easier for simple highlighting
            // But to preserve exact spacing/newlines and escape HTML, let's iterate.

            // Reset lastIndex just in case
            regex.lastIndex = 0;

            const matches = [];
            while ((match = regex.exec(text)) !== null) {
                matches.push({
                    start: match.index,
                    end: regex.lastIndex,
                    text: match[0]
                });
                if (match.index === regex.lastIndex) {
                    regex.lastIndex++; // Avoid infinite loop with zero-width matches
                }
            }

            lastIndex = 0;
            matches.forEach(m => {
                 // Add non-matched text before
                 resultHtml += escapeHtml(text.substring(lastIndex, m.start));
                 // Add matched text
                 resultHtml += `<mark>${escapeHtml(text.substring(m.start, m.end))}</mark>`;
                 lastIndex = m.end;
            });
            // Add remaining text
            resultHtml += escapeHtml(text.substring(lastIndex));

            // Fix for trailing newline not rendering in div
            if (resultHtml.endsWith('\n')) {
                resultHtml += '&nbsp;';
            }

            highlights.innerHTML = resultHtml;

        } catch (e) {
            errorMessage.textContent = e.message;
            highlights.innerHTML = escapeHtml(text);
        }
    };

    // Event listeners for inputs
    regexInput.addEventListener('input', applyHighlights);
    testStringInput.addEventListener('input', applyHighlights);

    // Cheatsheet interaction
    cheatsheetItems.forEach(item => {
        item.addEventListener('click', () => {
            const regex = item.getAttribute('data-regex');
            regexInput.value = regex;
            applyHighlights();
        });
    });

    // Copy to clipboard
    copyBtn.addEventListener('click', () => {
        const pattern = regexInput.value;
        if (pattern) {
            navigator.clipboard.writeText(pattern).then(() => {
                // visual feedback
                const originalColor = copyBtn.style.color;
                copyBtn.style.color = '#03dac6';
                setTimeout(() => {
                    copyBtn.style.color = originalColor;
                }, 1000);
            });
        }
    });

    // Initial run
    applyHighlights();
});
