
const enterButton = document.getElementById("enterButton");

enterButton.addEventListener("click", () => {

    enterButton.textContent = "A little world is opening for you, Muna...";

    enterButton.disabled = true;

    setTimeout(() => {
        window.location.href = "/story";
    }, 1000);

});
