const storybook = document.getElementById("storybook");
const chapterPanel = document.getElementById("chapterPanel");
const chapterStatus = document.getElementById("chapterStatus");
const chapterTitle = document.getElementById("chapterTitle");
const chapterText = document.getElementById("chapterText");
const chapterArt = document.getElementById("chapterArt");
const chapterCaption = document.getElementById("chapterCaption");
const previousButton = document.getElementById("previousChapter");
const nextButton = document.getElementById("nextChapter");
const finishLink = document.getElementById("finishStory");
const chapterMarkers = Array.from(
    document.querySelectorAll(".chapter-marker")
);

const artwork = {
    invitation: storybook.dataset.invitationArt,
    bird: storybook.dataset.birdArt,
    fish: storybook.dataset.fishArt,
    meeting: storybook.dataset.meetingArt
};

const chapters = [
    {
        scene: "invitation",
        title: "An invitation between worlds",
        text: "Muna, this little book is an invitation to a place where a violet sky watches over a blue sea. Turn the page and meet the two hearts who call them home.",
        art: artwork.invitation,
        alt: "An open storybook beneath a lavender twilight sky.",
        caption: "Every fairytale begins with a little wonder."
    },
    {
        scene: "bird",
        title: "The bird beneath the violet sky",
        text: "High above the clouds, a little bird made her home in a boundless purple sky. At every dusk she watched the far horizon, where the sea shimmered like a secret she could almost hear.",
        art: artwork.bird,
        alt: "A small bird gliding beneath a glowing moon in a purple sky.",
        caption: "The sky was her home, and the horizon her quiet question."
    },
    {
        scene: "fish",
        title: "The fish in Muna's blue sea",
        text: "Far below, Muna's world shimmered in ocean blue. A little fish loved the hush of the deep, but wondered about the lavender light that sometimes rippled across the water.",
        art: artwork.fish,
        alt: "A golden-finned fish swimming through a softly glowing blue ocean.",
        caption: "The sea held her close, while the surface held a mystery."
    },
    {
        scene: "meeting",
        title: "Where sky and sea said hello",
        text: "One gentle evening, they met where wind touched water: one in the air, one in the sea. Lavender gathered between them—not to make either leave home, but to give their two worlds a place to meet.",
        art: artwork.meeting,
        alt: "A bird above the water and a fish below meet at a lavender horizon.",
        caption: "Between purple and blue, a beautiful hello took shape."
    },
    {
        scene: "meeting",
        title: "The space between",
        text: "They could not live in each other's worlds: the bird needed the open sky, and the fish the deep blue sea. Yet their connection changed how each saw home. The bird found new wonder in the ocean's shimmer; the fish saw the sky as more than a distant ceiling. Their worlds remained their own, but both grew wider with wonder.",
        art: artwork.meeting,
        alt: "A bird and a fish remain in their own worlds, joined by a lavender glow.",
        caption: "They could not share a home, but they could share the horizon."
    }
];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentChapter = 0;

function renderChapter(animate) {
    const chapter = chapters[currentChapter];
    const isLastChapter = currentChapter === chapters.length - 1;

    chapterPanel.dataset.scene = chapter.scene;
    chapterStatus.textContent =
        `Chapter ${currentChapter + 1} of ${chapters.length}: ${chapter.title}`;
    chapterTitle.textContent = chapter.title;
    chapterText.textContent = chapter.text;
    chapterArt.src = chapter.art;
    chapterArt.alt = chapter.alt;
    chapterCaption.textContent = chapter.caption;

    previousButton.disabled = currentChapter === 0;
    nextButton.hidden = isLastChapter;
    finishLink.hidden = !isLastChapter;

    chapterMarkers.forEach((marker, index) => {
        if (index === currentChapter) {
            marker.setAttribute("aria-current", "step");
            marker.classList.add("is-current");
        } else {
            marker.removeAttribute("aria-current");
            marker.classList.remove("is-current");
        }
    });

    if (animate && !reducedMotion.matches && typeof chapterPanel.animate === "function") {
        chapterPanel.animate(
            [
                { opacity: 0.72, transform: "translateY(8px)" },
                { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 360, easing: "ease-out" }
        );
    }
}

function goToChapter(index) {
    if (index < 0 || index >= chapters.length || index === currentChapter) {
        return;
    }

    currentChapter = index;
    renderChapter(true);
}

previousButton.addEventListener("click", () => {
    goToChapter(currentChapter - 1);
});

nextButton.addEventListener("click", () => {
    goToChapter(currentChapter + 1);
});

chapterMarkers.forEach((marker, index) => {
    marker.addEventListener("click", () => {
        goToChapter(index);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (
        event.target instanceof Element &&
        event.target.closest("a, button, input, textarea, select, [contenteditable='true']")
    ) {
        return;
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        goToChapter(currentChapter + 1);
    } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToChapter(currentChapter - 1);
    }
});
