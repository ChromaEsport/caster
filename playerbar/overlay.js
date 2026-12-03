import { db, doc, onSnapshot } from "../firebase.js";

const params = new URLSearchParams(location.search);
const playerId = (params.get("id") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);

const banner = document.getElementById("playerBanner");
const nameEl = document.getElementById("playerName");
const roleIcon = document.getElementById("roleIcon");
const roleLabel = document.getElementById("roleLabel");
const heroArt = document.getElementById("heroArt");
const heroImage = document.getElementById("heroImage");
const heroName = document.getElementById("heroName");
const designs = ["neon", "new-banner", "ow", "ow2"];

const roles = {
  TANK: { label: "TANK", icon: "../roles/tank.png", alt: "Icône Tank" },
  DPS: { label: "DÉGÂTS", icon: "../roles/damage.png", alt: "Icône Dégâts" },
  SOUTIEN: { label: "SOUTIEN", icon: "../roles/support.png", alt: "Icône Soutien" }
};

function hideBanner() {
  banner.classList.remove("visible");
  banner.setAttribute("aria-hidden", "true");
  nameEl.textContent = "";
  heroArt.hidden = true;
  heroImage.removeAttribute("src");
  heroName.textContent = "";
}

if (!playerId) {
  hideBanner();
  console.error("Chroma playerbar : identifiant manquant. Utilise overlay.html?id=jk, par exemple.");
} else {
  const playerRef = doc(db, "playerbar", playerId);
  onSnapshot(playerRef, snapshot => {
    if (!snapshot.exists()) {
      hideBanner();
      return;
    }
    const player = snapshot.data();
    const pseudo = String(player.pseudo || "").trim();
    const role = roles[player.role] || roles.DPS;
    const design = designs.includes(player.design) ? player.design : "new-banner";
    banner.classList.remove("design-broadcast", "design-strike", "design-minimal", "design-neon", "design-new-banner", "design-ow", "design-ow2");
    // Le nouveau visuel reprend la composition du style Néon, avec son propre fichier image.
    banner.classList.add(design === "new-banner" ? "design-neon" : `design-${design}`);
    const bannerImage = banner.querySelector(".banner-image");
    if (bannerImage) {
      bannerImage.src = (design === "new-banner" || design === "ow")
        ? "../New_Banniere_Chroma.png"
        : "../Banniere_eSport_neon_futuriste.png";
    }
    if (!player.visible || !pseudo) {
      hideBanner();
      return;
    }
    nameEl.textContent = pseudo.toUpperCase();
    roleIcon.src = role.icon;
    roleIcon.alt = role.alt;
    roleLabel.textContent = role.label;
    const heroFile = String(player.hero || "").trim();
    if (heroFile) {
      heroImage.src = `../heroes/${encodeURIComponent(heroFile)}`;
      heroImage.alt = heroFile.replace(/\.png$/i, "");
      heroName.textContent = heroFile.replace(/\.[^.]+$/, "").toUpperCase();
      heroArt.hidden = false;
    } else {
      heroArt.hidden = true;
      heroImage.removeAttribute("src");
      heroName.textContent = "";
    }
    banner.classList.add("visible");
    banner.setAttribute("aria-hidden", "false");
  }, error => {
    hideBanner();
    console.error("Chroma playerbar :", error);
  });
}
