// ==UserScript==
// @name         HN ChatGPT Summarize
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Add ChatGPT summarize button to Hacker News articles
// @author       You
// @match        https://news.ycombinator.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function addSummarizeButtons() {
        // Find all story links
        const titleLines = document.querySelectorAll('.titleline');

        titleLines.forEach(titleLine => {
            // Get the main link
            const link = titleLine.querySelector('a');
            if (!link) return;

            const articleUrl = link.href;

            // Skip if it's a HN internal link
            if (articleUrl.includes('news.ycombinator.com/item?id=')) return;

            // Find the parent row and then the subtext row
            const athingRow = titleLine.closest('tr.athing');
            if (!athingRow) return;

            // Check if button already exists
            if (athingRow.dataset.summarizeAdded) return;

            // Get the next row which contains subtext
            let subtextRow = athingRow.nextElementSibling;
            if (!subtextRow) return;

            // Find the subline within subtext
            const subline = subtextRow.querySelector('.subline');
            if (!subline) return;

            // Create the summarize link
            const separator = document.createTextNode(' | ');
            const button = document.createElement('a');
            button.href = '#';
            button.textContent = 'summarize';
            button.style.cursor = 'pointer';

            button.addEventListener('click', (e) => {
                e.preventDefault();
                const prompt = encodeURIComponent(`Summarize the article ${articleUrl}`);
                const chatgptUrl = `https://chatgpt.com/?q=${prompt}`;
                window.open(chatgptUrl, '_blank');
            });

            // Add to subline
            subline.appendChild(separator);
            subline.appendChild(button);

            // Mark as processed
            athingRow.dataset.summarizeAdded = 'true';
        });
    }

    // Wait for page to fully load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addSummarizeButtons);
    } else {
        addSummarizeButtons();
    }

    // Also run after a short delay to catch any dynamic content
    setTimeout(addSummarizeButtons, 1000);

    // Watch for changes (for "More" button clicks)
    const observer = new MutationObserver((mutations) => {
        addSummarizeButtons();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
