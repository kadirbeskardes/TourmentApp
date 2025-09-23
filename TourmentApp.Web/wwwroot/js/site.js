
// Performance optimizations and error handling
(function() {
    'use strict';
    
    // Debounce utility
    function debounce(func, wait, immediate) {
        let timeout;
        return function() {
            const context = this, args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }

    // Throttle utility
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Cache for frequently accessed DOM elements
    const domCache = new Map();
    
    function getCachedElement(selector) {
        if (!domCache.has(selector)) {
            domCache.set(selector, $(selector));
        }
        return domCache.get(selector);
    }

    // Utility: detect if a returned HTML string actually contains a full document (layout) instead of a partial.
    function _isFullDocument(html) {
        if (typeof html !== 'string') return false;
        return /<html[\s\S]*<head/i.test(html) && /<body[\s\S]*<\/body>/i.test(html);
    }

    function _renderIntoMatchup(html) {
        if (_isFullDocument(html)) {
            // Full layout got injected (likely an unexpected redirect). Safest approach: reload top window.
            window.location.reload();
            return;
        }
        const container = getCachedElement('#matchup-container');
        container.html(html);
        
        // Trigger custom event for analytics/tracking
        container.trigger('matchup:rendered');
    }

    // Improved error handling with retry mechanism
    function makeRequest(url, options = {}) {
        const maxRetries = 3;
        let retryCount = 0;
        
        function attemptRequest() {
            return new Promise((resolve, reject) => {
                $.ajax({
                    url: url,
                    timeout: 10000, // 10 second timeout
                    ...options
                })
                .done(resolve)
                .fail((xhr, textStatus, errorThrown) => {
                    if (retryCount < maxRetries && (xhr.status >= 500 || textStatus === 'timeout')) {
                        retryCount++;
                        setTimeout(() => {
                            attemptRequest().then(resolve).catch(reject);
                        }, 1000 * retryCount); // Exponential backoff
                    } else {
                        reject(xhr);
                    }
                });
            });
        }
        
        return attemptRequest();
    }

    window.initializePlayScreen = function(testId) {
        $(document).ready(function () {
            loadMatchup(testId);

            function loadMatchup(currentTestId) {
                const container = getCachedElement('#matchup-container');
                container.html('<div class="loading-indicator" role="status" aria-live="polite">Loading matchup...</div>');
                
                makeRequest('/Play/GetMatchup?testId=' + currentTestId)
                    .then(data => _renderIntoMatchup(data))
                    .catch(xhr => {
                        if (xhr.status === 401) {
                            window.location = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname + window.location.search);
                        } else {
                            container.html('<div class="error-message" role="alert">Failed to load matchup. Please try again.</div>');
                        }
                    });
            }

            // Use event delegation with throttling to prevent double-clicks
            $(document).on('click', '.select-option-btn', throttle(function (e) {
                e.preventDefault();
                const $this = $(this);
                
                // Prevent multiple clicks
                if ($this.hasClass('processing')) return;
                $this.addClass('processing');
                
                const winnerId = $this.data('option-id');
                const currentTestId = $this.closest('[data-test-id]').data('test-id');
                const token = $('input[name="__RequestVerificationToken"]').val();

                const container = getCachedElement('#matchup-container');
                container.html('<div class="loading-indicator" role="status" aria-live="polite">Submitting choice...</div>');

                makeRequest('/Play/SubmitChoice', {
                    type: 'POST',
                    data: { 
                        testId: currentTestId, 
                        winnerOptionId: winnerId, 
                        __RequestVerificationToken: token 
                    }
                })
                .then(data => {
                    // If server signals completion via JSON
                    if (data && typeof data === 'object' && data.finished) {
                        window.location = data.redirectUrl;
                        return;
                    }
                    // Otherwise treat as HTML partial
                    _renderIntoMatchup(data);
                })
                .catch(xhr => {
                    if (xhr.status === 401) {
                        window.location = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname + window.location.search);
                    } else {
                        container.html('<div class="error-message" role="alert">Failed to submit choice. Please try again.</div>');
                    }
                })
                .finally(() => {
                    $this.removeClass('processing');
                });
            }, 500)); // 500ms throttle
        });
    };

    // Initialize performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', function() {
            setTimeout(function() {
                const perfData = performance.getEntriesByType('navigation')[0];
                if (perfData && perfData.loadEventEnd > 0) {
                    console.log('Page load time:', perfData.loadEventEnd - perfData.fetchStart, 'ms');
                }
            }, 0);
        });
    }

    // Service Worker registration for PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            // Skip service worker on authentication pages to prevent logout issues
            if (window.location.pathname.includes('/Account/')) {
                console.log('Skipping service worker on auth page');
                return;
            }
            
            navigator.serviceWorker.register('/sw.js')
                .then(function(registration) {
                    console.log('SW registered: ', registration);
                    // Force update to get latest SW version
                    registration.update();
                })
                .catch(function(registrationError) {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }

})();