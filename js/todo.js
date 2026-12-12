// TP3 · Partie B : la liste de tâches
// Votre code ici
const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const nouvelleTacheInput = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll("[data-filtre]");

let taches = [];
let filtreActif = "toutes";

const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username) {
    window.location.href = "login.html";
} else {
    bienvenue.textContent = `Bienvenue, ${username} !`;
}

function afficherMessage(texte, estErreur = false) {
    message.textContent = texte;
    message.classList.toggle("erreur", estErreur);
}

async function chargerTaches() {
    try {
        const reponse = await fetch("data/taches.json");
        if (!reponse.ok) {
            throw new Error("Erreur lors du chargement du fichier JSON.");
        }

        taches = await reponse.json();
        afficherTaches();
    } catch (erreur) {
        afficherMessage("Impossible de charger les tâches.", true);
    } finally {
        chargement.hidden = true;
    }
}

function obtenirTachesFiltrees() {
    return taches.filter((tache) => {
        if (filtreActif === "afaire") return !tache.terminee;
        if (filtreActif === "terminees") return tache.terminee;
        return true;
    });
}

function mettreAJourCompteur() {
    const nbTerminees = taches.reduce(
        (total, tache) => (tache.terminee ? total + 1 : total),
        0
    );
    compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

function afficherTaches() {
    liste.innerHTML = "";

    const tachesAffichees = obtenirTachesFiltrees();

    tachesAffichees.forEach((tache) => {
        const li = document.createElement("li");
        if (tache.terminee) {
            li.classList.add("terminee");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = tache.terminee;
        checkbox.dataset.index = taches.indexOf(tache);

        const span = document.createElement("span");
        span.textContent = tache.texte;

        li.appendChild(checkbox);
        li.appendChild(span);
        liste.appendChild(li);
    });

    mettreAJourCompteur();
}

formTache.addEventListener("submit", (e) => {
    e.preventDefault();

    const texte = nouvelleTacheInput.value.trim();
    if (!texte) return;

    const existeDeja = taches.some(
        (tache) => tache.texte.toUpperCase() === texte.toUpperCase()
    );

    if (existeDeja) {
        afficherMessage("Cette tâche existe déjà.", true);
        return;
    }

    taches.push({ texte, terminee: false });
    nouvelleTacheInput.value = "";
    afficherTaches();

    afficherMessage("Tâche ajoutée", false);
    setTimeout(() => {
        if (message.textContent === "Tâche ajoutée") {
            message.textContent = "";
        }
    }, 2000);
});

liste.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
        const index = Number(e.target.dataset.index);
        if (!Number.isNaN(index) && taches[index]) {
            taches[index].terminee = e.target.checked;
            afficherTaches();
        }
    }
});

boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
        filtreActif = bouton.dataset.filtre;

        boutonsFiltre.forEach((btn) => btn.classList.remove("actif"));
        bouton.classList.add("actif");

        afficherTaches();
    });
});

chargerTaches();