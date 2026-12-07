// ===== Étape 6 : accueillir l'utilisateur =====
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username) {
  window.location.href = "login.html";
}

const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const champTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

bienvenue.textContent = `Bienvenue, ${username} !`;

let taches = [];
let filtre = "toutes";
let minuteur;

// Affiche un message temporaire (2 secondes)
const afficherMessage = (texte, estErreur = false) => {
  clearTimeout(minuteur);
  message.textContent = texte;
  message.classList.toggle("erreur", estErreur);
  minuteur = setTimeout(() => (message.textContent = ""), 2000);
};

// ===== Étape 11 : compter les tâches terminées =====
const afficherCompteur = () => {
  const nbTerminees = taches.reduce((total, t) => (t.terminee ? total + 1 : total), 0);
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
};

// ===== Étapes 8 et 12 : afficher les tâches filtrées =====
function afficherTaches() {
  liste.innerHTML = "";

  const visibles = taches.filter(t => {
    if (filtre === "afaire") return !t.terminee;
    if (filtre === "terminees") return t.terminee;
    return true;
  });

  visibles.forEach(tache => {
    const li = document.createElement("li");

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = tache.terminee;
    caseACocher.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    if (tache.terminee) {
      li.classList.add("terminee");
    }

    li.append(caseACocher, span);
    liste.appendChild(li);
  });

  afficherCompteur();
}

// ===== Étape 7 : charger les tâches avec fetch =====
async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error(`Erreur HTTP ${reponse.status}`);
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    message.textContent = "Impossible de charger les tâches.";
    message.classList.add("erreur");
  } finally {
    chargement.hidden = true;
  }
}

// ===== Étape 9 : ajouter une tâche =====
formTache.addEventListener("submit", e => {
  e.preventDefault();
  const texte = champTache.value.trim();

  if (texte === "") return;

  const existe = taches.find(t => t.texte.toUpperCase() === texte.toUpperCase());
  if (existe) {
    afficherMessage("Cette tâche existe déjà.", true);
    return;
  }

  taches.push({ texte, terminee: false });
  champTache.value = "";
  afficherTaches();
  afficherMessage("Tâche ajoutée ✔");
});

// ===== Étape 10 : cocher une tâche (délégation) =====
liste.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    taches[e.target.dataset.index].terminee = e.target.checked;
    afficherTaches();
  }
});

// ===== Étape 12 : boutons de filtre =====
boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtre = bouton.dataset.filtre;
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");
    afficherTaches();
  });
});

// ===== Bonus : supprimer les tâches terminées =====
document.querySelector("#supprimer")?.addEventListener("click", () => {
  taches = taches.filter(t => !t.terminee);
  afficherTaches();
});

// ===== Bonus : déconnexion =====
document.querySelector("#deconnexion")?.addEventListener("click", e => {
  e.preventDefault();
  message.classList.remove("erreur");
  clearTimeout(minuteur);
  message.textContent = `À bientôt, ${username} !`;
  setTimeout(() => (window.location.href = "login.html"), 1000);
});

chargerTaches();
