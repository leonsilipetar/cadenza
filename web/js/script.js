const year = new Date().getFullYear();
document.querySelector(".prava p").textContent =
    `© ${year} Cadenza. Sva prava pridržana.`;

async function updateUserNavigation() {
    const navigation = document.querySelector("#user-navigation");

    if (!navigation) {
        return;
    }

    const user = await getCurrentUser();

    if (!user) {
        navigation.innerHTML =
            '<a href="./html/prijava.html">Prijava</a>';
        return;
    }

    navigation.innerHTML = `
        <span>${escapeHtml(user.name)}</span>
        <button type="button" id="logout-button">Odjava</button>
    `;

    document.querySelector("#logout-button")
        .addEventListener("click", () => {
            logout();
            window.location.reload();
        });
}

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}

updateUserNavigation();