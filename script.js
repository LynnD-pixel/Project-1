import {BITLY_TOKEN} from "./secret.js"
const USE_MOCK = true; // Set to false to use real Bitly API (make sure to add token in secret.js)

//DOM
const form = document.getElementById("shortenForm");
const input = document.getElementById("urlInput");
const errorE1 = document.getElementById("urlError");
const resultsList = document.getElementById("resultsList");

//Local Storage
const STORAGE_KEY = "shortly.results";
let savedLinks = []; //id, originalurl, shorturl

function saveLinks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLinks));
}
function loadLinks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    savedLinks = stored? JSON.parse(stored) : [];
}
//Validation UI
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
//Rendering UI
function addResultToUI(linkObj) {
    const li = document.createElement("li");
    li.className = "result-item";
    li.dataset.id = linkObj.id;

    li.innerHTML =
        `<div class="result-original">${linkObj.originalUrl}</div>
         <div class= "result-right">
           <a class= "result-short" href="${linkObj.shortUrl}" target="_blank" rel="noreferrer">
           ${linkObj.shortUrl}
           </a>
           <button class="copy-btn" type="button">Copy</button>
        </div>`;

    resultsList.prepend(li);
}


function renderSavedLinks() {
    resultsList.innerHTML = "";
    savedLinks.slice().reverse().forEach(addResultToUI);
}

//BITLY API call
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

    //Event listeners
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const value = input.value.trim();

        //Validation
        clearError();
        if (value === "") return showError("Please add a link");
        if (!isValidUrl(value)) return showError("Please enter a valid URL");
        try {
            const shortUrl = USE_MOCK ? `https://short.ly/${Math.random().toString(36).slice(2, 8)}` : await shortenWithBitly(value);
            // const shortUrl = await shortenWithBitly(value);
            const linkObj = {
                id: Date.now(),
                originalUrl: value,
                shortUrl: shortUrl,
            };

            savedLinks.push(linkObj);
            saveLinks();

            addResultToUI(linkObj);
            input.value = "";
        } catch (err) {
            showError(err.message);
        }
    });

 // Copy button (event delegation)
resultsList.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const shortLink = btn.parentElement.querySelector(".result-short").textContent.trim();
    try {
        await navigator.clipboard.writeText(shortLink);

        document.querySelectorAll(".copy-btn").forEach((b) => {
            b.textContent ="Copy";
            b.classList.remove("copied");
        });
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        } catch {
        btn.textContent = "Failed";
        }
        setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("copied");
        }, 2000);
    });

loadLinks();
renderSavedLinks();


//Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");

if (navToggle && navMenu) {
  if (navToggle.textContent.trim() === "") navToggle.textContent = "☰";

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.textContent = isOpen ? "✕" : "☰";
  });
 //close menu after clicking a link
//  navMenu.addEventListener("click", (e) => {
//     if (e.target.tagName.toLowerCase() === "a") {
//       navMenu.classList.remove("open");
//       navToggle.setAttribute("aria-expanded", "false");
//       navToggle.textContent = "☰";
//     }
//   });
}
