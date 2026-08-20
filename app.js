const KEY = "dateInvite";


/* =========================
   LOCAL STORAGE
========================= */

function getData() {

    try {

        return JSON.parse(
            localStorage.getItem(KEY) || "{}"
        );

    } catch (error) {

        console.error(
            "LocalStorage read error:",
            error
        );

        return {};
    }
}


function saveData(data) {

    const currentData = getData();

    localStorage.setItem(
        KEY,
        JSON.stringify({
            ...currentData,
            ...data
        })
    );
}


/* =========================
   NO BUTTON
========================= */

const noBtn =
    document.getElementById("noBtn");

if (noBtn) {

    noBtn.addEventListener(
        "mouseenter",
        () => {

            const x =
                Math.random() * 120 - 60;

            const y =
                Math.random() * 80 - 40;

            noBtn.style.transform =
                `translate(${x}px, ${y}px)`;

            const hint =
                document.getElementById("hint");

            if (hint) {

                hint.textContent =
                    "That button seems a little shy 😂❤️";
            }
        }
    );
}


/* =========================
   DATE
========================= */

function saveDate() {

    const dateInput =
        document.getElementById("date");

    const timeInput =
        document.getElementById("time");

    const error =
        document.getElementById("error");

    const date =
        dateInput?.value || "";

    const time =
        timeInput?.value || "";


    if (!date || !time) {

        if (error) {

            error.textContent =
                "Please choose both date and time ♡";
        }

        return;
    }


    saveData({
        date: date,
        time: time
    });


    window.location.href =
        "place.html";
}


/* =========================
   MEETING PLACE
========================= */

const placeOptions =
    document.querySelectorAll(".place-option");

const placeContinue =
    document.getElementById("placeContinue");

let selectedPlace = "";


placeOptions.forEach((place) => {

    place.addEventListener("click", () => {

        placeOptions.forEach((item) => {
            item.classList.remove("selected");
        });

        place.classList.add("selected");

        selectedPlace =
            place.dataset.place || "";

        if (placeContinue) {
            placeContinue.disabled = false;
        }

        const error =
            document.getElementById("error");

        if (error) {
            error.textContent = "";
        }
    });

});


/* =========================
   RESTORE PLACE
========================= */

if (placeOptions.length > 0) {

    const existingData =
        getData();

    if (existingData.meetingPlace) {

        selectedPlace =
            existingData.meetingPlace;

        placeOptions.forEach((place) => {

            if (
                place.dataset.place ===
                selectedPlace
            ) {

                place.classList.add("selected");

                if (placeContinue) {
                    placeContinue.disabled = false;
                }
            }
        });
    }
}


/* =========================
   PLACE CONTINUE
========================= */

if (placeContinue) {

    placeContinue.addEventListener(
        "click",
        () => {

            if (!selectedPlace) {

                const error =
                    document.getElementById("error");

                if (error) {

                    error.textContent =
                        "Please choose a meeting place ♡";
                }

                return;
            }


            saveData({
                meetingPlace:
                    selectedPlace
            });


            window.location.href =
                "food.html";
        }
    );
}


/* =========================
   FOOD SELECTION
========================= */

const foodButtons =
    document.querySelectorAll(".food");


foodButtons.forEach((food) => {

    /*
       Place buttons also have
       class "food", so ignore them.
    */

    if (
        food.classList.contains(
            "place-option"
        )
    ) {
        return;
    }


    food.addEventListener(
        "click",
        () => {

            food.classList.toggle(
                "selected"
            );
        }
    );
});


/* =========================
   SEND NOTIFICATION
========================= */

async function sendNotification(data) {

    const response =
        await fetch(
            "/.netlify/functions/notify",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    date:
                        data.date,

                    time:
                        data.time,

                    meetingPlace:
                        data.meetingPlace,

                    foods:
                        data.foods
                })
            }
        );


    const responseText =
        await response.text();


    let result;


    try {

        result =
            JSON.parse(responseText);

    } catch (error) {

        console.error(
            "Invalid server response:",
            responseText
        );

        throw new Error(
            `Server returned invalid response (${response.status})`
        );
    }


    if (
        !response.ok ||
        result.success !== true
    ) {

        throw new Error(
            result.error ||
            `Notification failed (${response.status})`
        );
    }


    return result;
}


/* =========================
   CONFIRM DATE
========================= */

async function confirmDate() {

    const selectedFoods = [
        ...document.querySelectorAll(
            ".food.selected:not(.place-option)"
        )
    ].map(
        (food) =>
            food.dataset.food
    );


    const error =
        document.getElementById("error");


    const button =
        document.querySelector(
            '[onclick="confirmDate()"]'
        );


    /* =========================
       FOOD REQUIRED
    ========================= */

    if (
        selectedFoods.length === 0
    ) {

        if (error) {

            error.textContent =
                "Choose at least one food ♡";
        }

        return;
    }


    /* =========================
       GET SAVED DATA
    ========================= */

    const existingData =
        getData();


    if (
        !existingData.date ||
        !existingData.time
    ) {

        if (error) {

            error.textContent =
                "Please choose the date and time first ♡";
        }

        return;
    }


    if (
        !existingData.meetingPlace
    ) {

        if (error) {

            error.textContent =
                "Please choose the meeting place first ♡";
        }

        return;
    }


    /* =========================
       FINAL DATA
    ========================= */

    const finalData = {

        date:
            existingData.date,

        time:
            existingData.time,

        meetingPlace:
            existingData.meetingPlace,

        foods:
            selectedFoods
    };


    /* =========================
       SAVE
    ========================= */

    saveData(finalData);


    /* =========================
       DISABLE BUTTON
    ========================= */

    if (button) {

        button.disabled = true;

        button.textContent =
            "Confirming... ♡";
    }


    if (error) {

        error.textContent =
            "Sending confirmation... ❤️";
    }


    /* =========================
       SEND EMAIL
    ========================= */

    try {

        await sendNotification(
            finalData
        );


        if (error) {

            error.textContent =
                "Confirmed successfully ❤️";
        }


        setTimeout(() => {

            window.location.href =
                "success.html";

        }, 500);


    } catch (errorObject) {

        console.error(
            "Notification error:",
            errorObject
        );


        if (button) {

            button.disabled = false;

            button.textContent =
                "This sounds perfect ♡";
        }


        if (error) {

            error.textContent =
                "Could not send confirmation. Please try again.";
        }
    }
}


/* =========================
   SUCCESS PAGE
========================= */

const summary =
    document.getElementById("summary");


if (summary) {

    const data =
        getData();


    const foods =
        Array.isArray(data.foods)
            ? data.foods.join(", ")
            : "-";


    summary.innerHTML = `

        📅 <b>
        ${escapeHtml(
            data.date || "-"
        )}
        </b>
        <br>

        ⏰ <b>
        ${escapeHtml(
            data.time || "-"
        )}
        </b>
        <br>

        📍 <b>
        ${escapeHtml(
            data.meetingPlace || "-"
        )}
        </b>
        <br>

        🍽️ <b>
        ${escapeHtml(
            foods
        )}
        </b>

    `;
}


/* =========================
   ESCAPE HTML
========================= */

function escapeHtml(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}