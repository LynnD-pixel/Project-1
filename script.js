//DOM
const form = document.getElementById("shortenForm");
const input = document.getElementById("urlInput");
const errorE1 = document.getElementById("urlError");
const results = document.getElementById("resultsList");

function showError(message) {
    errorE1.textContent = message;
    input.classList.add("input-error");
}

function clearError() {
    errorE1.textContent = "";
    input.classList.remove("input-error");
}
function isValidUrl(value) {
    try {
        new URL(value);
        return true;
    } catch {
        return false;
    }
}

function addResult
