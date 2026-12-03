async function loadCatalog() {
  const catalog = document.getElementById("catalog");
  const status = document.getElementById("status");
  status.textContent = "Loading guides…";

  try {
    const response = await fetch("catalog.txt", { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalog unavailable");
    const source = (await response.text()).trim();
    if (!source) {
      status.textContent = "Our first parts guides are on the way. Check back here soon.";
      return;
    }

    const cards = document.createDocumentFragment();
    for (const entry of source.split(/\r?\n[ \t]*\r?\n/)) {
      const lines = entry.trim().split(/\r?\n/).map(line => line.trim());
      const [title, description, destination, price] = lines;
      if (!title || !description || !destination || lines.length > 4) continue;
      if (!URL.canParse(destination, document.baseURI)) continue;
      const url = new URL(destination, document.baseURI);
      if (url.protocol !== "https:" && !(url.origin === location.origin && url.protocol === "http:")) continue;

      const card = document.createElement("article");
      card.className = "service-card";
      const heading = document.createElement("h2");
      heading.textContent = title;
      const summary = document.createElement("p");
      summary.textContent = description;
      const link = document.createElement("a");
      link.className = "button button-dark";
      link.href = url.href;
      link.textContent = price ? "Buy guide · " + price : "Open guide";
      link.setAttribute("aria-label", link.textContent + " — " + title);
      card.append(heading, summary, link);
      cards.append(card);
    }
    if (!cards.childElementCount) throw new Error("No readable entries");
    catalog.className = "service-grid";
    catalog.replaceChildren(cards);
    status.textContent = "";
  } catch {
    status.textContent = "The guide catalog could not be loaded. Refresh the page to try again.";
  }
}

loadCatalog();
