
const button = document.getElementById("surpriseBtn");
const message = document.getElementById("message");

button.addEventListener("click", () => {
    message.classList.toggle("show");

    button.textContent = message.classList.contains("show")
        ? "A little more love for Muna ♡"
        : "Open Muna's little surprise ♡";
});

// Create floating flower petals
function createPetal() {
    const petal = document.createElement("div");

    petal.classList.add("falling-petal");

    petal.style.left = Math.random() * 100 + "vw";

    petal.style.animationDuration =
        (Math.random() * 4 + 5) + "s";

    document.body.appendChild(petal);

    setTimeout(() => {
        petal.remove();
    }, 9000);
}

setInterval(createPetal, 500);
