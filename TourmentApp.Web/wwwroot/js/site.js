
// Utility: detect if a returned HTML string actually contains a full document (layout) instead of a partial.
function _isFullDocument(html) {
    if (typeof html !== 'string') return false;
    return /<html[\s\S]*<head/i.test(html) && /<body[\s\S]*<\/body>/i.test(html);
}

function _renderIntoMatchup(html) {
    if (_isFullDocument(html)) {
        // Full layout got injected (likely an unexpected redirect). Safest approach: reload top window.
        // Try to extract a canonical redirect hint (title) but simple reload is fine.
        window.location.reload();
        return;
    }
    $('#matchup-container').html(html);
}

function initializePlayScreen(testId) {
    $(document).ready(function () {
        loadMatchup(testId);

        function loadMatchup(currentTestId) {
            $('#matchup-container').html('<div class="loading-indicator">Loading matchup...</div>');
            $.get('/Play/GetMatchup?testId=' + currentTestId, function (data) {
                _renderIntoMatchup(data);
            }).fail(function (xhr) {
                if (xhr.status === 401) {
                    window.location = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname + window.location.search);
                } else {
                    $('#matchup-container').html('<div class="error-message">Failed to load matchup. Please try again.</div>');
                }
            });
        }

        $(document).on('click', '.select-option-btn', function () {
            let winnerId = $(this).data('option-id');
            let currentTestId = $(this).closest('[data-test-id]').data('test-id');
            let token = $('input[name="__RequestVerificationToken"]').val();

            $('#matchup-container').html('<div class="loading-indicator">Submitting choice...</div>');

            $.post('/Play/SubmitChoice', { testId: currentTestId, winnerOptionId: winnerId, __RequestVerificationToken: token }, function (data) {
                // If server signals completion via JSON
                if (data && typeof data === 'object' && data.finished) {
                    window.location = data.redirectUrl;
                    return;
                }
                // Otherwise treat as HTML partial
                _renderIntoMatchup(data);
            }).fail(function (xhr) {
                if (xhr.status === 401) {
                    window.location = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname + window.location.search);
                } else {
                    $('#matchup-container').html('<div class="error-message">Failed to submit choice. Please try again.</div>');
                }
            });
        });
    });
}