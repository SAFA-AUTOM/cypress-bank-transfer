// Step definitions pour les tests de transfert bancaire

const { Given, When, Then } = require("@badeball/cypress-cucumber-preprocessor");

// ================= SÉLECTEURS =================
// J'ai mis tous les sélecteurs ici pour que ce soit plus facile à maintenir
// J'utilise data-testid parce que c'est plus stable que les classes CSS et les xpaths
const sel = {
  // Sélecteur de la page principale
  page: { transfer: '[data-testid="page-transfer"]' },
  
  // Champs du formulaire
  inputs: {
    beneficiary: '[data-testid="input-beneficiary"]',
    iban: '[data-testid="input-iban"]',
    label: '[data-testid="input-label"]',
    amount: '[data-testid="input-amount"]',
    date: '[data-testid="input-transfer-date"]',
  },
  
  // Boutons radio pour choisir le mode de transfert
  radios: {
    instant: '[data-testid="radio-instant"]',
    scheduled: '[data-testid="radio-scheduled"]',
  },
  
  // Boutons d'action
  cta: {
    create: '[data-testid="btn-submit-transfer"]',
    newTransfer: '[data-testid="cta-create-transfer"]',
  },
  
  // Messages de retour (succès, erreurs, refus)
  feedback: {
    success: '[data-testid="toast-success"]',
    unauthorized: '[data-testid="banner-unauthorized"]',
    errorIban: '[data-testid="error-iban"]',
    errorLabel: '[data-testid="error-label"]',
    errorAmount: '[data-testid="error-amount"]',
    errorDate: '[data-testid="error-transfer-date"]',
  },
};

// ================= FONCTIONS POUR LES DATES =================
// J'ai fait des fonctions pour calculer les dates dynamiquement
// Comme ça pas besoin de mettre des dates fixes dans les tests

// Convertit une date en format YYYY-MM-DD pour les inputs HTML
function formatDateForInput(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Ajoute ou retire des jours à la date d'aujourd'hui
function addDaysFromToday(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0); // Je remets l'heure à 00:00 pour éviter les problèmes
  d.setDate(d.getDate() + n);
  return d;
}

// Convertit les mots comme "tomorrow" ou "+5 days" en vraie date
function resolveRelativeDate(keyword) {
  const k = String(keyword).toLowerCase().trim();
  if (k === "tomorrow") return formatDateForInput(addDaysFromToday(1));
  if (k === "yesterday") return formatDateForInput(addDaysFromToday(-1));
  const m = k.match(/^\+(\d+)\s*days?$/);
  if (m) return formatDateForInput(addDaysFromToday(parseInt(m[1], 10)));
  throw new Error(`Unsupported date keyword: ${keyword}`);
}

// ================= INTERCEPTEURS RÉSEAU =================
// Je configure les intercepteurs pour attendre les appels API
// Comme ça j'évite les cy.wait() avec des temps fixes
beforeEach(() => {
  // J'intercepte les validations de chaque champ
  cy.intercept("GET", "/api/iban/validate*").as("ibanValidation");
  cy.intercept("GET", "/api/label/validate*").as("labelValidation");
  cy.intercept("GET", "/api/amount/validate*").as("amountValidation");
  cy.intercept("GET", "/api/transfer-date/validate*").as("dateValidation");
  
  // J'intercepte la création du transfert
  cy.intercept("POST", "/api/transfers").as("createTransfer");
});

// ================= GIVEN =================

// Ouvre la page de transfert et vérifie qu'elle est bien chargée
Given("the bank transfer page is open", () => {
  cy.visit("/transfers/new");
  cy.get(sel.page.transfer).should("be.visible");
});

// Simule la connexion avec un rôle utilisateur
// J'utilise localStorage pour simuler l'auth
Given("I am logged in as {string}", (role) => {
  cy.window().then((w) => {
    w.localStorage.setItem("app.role", role);
    w.localStorage.setItem("app.auth", "true");
  });
});

// ================= WHEN ==================

// Remplit le formulaire avec les données du scénario
When("I fill the transfer form with:", (table) => {
  // Je convertis le tableau Gherkin en objet JS
  const data = {};
  table.rows().forEach(([field, value]) => (data[field] = value));

  // Je remplis chaque champ et j'attends la validation
  if (data["Beneficiary Name"]) {
    cy.get(sel.inputs.beneficiary).clear().type(data["Beneficiary Name"]);
  }
  if (data["IBAN"]) {
    cy.get(sel.inputs.iban).clear().type(data["IBAN"]);
    cy.wait("@ibanValidation");
  }
  if (data["Label"]) {
    cy.get(sel.inputs.label).clear().type(data["Label"]);
    cy.wait("@labelValidation");
  }
  if (data["Amount"]) {
    cy.get(sel.inputs.amount).clear().type(String(data["Amount"]));
    cy.wait("@amountValidation");
  }
});

// Choisit le mode de transfert (instant ou programmé)
When('I choose transfer mode {string}', (mode) => {
  const m = String(mode).toLowerCase();
  if (m.includes("instant")) {
    cy.get(sel.radios.instant).check({ force: true });
  } else if (m.includes("schedul")) {
    cy.get(sel.radios.scheduled).check({ force: true });
    cy.get(sel.inputs.date).should("be.visible");
  } else {
    throw new Error(`Unknown transfer mode: ${mode}`);
  }
  cy.wait("@dateValidation");
});

// Sélectionne une date relative (demain, +5 jours, etc.)
When('I pick the transfer date {string}', (relative) => {
  const val = resolveRelativeDate(relative);
  cy.get(sel.inputs.date).clear().type(val);
  cy.wait("@dateValidation");
});

// Soumet le formulaire
When("I submit the form", () => {
  cy.get(sel.cta.create).should("be.enabled").click();
  cy.wait("@createTransfer");
});

// ================= THEN ==================

// Vérifie qu'on voit le message de succès
Then("I should see a success confirmation", () => {
  cy.get(sel.feedback.success)
    .should("be.visible")
    .and("contain.text", "Transfer created");
});

// Vérifie qu'on voit une erreur de validation sur un champ
Then('I should see a validation error on {string} containing {string}', (field, snippet) => {
  const f = String(field).toLowerCase();
  
  // Je choisis le bon sélecteur selon le champ
  if (f.includes("iban")) {
    cy.get(sel.feedback.errorIban).should("be.visible").and("contain.text", snippet);
  } else if (f.includes("label")) {
    cy.get(sel.feedback.errorLabel).should("be.visible").and("contain.text", snippet);
  } else if (f.includes("amount")) {
    cy.get(sel.feedback.errorAmount).should("be.visible").and("contain.text", snippet);
  } else if (f.includes("date")) {
    cy.get(sel.feedback.errorDate).should("be.visible").and("contain.text", snippet);
  } else {
    throw new Error(`Unknown field: ${field}`);
  }
});

// Vérifie qu'un utilisateur non autorisé ne peut pas créer de transfert
Then("I cannot initiate a transfer (CTA hidden or controlled refusal)", () => {
  // Je vérifie soit que les boutons sont cachés, soit qu'il y a un message d'erreur
  cy.get("body").then(($b) => {
    const hasCta =
      $b.find(sel.cta.newTransfer).length > 0 ||
      $b.find(sel.cta.create).length > 0;

    if (hasCta) {
      cy.get(sel.cta.newTransfer).should("not.exist");
    } else {
      cy.get(sel.cta.newTransfer).should("not.exist");
      cy.get(sel.cta.create).should("not.exist");
      cy.get(sel.feedback.unauthorized).should("exist");
    }
  });
});
