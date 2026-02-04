import {BITLY_TOKEN} from "./secret.js"

//DOM
const form = document.getElementById("shortenForm");
const input = document.getElementById("urlInput");
const errorE1 = document.getElementById("urlError");
const resultsList = document.getElementById("resultsList");

//Local Storage
const STORAGE_KEY = "shortly.results";
let savedLinks = [];

function savedLinks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLinks));
}
function loadLinks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    savedLinks = stored? JSON.parse(stored) : [];
}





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

function addResultToUI(originalUrl, shortUrl) {
    const li = document.createElement("li");
    li.className = "result-item";

    li.innerHTML =
        `<div class="result-original">${originalUrl}</div>
         <div class= "result-right">
           <a class= "result-short" href="${shortUrl}" target="_blank" rel="noreferrer">
           ${shortUrl}
           </a>
           <button class="copy-btn" type="button">Copy</button>
        </div>`;

    resultsList.prepend(li);
}

async function shortenWithBitly(longUrl) {
    const res = await fetch("https://api-ssl.bitly.com/v4/shorten", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${BITLY_TOKEN}`,
            },
            body: JSON.stringify({ long_url: longUrl}),
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data?.message || "Bitly request failed");
        }
        return data.link; //returns the short url
    };

    //Events
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const value = input.value.trim();

        //Validation
        clearError();
        if (value === "") {
            showError("Please add a link");
            return;
        }
        if (!isValidUrl(value)) {
            showError("Please enter a valid URL");
            return;
        }
        try {
            const shortUrl = await shortenWithBitly(value);
            addResultToUI(value, shortUrl);
            input.value = "";
        } catch (err) {
            showError(err.message);
        }
    });

 // Copy button (event delegation)
resultsList.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;

    const shortLink = btn.parentElement.querySelector(".result-short").textContent;
    try {
        await navigator.clipboard.writeText(shortLink);
        btn.textContent = "Copied!";
        } catch {
        btn.textContent = "Failed";
        }
    });

