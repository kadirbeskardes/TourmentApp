




function initializePlayScreen(testId) {
    $(document).ready(function () {
        loadMatchup(testId);

        function loadMatchup(currentTestId) {
                        $('#matchup-container').html('<div class="loading-indicator">Loading matchup...</div>');
            $.get('/Play/GetMatchup?testId=' + currentTestId, function(data) {
                $('#matchup-container').html(data);
            }).fail(function() {
                $('#matchup-container').html('<div class="error-message">Failed to load matchup. Please try again.</div>');
            });
        }

        $(document).on('click', '.select-option-btn', function () {
            let winnerId = $(this).data('option-id');
            let currentTestId = $(this).closest('[data-test-id]').data('test-id');
            let token = $('input[name="__RequestVerificationToken"]').val();

                        $('#matchup-container').html('<div class="loading-indicator">Submitting choice...</div>');

            $.post('/Play/SubmitChoice', { testId: currentTestId, winnerOptionId: winnerId, __RequestVerificationToken: token }, function (data) {
                $('#matchup-container').html(data);
            }).fail(function() {
                $('#matchup-container').html('<div class="error-message">Failed to submit choice. Please try again.</div>');
            });
        });
    });
}