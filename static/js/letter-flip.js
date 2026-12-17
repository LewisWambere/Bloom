(function () {
    "use strict";

    var card = document.getElementById("letterCard");

    if (!card) return;

    var buttons = Array.prototype.slice.call(
        card.querySelectorAll("[data-flip]")
    );

    var reverse = card.querySelector(".letter-reverse");
    var front = card.querySelector(".letter-front");


    function setFlipped(flipped) {

        card.classList.toggle("is-flipped", flipped);

        buttons.forEach(function (button) {

            button.setAttribute(
                "aria-pressed",
                String(flipped)
            );

        });

        front.setAttribute(
            "aria-hidden",
            String(flipped)
        );

        reverse.setAttribute(
            "aria-hidden",
            String(!flipped)
        );


        if (flipped) {

            window.dispatchEvent(
                new CustomEvent("bloom:bouquet-visible")
            );

        }

    }


    buttons.forEach(function (button) {

        button.addEventListener("click", function () {

            setFlipped(
                !card.classList.contains("is-flipped")
            );

        });

    });


    document.addEventListener("keydown", function (event) {

        if (
            event.key === "Escape" &&
            card.classList.contains("is-flipped")
        ) {

            setFlipped(false);

        }

    });

})();